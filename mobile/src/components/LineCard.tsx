import { Pressable } from 'react-native';
import { Badge, Card, Heading, Icon, Note, Row, T } from './ui-kit';
import { Line } from '@/types/domain';
import { clock } from '@/utils/format';
import { colors as c } from '@/theme/tokens';

export function LineCard({ line, onPress, onFavorite, busy }: { line: Line; onPress: () => void; onFavorite?: () => void; busy?: boolean }) {
  return <Card><Row style={{ justifyContent: 'space-between' }}><Pressable accessibilityRole="button" onPress={onPress} style={{ flex: 1, minHeight: 44, justifyContent: 'center' }}><Heading>{line.code} · {line.name}</Heading></Pressable>{onFavorite && <Pressable accessibilityRole="button" accessibilityLabel={line.favorite ? `Retirer ${line.code} des favoris` : `Ajouter ${line.code} aux favoris`} disabled={busy} onPress={onFavorite} style={{ padding: 10 }}><Icon name={line.favorite ? 'star' : 'star-outline'} color={c.blue} /></Pressable>}</Row><Note>{line.stop_count} arrêts · départ {clock(line.next_schedule?.departure)}</Note><T style={{ fontSize: 12 }}>{line.name} → {line.terminus}</T><Row style={{ justifyContent: 'space-between' }}><Badge value={line.status} /><Pressable accessibilityRole="button" onPress={onPress} style={{ paddingVertical: 8 }}><T style={{ color: c.blue, fontSize: 12 }}>Voir les détails →</T></Pressable></Row></Card>;
}
