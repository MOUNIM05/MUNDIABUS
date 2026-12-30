import { useEffect, useRef, useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Badge, Button, Card, Choice, Chip, Confirm, Field, Heading, Note, Page, ResourceState, Row, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { send } from '@/services/api';
import { Bus, Line } from '@/types/domain';
import { replace } from '@/utils/navigation';
import { weekdays } from '@/utils/format';
import { createTitles, defaults, FormValues, isResource, payload, ResourceName } from './config';

type EditableRecord = Record<string, unknown> & { id: number; status?: string };
export default function ResourceForm() {
  const { resource: name, id } = useLocalSearchParams<{ resource: string; id: string }>();
  const valid = isResource(name); const resource: ResourceName = valid ? name : 'lines'; const creating = id === 'new';
  const record = useResource<EditableRecord>(valid && !creating ? `/${resource}/${id}` : null);
  const lines = useResource<Line[]>(valid ? '/lines' : null);
  const buses = useResource<Bus[]>(valid && ['lines', 'schedules'].includes(resource) ? '/buses' : null);
  const [values, setValues] = useState<FormValues>({ ...defaults[resource] });
  const initialized = useRef(''); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<'save' | 'delete' | null>(null); const [done, setDone] = useState('');
  const canEdit = resource !== 'complaints' || record.data?.status !== 'RESOLVED';
  useEffect(() => {
    const key = `${resource}/${id}`;
    if (initialized.current === key || (!creating && !record.data)) return;
    const next = { ...defaults[resource] };
    if (record.data) for (const key of Object.keys(next)) {
      const value = record.data[key];
      next[key] = value === null || value === undefined ? '' : Array.isArray(value) ? value.join(',') : String(value);
      if (key === 'departure' || key === 'arrival') next[key] = next[key].slice(0, 5);
    }
    if (resource === 'complaints' && next.status === 'NEW') next.status = 'IN_PROGRESS';
    setValues(next); initialized.current = key;
  }, [resource, id, creating, record.data]);
  function change(key: string, value: string) { setValues(previous => ({ ...previous, [key]: value })); }
  function field(key: string, label: string, options: { numeric?: boolean; multiline?: boolean; maxLength?: number; secret?: boolean } = {}) {
    return <Field key={key} label={label} value={values[key] ?? ''} onChangeText={value => change(key, value)} keyboardType={options.numeric ? 'numbers-and-punctuation' : 'default'} multiline={options.multiline} maxLength={options.maxLength} secret={options.secret} autoCapitalize={key === 'email' || key === 'password' ? 'none' : undefined} editable={!busy && canEdit} />;
  }
  function choice(key: string, label: string, options: { value: string; label: string }[]) {
    return <Choice key={key} label={label} value={values[key] ?? ''} options={options} onChange={value => { change(key, value); if (resource === 'schedules' && key === 'line_id') change('bus_id', ''); if (resource === 'buses' && key === 'status' && value === 'MAINTENANCE') { change('line_id', ''); change('passengers', '0'); } }} />;
  }
  const lineOptions = (lines.data ?? []).map(line => ({ value: String(line.id), label: `${line.code} · ${line.name}` }));
  const busOptions = (buses.data ?? []).filter(bus => bus.status === 'AVAILABLE' && (resource === 'schedules' ? String(bus.line_id) === values.line_id : !bus.line_id || String(bus.line_id) === id)).map(bus => ({ value: String(bus.id), label: bus.code }));
  function prepare() {
    setError(''); const body = payload(resource, values);
    if (Object.values(body).some(value => typeof value === 'number' && !Number.isFinite(value))) { setError('Vérifiez les champs numériques.'); return; }
    if (['stops', 'schedules', 'students'].includes(resource) && !values.line_id) { setError('Sélectionnez une ligne.'); return; }
    if (resource === 'schedules' && (!values.bus_id || !values.days)) { setError('Choisissez un bus et au moins un jour.'); return; }
    setConfirm('save');
  }
  async function commit() {
    if (!confirm || busy) return;
    setBusy(true); setError('');
    try {
      if (confirm === 'delete') { await send(`/${resource}/${id}?confirmed=true`, 'DELETE'); setDone('Suppression effectuée'); }
      else { await send(`/${resource}${creating ? '' : `/${id}`}`, creating ? 'POST' : 'PUT', payload(resource, values)); setDone(resource === 'complaints' ? 'Réponse envoyée' : 'Enregistrement effectué'); }
      setConfirm(null);
    } catch (cause) { setError((cause as Error).message); setConfirm(null); }
    finally { setBusy(false); }
  }
  if (!valid || (creating && resource === 'complaints')) return <Page title="Page introuvable"><Button title="Retour à l’administration" onPress={() => replace('/admin')} /></Page>;
  if (done) return <Page back={false} title="Opération réussie"><Card tone="success"><Heading>{done}</Heading><T>Les données ont été confirmées par le serveur.</T></Card><Button title="Retour à la liste" onPress={() => replace(`/admin/${resource}`)} /><Button title="Retour à l’administration" kind="secondary" onPress={() => replace('/admin')} /></Page>;
  return <Page title={creating ? createTitles[resource] : resource === 'complaints' ? 'Traiter le dossier' : ({ lines: 'Modifier une ligne', stops: 'Modifier un arrêt', schedules: 'Modifier un horaire', buses: 'Modifier un bus', announcements: 'Modifier une annonce', students: 'Modifier le compte et le trajet' } as Partial<Record<ResourceName, string>>)[resource]}>
    {!creating && <ResourceState {...record} hasData={Boolean(record.data)} />}<ResourceState {...lines} hasData={Boolean(lines.data)} /><ResourceState {...buses} hasData={Boolean(buses.data)} />
    {(creating || record.data) && <>
      {resource === 'lines' && <>{field('code', 'Code de la ligne', { maxLength: 12 })}{field('name', 'Nom de la ligne', { maxLength: 100 })}{field('terminus', 'Terminus', { maxLength: 100 })}{choice('bus_id', 'Bus à affecter (facultatif)', [{ value: '', label: 'Aucune affectation supplémentaire' }, ...busOptions])}{choice('status', 'Statut', [{ value: 'ACTIVE', label: 'Active' }, { value: 'DRAFT', label: 'Brouillon' }])}<Note>Les affectations existantes se gèrent aussi depuis la fiche du bus.</Note></>}
      {resource === 'stops' && <>{field('name', 'Nom de l’arrêt', { maxLength: 100 })}{choice('line_id', 'Ligne', lineOptions)}{field('position', 'Ordre de passage', { numeric: true })}{field('latitude', 'Latitude fictive', { numeric: true })}{field('longitude', 'Longitude fictive', { numeric: true })}<Note>Les autres arrêts sont renumérotés automatiquement.</Note></>}
      {resource === 'schedules' && <>{choice('line_id', 'Ligne', lineOptions)}{choice('bus_id', 'Bus affecté à la ligne', busOptions)}{field('departure', 'Départ (HH:MM)', { maxLength: 5 })}{field('arrival', 'Arrivée (HH:MM)', { maxLength: 5 })}{choice('direction', 'Sens', [{ value: 'OUTBOUND', label: 'Aller au campus' }, { value: 'RETURN', label: 'Retour' }])}<Note>Jours de circulation</Note><Row>{weekdays.map((day, index) => { const selected = (values.days ?? '').split(',').filter(Boolean); return <Chip key={day} title={day} selected={selected.includes(String(index))} onPress={() => change('days', (selected.includes(String(index)) ? selected.filter(value => value !== String(index)) : [...selected, String(index)]).sort().join(','))} />; })}</Row></>}
      {resource === 'students' && <>{field('full_name', 'Nom complet')}{field('email', 'Adresse e-mail universitaire')}{field('student_number', 'Matricule')}{field('program', 'Filière')}{choice('line_id', 'Trajet attribué', (lines.data ?? []).filter(line => line.status === 'ACTIVE').map(line => ({ value: String(line.id), label: line.code + ' · ' + line.name })))}{creating && field('password', 'Mot de passe initial (10 caractères minimum)', { secret: true, maxLength: 128 })}<Note>L’étudiant voit uniquement la ligne attribuée. Un changement prend effet côté serveur et notifie l’étudiant.</Note></>}
      {resource === 'buses' && <>{field('code', 'Identifiant du bus', { maxLength: 20 })}{field('plate', 'Immatriculation fictive', { maxLength: 30 })}{field('capacity', 'Capacité (places)', { numeric: true })}{field('passengers', 'Passagers à bord (simulation)', { numeric: true })}<Note>Laissez vide si le nombre est inconnu. Ne dépassez pas la capacité.</Note>{choice('status', 'Disponibilité', [{ value: 'AVAILABLE', label: 'Disponible' }, { value: 'MAINTENANCE', label: 'Maintenance' }])}{values.status !== 'MAINTENANCE' && choice('line_id', 'Ligne affectée', [{ value: '', label: 'Non affecté' }, ...lineOptions])}</>}
      {resource === 'announcements' && <>{field('title', 'Titre', { maxLength: 120 })}{choice('line_id', 'Destinataires', [{ value: '', label: 'Tout le réseau' }, ...lineOptions])}{choice('level', 'Niveau', [{ value: 'INFO', label: 'Information' }, { value: 'IMPORTANT', label: 'Important' }])}{field('message', 'Message', { multiline: true, maxLength: 2000 })}{choice('status', 'Publication', [{ value: 'DRAFT', label: 'Enregistrer comme brouillon' }, { value: 'PUBLISHED', label: 'Publier et notifier les destinataires' }])}</>}
      {resource === 'complaints' && record.data && <><Card><Note>{String(record.data.reference)} · {String(record.data.student_name)}</Note><Heading>{String(record.data.subject)}</Heading><T>{String(record.data.description)}</T><Badge value={String(record.data.status)} /></Card>{canEdit ? <>{choice('status', 'Statut du dossier', [{ value: 'IN_PROGRESS', label: 'En cours' }, { value: 'RESOLVED', label: 'Traitée' }])}{field('response', 'Réponse du service transport', { multiline: true, maxLength: 2000 })}</> : <Card tone="blue"><Heading>Réponse envoyée</Heading><T>{String(record.data.response)}</T></Card>}<Note>La réponse sera visible dans l’espace personnel de l’étudiant.</Note></>}
      {Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}
      {canEdit && <Button title={resource === 'complaints' ? 'Envoyer la réponse' : resource === 'announcements' && values.status === 'PUBLISHED' ? 'Publier l’annonce' : 'Enregistrer'} disabled={busy} onPress={prepare} />}
      {!creating && resource !== 'complaints' && resource !== 'students' && <Button title="Supprimer" kind="danger" disabled={busy} onPress={() => { setError(''); setConfirm('delete'); }} />}
    </>}
    <Confirm visible={confirm !== null} title={confirm === 'delete' ? 'Confirmer la suppression' : 'Confirmer les modifications'} message={confirm === 'delete' ? resource === 'lines' ? 'Les arrêts et horaires seront supprimés, les bus désaffectés. Les réclamations seront conservées et les annonces ciblées retirées de la publication.' : 'Cette suppression retirera la ressource du réseau. Les dépendances sont vérifiées par le serveur.' : resource === 'complaints' ? 'Cette réponse sera visible par l’étudiant et une notification lui sera adressée.' : 'Enregistrer les informations saisies ? Le serveur vérifiera leur validité.'} danger={confirm === 'delete'} busy={busy} onCancel={() => { if (!busy) setConfirm(null); }} onConfirm={() => void commit()} />
  </Page>;
}
