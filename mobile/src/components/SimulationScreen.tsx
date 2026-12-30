import { useCallback, useState } from 'react';
import { View } from 'react-native';
import { useFocusEffect, useLocalSearchParams } from 'expo-router';
import { Button, Card, Choice, Heading, Icon, Note, Page, ResourceState, Row, T } from './ui-kit';
import { useResource } from '@/hooks/useResource';
import { send } from '@/services/api';
import { Bus, Line, Schedule, Simulation } from '@/types/domain';
import { useSession } from '@/contexts/SessionContext';
import { colors as c } from '@/theme/tokens';
import { go } from '@/utils/navigation';
import { BusMap } from './BusMap';
import { casablancaClock, estimateScheduledTrip, type CasablancaClock } from '@/utils/gpsHours';

function ServiceHours({ clock, compact = false }: { clock: CasablancaClock; compact?: boolean }) {
  const active = clock.period === 'MORNING' || clock.period === 'EVENING';
  const classroom = clock.period === 'CLASS';
  return <>
    <Card tone={active ? 'success' : 'blue'} style={{ gap: 12 }}>
      <Row style={{ justifyContent: 'space-between' }}>
        <View style={{ borderRadius: 18, padding: 12, backgroundColor: c.white }}><Icon name={active ? 'navigate' : classroom ? 'school' : 'moon'} size={29} color={active ? c.accent : c.blue} /></View>
        <T style={{ color: c.navy, fontWeight: '600' }}>{clock.time} · Casablanca</T>
      </Row>
      <Heading>{clock.period === 'MORNING' ? 'GPS du matin · Service ouvert' : clock.period === 'EVENING' ? 'GPS du soir · Service ouvert' : classroom ? 'C’est l’heure des cours !' : 'Le service est terminé'}</Heading>
      <T>{clock.period === 'MORNING' ? 'Préparez votre trajet vers le campus.' : clock.period === 'EVENING' ? 'Préparez votre retour après les cours.' : classroom ? 'Concentrez-vous sur vos cours. Bon courage et bonne réussite ! Le GPS reprend à 16h00.' : 'Bonne soirée et à demain ! Le GPS reprend à 06h00.'}</T>
      {!active && <Note>Le suivi est suspendu pendant cette plage horaire.</Note>}
    </Card>
    {!compact && <GpsHoursCard />}
  </>;
}
function GpsHoursCard() {
  return <Card style={{ gap: 12 }}>
      <Heading>Horaires du GPS</Heading>
      <Row style={{ justifyContent: 'space-between' }}><Row><Icon name="sunny-outline" /><T>Aller au campus</T></Row><T style={{ fontWeight: '600' }}>06:00 – 09:00</T></Row>
      <Row style={{ justifyContent: 'space-between' }}><Row><Icon name="school-outline" color={c.muted} /><T>Temps des cours</T></Row><T style={{ fontWeight: '600', color: c.muted }}>09:00 – 16:00</T></Row>
      <Row style={{ justifyContent: 'space-between' }}><Row><Icon name="bus-outline" /><T>Retour du campus</T></Row><T style={{ fontWeight: '600' }}>16:00 – 19:00</T></Row>
      <Note>Heures locales de Casablanca · données de transport fictives.</Note>
    </Card>;
}

