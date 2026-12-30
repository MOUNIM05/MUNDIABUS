import { useMemo, useState } from 'react';
import { Modal, View } from 'react-native';
import { Button, Card, Chip, Choice, Empty, Field, Heading, Page, ResourceState, Row, T, s } from '@/components/ui-kit';
import { LineCard } from '@/components/LineCard';
import { useResource } from '@/hooks/useResource';
import { send } from '@/services/api';
import { Line, Schedule, Stop } from '@/types/domain';
import { go } from '@/utils/navigation';

export default function Lines() {
  const resource = useResource<Line[]>('/lines', true);
  const stops = useResource<Stop[]>('/stops', true);
  const schedules = useResource<Schedule[]>('/schedules', true);
  const [search, setSearch] = useState(''); const [favorites, setFavorites] = useState(false);
  const [early, setEarly] = useState(false); const [active, setActive] = useState(false); const [filters, setFilters] = useState(false);
  const [direction, setDirection] = useState('');
  const [busy, setBusy] = useState<number | null>(null); const [error, setError] = useState('');
  const rows = useMemo(() => resource.data?.filter(line => {
    const text = `${line.code} ${line.name} ${line.terminus} ${(stops.data ?? []).filter(stop => stop.line_id === line.id).map(stop => stop.name).join(' ')}`;
    const matchingSchedule = (schedules.data ?? []).some(schedule => schedule.line_id === line.id && (!direction || schedule.direction === direction) && (!early || schedule.departure < '08:00'));
    return text.toLowerCase().includes(search.toLowerCase()) && (!favorites || line.favorite) && (!active || line.status === 'ACTIVE') && (!(early || direction) || matchingSchedule);
  }), [resource.data, stops.data, schedules.data, search, favorites, early, active, direction]);
  function reset() { setSearch(''); setFavorites(false); setEarly(false); setActive(false); setDirection(''); }
  async function favorite(line: Line) {
    setBusy(line.id); setError('');
    try { await send(`/lines/${line.id}/favorite`, line.favorite ? 'DELETE' : 'PUT'); await resource.reload(); }
    catch (cause) { setError((cause as Error).message); } finally { setBusy(null); }
  }
  return <Page title="Mes lignes" subtitle="Votre réseau de campus, en un coup d’œil.">
    <Field label="Rechercher une ligne" placeholder="Nom, code, arrêt ou campus" value={search} onChangeText={setSearch} />
    <Row><Chip title="Toutes" selected={!favorites} onPress={() => setFavorites(false)} /><Chip title="Favoris" selected={favorites} onPress={() => setFavorites(true)} /><Chip title="Filtres" selected={early || active || Boolean(direction)} onPress={() => setFilters(true)} /></Row>
    <ResourceState {...resource} hasData={Boolean(resource.data)} />
    {Boolean(search) && <ResourceState {...stops} hasData={Boolean(stops.data)} />}
    {Boolean(early || direction) && <ResourceState {...schedules} hasData={Boolean(schedules.data)} />}
    {Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}
    {rows?.map(line => <LineCard key={line.id} line={line} onPress={() => go(`/student/lines/${line.id}`)} onFavorite={resource.offline ? undefined : () => void favorite(line)} busy={busy !== null} />)}
    {rows?.length === 0 && <Empty action={reset} />}
    <Modal visible={filters} transparent animationType="slide" onRequestClose={() => setFilters(false)}><View style={s.modalShade}><View style={s.modalCard}>
      <Heading>Filtrer les lignes</Heading>
      <Choice label="Direction" value={direction} options={[{ value: '', label: 'Tous les sens' }, { value: 'OUTBOUND', label: 'Aller au campus' }, { value: 'RETURN', label: 'Retour du campus' }]} onChange={setDirection} />
      <Chip title="Départ avant 08:00" selected={early} onPress={() => setEarly(!early)} /><Chip title="Lignes actives" selected={active} onPress={() => setActive(!active)} />
      <Button title="Appliquer les filtres" onPress={() => setFilters(false)} /><Button title="Réinitialiser" kind="secondary" onPress={() => { reset(); setFilters(false); }} />
    </View></View></Modal>
  </Page>;
}
