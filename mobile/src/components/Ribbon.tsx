import { StyleSheet, View } from 'react-native';
import { colors as c } from '@/theme/tokens';
export function Ribbon() {
  return <View pointerEvents="none" style={StyleSheet.absoluteFill}>
    {[170, 230, 290].map(size => <View key={size} style={{ position: 'absolute', borderWidth: 1, borderColor: size === 230 ? c.accent : '#2667ED88', width: size, height: size, borderRadius: size, left: '50%', marginLeft: -size / 2, top: 25 }} />)}
    <View style={{ position: 'absolute', width: 600, height: 280, borderWidth: 35, borderColor: '#2667ED77', borderRadius: 200, top: 100, left: -110, transform: [{ rotate: '-18deg' }] }} />
    <View style={{ position: 'absolute', width: 600, height: 300, borderTopWidth: 38, borderColor: c.accent, borderRadius: 200, top: 155, left: -110, transform: [{ rotate: '12deg' }] }} />
  </View>;
}
