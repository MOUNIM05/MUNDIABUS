import { useLocalSearchParams } from 'expo-router';
import { Badge, Button, Card, Heading, Icon, Note, Page, ResourceState, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { Complaint } from '@/types/domain';
import { dateLabel } from '@/utils/format';
import { replace } from '@/utils/navigation';

export default function ComplaintDetail() {
  const { id, sent } = useLocalSearchParams<{ id: string; sent?: string }>();
  const resource = useResource<Complaint>(`/complaints/${id}`); const item = resource.data;
  return <Page title={sent ? 'Réclamation envoyée' : 'Votre réclamation'}><ResourceState {...resource} hasData={Boolean(item)} />{item && <>{sent && <Card tone="success"><Icon name="checkmark-circle-outline" /><Heading>Nous avons reçu votre demande.</Heading><T>Référence : {item.reference}</T><Note>Le délai dépend du service transport. Vous recevrez une notification lors de sa réponse.</Note></Card>}<Card><Note>{item.reference} · {dateLabel(item.incident_date)}</Note><Heading>{item.subject}</Heading><Badge value={item.status} /><T>{item.description}</T></Card><Heading>Réponse du transport</Heading>{item.response ? <Card tone="blue"><T>{item.response}</T>{item.responded_at && <Note>{dateLabel(item.responded_at)}</Note>}</Card> : <Note>Votre demande est en attente d’une réponse.</Note>}<Button title="Voir mon historique" kind="secondary" onPress={() => replace('/student/complaints')} /><Button title="Retour à l’accueil" onPress={() => replace('/student')} /></>}</Page>;
}
