import { Pressable } from 'react-native';
import { Badge, Button, Card, Empty, Heading, Note, Page, ResourceState, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { Complaint } from '@/types/domain';
import { dateLabel } from '@/utils/format';
import { go } from '@/utils/navigation';

export default function Complaints() {
  const resource = useResource<Complaint[]>('/complaints');
  return <Page title="Mes réclamations" subtitle="Un échange simple avec le service transport."><Button title="Nouvelle réclamation" onPress={() => go('/student/complaints/new')} /><ResourceState {...resource} hasData={Boolean(resource.data)} />{resource.data?.map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => go(`/student/complaints/${item.id}`)}><Card><Note>{item.reference} · {dateLabel(item.created_at)}</Note><Heading>{item.subject}</Heading><T numberOfLines={2}>{item.description}</T><Badge value={item.status} /></Card></Pressable>)}{resource.data?.length === 0 && <Empty title="Aucune réclamation" message="Vos demandes et les réponses du service transport apparaîtront ici." />}</Page>;
}
