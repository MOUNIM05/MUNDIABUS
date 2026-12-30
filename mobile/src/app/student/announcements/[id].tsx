import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Heading, Note, Page, ResourceState, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { Announcement } from '@/types/domain';
import { dateLabel } from '@/utils/format';
import { go } from '@/utils/navigation';

export default function AnnouncementDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource<Announcement>(`/announcements/${id}`); const item = resource.data;
  return <Page title="Information transport"><ResourceState {...resource} hasData={Boolean(item)} />{item && <><Card tone={item.level === 'IMPORTANT' ? 'warning' : 'blue'}><Note>{item.line_id ? 'Information de votre ligne' : 'Tout le réseau'} · {item.published_at && dateLabel(item.published_at)}</Note><Heading>{item.title}</Heading><T>{item.message}</T></Card><Button title="Consulter les horaires" onPress={() => go(`/student/schedules${item.line_id ? `?line_id=${item.line_id}` : ''}`)} /></>}</Page>;
}
