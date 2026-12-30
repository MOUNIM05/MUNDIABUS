import { Pressable, View } from 'react-native';
import { Button, Card, Empty, Heading, Icon, Note, Page, ResourceState, Row, T } from '@/components/ui-kit';
import { useSession } from '@/contexts/SessionContext';
import { useResource } from '@/hooks/useResource';
import { Announcement, Line, Notification } from '@/types/domain';
import { colors as c, typography } from '@/theme/tokens';
import { clock } from '@/utils/format';
import { go } from '@/utils/navigation';

export default function StudentHome() {
  const { user } = useSession();
  const lines = useResource<Line[]>('/lines', true);
  const announcements = useResource<Announcement[]>('/announcements');
  const notifications = useResource<Notification[]>('/notifications?unread=true');
  const candidates = lines.data;
  const next = candidates?.filter(line => line.next_schedule).sort((a, b) => (a.next_schedule!.departure_at ?? '').localeCompare(b.next_schedule!.departure_at ?? ''))[0];
  const announcement = announcements.data?.[0];
  return <Page back={false}>
    <Row style={{ justifyContent: 'space-between', marginTop: 12 }}><View style={{ flex: 1 }}><Note>{new Date().toLocaleDateString('fr-MA', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Casablanca' }).toUpperCase()}</Note><T style={typography.title}>Bonjour {user?.full_name.split(' ')[0]}.</T></View><Pressable accessibilityRole="button" accessibilityLabel="Notifications" onPress={() => go('/student/notifications')} style={{ padding: 14, backgroundColor: c.white, borderRadius: 30 }}><Icon name="notifications-outline" color={c.navy} />{Boolean(notifications.data?.length) && <T style={{ color: c.blue, fontSize: 11 }}>{notifications.data!.length}</T>}</Pressable></Row>
    <ResourceState {...lines} hasData={Boolean(lines.data)} />
    {next ? <Card tone="dark"><Row style={{ justifyContent: 'space-between' }}><T style={{ color: c.white, fontWeight: '600' }}>{next.code} · {next.name}</T><T style={{ color: c.accent, fontSize: 12 }}>DÉMO</T></Row><Note> </Note><Row style={{ justifyContent: 'space-between' }}><View><T style={{ color: c.white, fontSize: 12 }}>Départ</T><T style={{ ...typography.hero, color: c.white }}>{clock(next.next_schedule?.departure)}</T></View><View><T style={{ color: c.white, fontSize: 12 }}>Campus</T><T style={{ ...typography.title, color: c.white }}>{clock(next.next_schedule?.arrival)}</T></View></Row><T style={{ color: c.white, fontSize: 12 }}>{new Date(next.next_schedule!.departure_at!).toLocaleDateString('fr-MA', { timeZone: 'Africa/Casablanca', weekday: 'long', day: 'numeric', month: 'long' })} · {next.name} → {next.terminus}</T><Button title="Voir la Simulation GPS" onPress={() => go(`/student/simulation?line_id=${next.id}`)} /><T style={{ color: c.accent, fontSize: 12 }}>Simulation GPS · positions fictives</T></Card> : !lines.loading && !lines.error && <Empty title="Aucun départ planifié" message="Les horaires apparaîtront dès leur publication." />}
    <Row><View style={{ flex: 1 }}><Button title="Mes lignes" kind="secondary" onPress={() => go('/student/lines')} /></View><View style={{ flex: 1 }}><Button title="Horaires" kind="secondary" onPress={() => go('/student/schedules')} /></View></Row>
    <ResourceState {...announcements} hasData={Boolean(announcements.data)} />
    {announcement && <Pressable accessibilityRole="button" onPress={() => go(`/student/announcements/${announcement.id}`)}><Card tone="warning"><Note>À SAVOIR</Note><Heading>{announcement.title}</Heading><T numberOfLines={2} style={{ color: c.muted }}>{announcement.message}</T></Card></Pressable>}
    <Heading>Votre trajet attribué</Heading><Note>{lines.data?.length ?? '—'} ligne(s) attribuée(s) · Casablanca</Note>
  </Page>;
}
