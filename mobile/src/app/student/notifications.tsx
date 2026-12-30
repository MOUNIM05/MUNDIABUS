import { useState } from 'react';
import { Pressable } from 'react-native';
import { Card, Chip, Empty, Heading, Note, Page, ResourceState, Row, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { send } from '@/services/api';
import { Notification } from '@/types/domain';
import { dateLabel } from '@/utils/format';
import { go } from '@/utils/navigation';

export default function Notifications() {
  const [unread, setUnread] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  const resource = useResource<Notification[]>(`/notifications${unread ? '?unread=true' : ''}`);
  async function open(item: Notification) {
    setBusy(true); setError('');
    try {
      await send(`/notifications/${item.id}`, 'PATCH', { read: true });
      await resource.reload();
      if (item.announcement_id) go(`/student/announcements/${item.announcement_id}`);
      else if (item.complaint_id) go(`/student/complaints/${item.complaint_id}`);
    } catch (cause) { setError((cause as Error).message); } finally { setBusy(false); }
  }
  return <Page title="Notifications"><Row><Chip title="Toutes" selected={!unread} onPress={() => setUnread(false)} /><Chip title="Non lues" selected={unread} onPress={() => setUnread(true)} /></Row><ResourceState {...resource} hasData={Boolean(resource.data)} />{Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}{resource.data?.map(item => <Pressable key={item.id} accessibilityRole="button" disabled={busy} onPress={() => void open(item)}><Card tone={item.read ? 'white' : 'blue'}><Note>{dateLabel(item.created_at)} · {item.read ? 'Lue' : 'Non lue'}</Note><Heading>{item.title}</Heading><T numberOfLines={3}>{item.message}</T></Card></Pressable>)}{resource.data?.length === 0 && <Empty title="Tout est à jour" message="Vos nouvelles informations transport apparaîtront ici." />}</Page>;
}
