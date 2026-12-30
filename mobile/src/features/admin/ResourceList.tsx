import { useState } from 'react';
import { Pressable } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import { Badge, Button, Card, Chip, Empty, Field, Heading, Note, Page, ResourceState, Row, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { Announcement, Bus, Complaint, Line, Schedule, Stop, User } from '@/types/domain';
import { clock, dateLabel, weekdays } from '@/utils/format';
import { go } from '@/utils/navigation';
import { createTitles, isResource, resourceTitles, ResourceName } from './config';

type RecordRow = Line | Stop | Schedule | Bus | Complaint | Announcement | User;
function summary(resource: ResourceName, item: RecordRow, lines: Line[]) {
  const lineName = 'line_id' in item ? lines.find(line => line.id === item.line_id)?.code ?? 'Sans ligne' : '';
  switch (resource) {
    case 'students': { const row = item as User; return { title: row.full_name, detail: row.student_number + ' · ' + lineName + ' · ' + row.email, status: '' }; }
    case 'lines': { const row = item as Line; return { title: `${row.code} · ${row.name}`, detail: `${row.stop_count} arrêts · départ ${clock(row.next_schedule?.departure)}`, status: row.status }; }
    case 'stops': { const row = item as Stop; return { title: row.name, detail: `${lineName} · ordre ${row.position}`, status: '' }; }
    case 'buses': { const row = item as Bus; return { title: row.code, detail: `${row.plate} · ${row.passengers == null ? 'Occupation non renseignée' : row.passengers === row.capacity ? 'Complet' : row.passengers + '/' + row.capacity + ' passagers'} · ${lineName}`, status: row.status }; }
    case 'schedules': { const row = item as Schedule; return { title: `${lineName} · ${clock(row.departure)} → ${clock(row.arrival)}`, detail: `${row.direction === 'OUTBOUND' ? 'Aller' : 'Retour'} · ${row.days.map(day => weekdays[day]).join(', ')}`, status: '' }; }
    case 'complaints': { const row = item as Complaint; return { title: `${row.reference} · ${row.subject}`, detail: `${row.student_name} · ${dateLabel(row.created_at)}`, status: row.status }; }
    case 'announcements': { const row = item as Announcement; return { title: row.title, detail: row.line_id ? lineName : 'Tout le réseau', status: row.status }; }
  }
}
export default function ResourceList() {
  const { resource: name } = useLocalSearchParams<{ resource: string }>();
  const valid = isResource(name); const resource = valid ? name : 'lines';
  const result = useResource<RecordRow[]>(valid ? `/${resource}` : null);
  const lines = useResource<Line[]>(valid ? '/lines' : null);
  const [search, setSearch] = useState(''); const [status, setStatus] = useState('');
  const filters = { lines: ['ACTIVE', 'DRAFT'], stops: [], schedules: [], students: [], buses: ['AVAILABLE', 'MAINTENANCE'], complaints: ['NEW', 'IN_PROGRESS', 'RESOLVED'], announcements: ['PUBLISHED', 'DRAFT'] }[resource];
  const filterLabels: Record<string, string> = { ACTIVE: 'Actives', DRAFT: 'Brouillons', AVAILABLE: 'Disponibles', MAINTENANCE: 'Maintenance', NEW: 'Nouveaux', IN_PROGRESS: 'En cours', RESOLVED: 'Traitées', PUBLISHED: 'Publiées' };
  const rows = result.data?.map(item => ({ item, ...summary(resource, item, lines.data ?? []) })).filter(row => `${row.title} ${row.detail}`.toLowerCase().includes(search.toLowerCase()) && (!status || row.status === status));
  if (!valid) return <Page title="Page introuvable"><Button title="Retour à l’administration" onPress={() => go('/admin')} /></Page>;
  return <Page title={resourceTitles[resource]} subtitle={`${result.data?.length ?? '—'} éléments · réseau fictif`}>{createTitles[resource] && <Button title={createTitles[resource]!} onPress={() => go(`/admin/${resource}/new`)} />}<Field label="Rechercher" value={search} onChangeText={setSearch} /><Row><Chip title="Tous" selected={!status} onPress={() => setStatus('')} />{filters.map(value => <Chip key={value} title={filterLabels[value]} selected={status === value} onPress={() => setStatus(value)} />)}</Row><ResourceState {...result} hasData={Boolean(result.data)} /><ResourceState {...lines} hasData={Boolean(lines.data)} />{rows?.map(row => <Pressable key={row.item.id} accessibilityRole="button" onPress={() => go(`/admin/${resource}/${row.item.id}`)}><Card><Heading>{row.title}</Heading><Note>{row.detail}</Note>{Boolean(row.status) && <Badge value={row.status} />}<T style={{ color: '#2667ED', fontSize: 12 }}>{resource === 'complaints' ? 'Traiter le dossier' : 'Modifier'} →</T></Card></Pressable>)}{rows?.length === 0 && <Empty action={() => { setSearch(''); setStatus(''); }} />}</Page>;
}
