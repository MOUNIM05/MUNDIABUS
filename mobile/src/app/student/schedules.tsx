import { useState } from 'react';
import { useLocalSearchParams } from 'expo-router';
import { Card, Chip, Choice, Empty, Heading, Note, Page, ResourceState, Row, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { Line, Schedule } from '@/types/domain';
import { clock, weekdays } from '@/utils/format';
import { colors as c } from '@/theme/tokens';

export default function Schedules() {
  const params = useLocalSearchParams<{ line_id?: string }>();
  const [line, setLine] = useState(params.line_id ?? ''); const [direction, setDirection] = useState('OUTBOUND');
  const [day, setDay] = useState((new Date().getDay() + 6) % 7);
  const lines = useResource<Line[]>('/lines', true);
  const resource = useResource<Schedule[]>(`/schedules?day=${day}&direction=${direction}${line ? `&line_id=${line}` : ''}`, true);
  return <Page title="Horaires" subtitle="Préparez votre prochain départ."><ResourceState {...lines} hasData={Boolean(lines.data)} /><Choice label="Ligne" value={line} options={[{ value: '', label: 'Toutes les lignes' }, ...(lines.data ?? []).map(item => ({ value: String(item.id), label: `${item.code} · ${item.name}` }))]} onChange={setLine} /><Row><Chip title="Aller au campus" selected={direction === 'OUTBOUND'} onPress={() => setDirection('OUTBOUND')} /><Chip title="Retour" selected={direction === 'RETURN'} onPress={() => setDirection('RETURN')} /></Row><Row>{weekdays.map((name, index) => <Chip key={name} title={name} selected={day === index} onPress={() => setDay(index)} />)}</Row><ResourceState {...resource} hasData={Boolean(resource.data)} />{resource.data?.map(item => <Card key={item.id}><Note>{lines.data?.find(row => row.id === item.line_id)?.code ?? 'Ligne'} · {direction === 'OUTBOUND' ? 'Vers le campus' : 'Retour du campus'}</Note><Row style={{ justifyContent: 'space-between' }}><Heading>{clock(item.departure)}</Heading><T style={{ color: c.blue }}>→</T><Heading>{clock(item.arrival)}</Heading></Row><Note>Départ                                            Arrivée</Note></Card>)}{resource.data?.length === 0 && <Empty title="Aucun départ ce jour" message="Sélectionnez un autre jour, une autre ligne ou un autre sens." />}</Page>;
}