function SimulationView({ lineId, admin, buses, clock }: { lineId: string; admin: boolean; buses: Bus[]; clock: CasablancaClock }) {
  const resource = useResource<Simulation>('/simulation?line_id=' + lineId);
  const { reload } = resource;
  const detail = useResource<Line>('/lines/' + lineId, !admin);
  const { reload: refreshDetail } = detail;
  const schedules = useResource<Schedule[]>(admin ? null : '/schedules?line_id=' + lineId + '&day=' + clock.day);
  const [bus, setBus] = useState(''); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  useFocusEffect(useCallback(() => {
    const timer = setInterval(() => { void reload(); void refreshDetail(); }, 5000);
    return () => clearInterval(timer);
  }, [reload, refreshDetail]));
  const manual = resource.error ? null : resource.data;
  const stops = detail.data?.stops ?? [];
  const estimate = estimateScheduledTrip(schedules.data ?? [], stops, clock, Number(lineId));
  const auto = !admin && !manual?.active && !resource.error && !detail.error && !schedules.error ? estimate.simulation : null;
  const sim = auto ?? manual;
  const vehicle = (detail.data?.buses ?? []).find(item => item.id === sim?.bus_id) ?? detail.data?.buses?.[0];
  const routeStops = !admin && !manual?.active ? estimate.stops : stops;
  // In the opening window, the map can demonstrate motion even between departures.
  // This preview is deliberately not a persisted trip or a real vehicle position.
  const previewProgress = (clock.minute * 60 % 120) / 120;
  const preview: Simulation | null = !admin && !sim?.active && !resource.error && !detail.error && !schedules.error && routeStops.length >= 2
    ? {line_id:Number(lineId), active:true, progress:previewProgress, simulated:true,
       next_stop:routeStops[Math.min(Math.floor(previewProgress*(routeStops.length-1))+1,routeStops.length-1)]?.name ?? null, eta_seconds:null}
    : null;
  async function mutate() {
    setBusy(true); setError('');
    try {
      if (manual?.active && manual.id) await send('/simulation/' + manual.id + '/stop', 'POST');
      else await send('/simulation/start', 'POST', { line_id: Number(lineId), bus_id: Number(bus), duration_seconds: 120 });
      await resource.reload();
    } catch (cause) { setError((cause as Error).message); } finally { setBusy(false); }
  }
  return <><ResourceState {...detail} hasData={Boolean(detail.data)} /><ResourceState {...resource} hasData={Boolean(resource.data)} />
    {!admin && <ResourceState {...schedules} hasData={Boolean(schedules.data)} />}
    <Card><BusMap stops={routeStops} simulation={preview ?? sim ?? null} offline={resource.offline} preview={Boolean(preview)} /></Card>
    {vehicle && !detail.error && <Card tone={vehicle.passengers === vehicle.capacity ? 'warning' : 'success'}><Row style={{ justifyContent: 'space-between' }}><Heading>Bus {vehicle.code}</Heading><T style={{ fontWeight: '700' }}>{vehicle.passengers == null ? 'Non renseigné' : vehicle.passengers === vehicle.capacity ? 'COMPLET' : (vehicle.capacity - vehicle.passengers) + ' places libres'}</T></Row><T>{vehicle.passengers == null ? 'Occupation inconnue' : vehicle.passengers + ' / ' + vehicle.capacity + ' passagers à bord'}</T><Note>Occupation de démonstration renseignée par l’administration, pas de capteur réel.</Note></Card>}
    <Card><Heading>{resource.offline ? 'Simulation suspendue' : auto ? 'Trajet estimé en cours' : manual?.active ? 'Simulation active' : manual?.finished ? 'Trajet terminé' : 'Simulation arrêtée'}</Heading>
      <T>Prochain arrêt : {sim?.active ? sim.next_stop ?? '—' : '—'}</T>
      <Note>{sim?.active ? 'Arrivée estimée au terminus : ' + Math.ceil((sim.eta_seconds ?? 0) / 60) + ' min' : !admin && estimate.next ? 'Prochain départ prévu : ' + estimate.next.departure.slice(0, 5) : admin ? 'L’administration peut démarrer un trajet fictif.' : 'Aucun trajet planifié en cours sur cette ligne.'}</Note>
      {!admin && <Note>Circulation : estimation d’après les horaires. Aucun trafic ni GPS réel mesuré.</Note>}
    </Card>
    {admin && <><Choice label="Bus de la simulation" value={bus} options={buses.filter(item => String(item.line_id) === lineId && item.status === 'AVAILABLE').map(item => ({ value: String(item.id), label: item.code }))} onChange={setBus} />{Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}<Button title={manual?.active ? 'Arrêter la simulation' : 'Démarrer la simulation'} loading={busy} disabled={resource.offline || Boolean(resource.error) || (!manual?.active && !bus)} onPress={() => void mutate()} /></>}
    <Button title="Actualiser" kind="secondary" onPress={() => { void resource.reload(); if (!admin) void schedules.reload(); }} /><Button title="Détails de la ligne" kind="secondary" onPress={() => go(admin ? '/admin/lines/' + lineId : '/student/lines/' + lineId)} />
  </>;
}

export function SimulationScreen() {
  const params = useLocalSearchParams<{ line_id?: string }>(); const { user } = useSession(); const admin = user?.role === 'ADMIN';
  const [clock, setClock] = useState(() => casablancaClock());
  useFocusEffect(useCallback(() => { setClock(casablancaClock()); const t = setInterval(() => setClock(casablancaClock()), 5000); return () => clearInterval(t); }, []));
  const open = clock.period === 'MORNING' || clock.period === 'EVENING';
  const lines = useResource<Line[]>(admin || open ? '/lines' : null, !admin); const buses = useResource<Bus[]>(admin ? '/buses' : null);
  const [selected, setSelected] = useState(params.line_id ?? ''); const line = admin ? selected || String(lines.data?.[0]?.id ?? '') : String(lines.data?.[0]?.id ?? '');
  if (!admin && !open) return <Page title="Simulation GPS" subtitle="Service transport · heures de Casablanca"><ServiceHours clock={clock} /><Button title="Consulter les horaires" kind="secondary" onPress={() => go('/student/schedules')} /></Page>;
  return <Page title="Simulation GPS" subtitle="Estimation fictive · aucun suivi GPS réel">
    {admin ? <Card tone="blue"><Heading>Mode administration</Heading><Note>Simulation manuelle disponible pour les essais, indépendamment des heures d’ouverture du GPS étudiant.</Note></Card> : <ServiceHours clock={clock} compact />}
    <ResourceState {...lines} hasData={Boolean(lines.data)} />{admin && <ResourceState {...buses} hasData={Boolean(buses.data)} />}
    {admin ? <Choice label="Ligne" value={line} options={(lines.data ?? []).map(item => ({ value: String(item.id), label: item.code + ' · ' + item.name }))} onChange={setSelected} /> : <Card><Note>Mon trajet attribué</Note><Heading>{lines.data?.[0] ? lines.data[0].code + ' · ' + lines.data[0].name : 'Aucun trajet attribué'}</Heading></Card>}
    {Boolean(line) && <SimulationView key={line + ':' + clock.period} lineId={line} admin={admin} buses={buses.data ?? []} clock={clock} />}
    {!admin && <GpsHoursCard />}
    <Note>Les positions de démonstration sont calculées à partir des horaires ou partagées par la simulation administrative. Le suivi est suspendu hors connexion.</Note>
  </Page>;
}
