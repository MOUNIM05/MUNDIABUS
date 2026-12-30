import { useLocalSearchParams } from 'expo-router';
import { Button, Card, Heading, Note, Page, ResourceState, Row, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { Line } from '@/types/domain';
import { go } from '@/utils/navigation';
import { colors as c } from '@/theme/tokens';

export default function LineDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const resource = useResource<Line>(`/lines/${id}`, true); const line = resource.data;
  return <Page title={line ? `${line.code} · ${line.name}` : 'Votre ligne'} subtitle={line?.terminus}><ResourceState {...resource} hasData={Boolean(line)} />{line && <><Card tone="blue"><Heading>{line.stop_count} arrêts</Heading><T>{line.name} → {line.terminus}</T></Card><Button title="Consulter les horaires" onPress={() => go(`/student/schedules?line_id=${line.id}`)} /><Button title="Voir la Simulation GPS" kind="secondary" onPress={() => go(`/student/simulation?line_id=${line.id}`)} /><Heading>Votre itinéraire</Heading><Card>{line.stops?.map(stop => <Row key={stop.id}><T style={{ backgroundColor: c.paleBlue, color: c.blue, borderRadius: 18, padding: 8, minWidth: 36, textAlign: 'center' }}>{stop.position}</T><T style={{ flex: 1 }}>{stop.name}</T></Row>)}{!line.stops?.length && <Note>Les arrêts seront publiés prochainement.</Note>}</Card></>}</Page>;
}
