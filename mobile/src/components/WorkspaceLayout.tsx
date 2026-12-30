import { ActivityIndicator, Pressable, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Href, Redirect, Stack, usePathname } from 'expo-router';
import { useSession } from '@/contexts/SessionContext';
import { Button, Card, Heading, Icon, Page, T } from './ui-kit';
import { colors as c } from '@/theme/tokens';
import { go } from '@/utils/navigation';
import { Role } from '@/types/domain';

export function WorkspaceLayout({ role }: { role: Role }) {
  const { user, ready } = useSession();
  const path = usePathname();
  if (!ready) return <Page back={false}><ActivityIndicator color={c.blue} /></Page>;
  if (!user) return <Redirect href={'/login' as Href} />;
  if (user.role !== role) return <Page back={false}><Card tone="blue"><Icon name="shield-checkmark-outline" /><Heading>Accès réservé</Heading><T>Votre compte ne permet pas d’accéder à cet espace.</T></Card><Button title="Retour à mon accueil" onPress={() => go(user.role === 'ADMIN' ? '/admin' : '/student')} /></Page>;
  const base = role === 'ADMIN' ? '/admin' : '/student';
  const links = role === 'ADMIN'
    ? [{ label: 'Accueil', to: base, icon: 'home-outline' as const }, { label: 'Lignes', to: `${base}/lines`, icon: 'bus-outline' as const }, { label: 'Annonces', to: `${base}/announcements`, icon: 'notifications-outline' as const }, { label: 'Compte', to: `${base}/profile`, icon: 'person-outline' as const }]
    : [{ label: 'Accueil', to: base, icon: 'home-outline' as const }, { label: 'Lignes', to: `${base}/lines`, icon: 'bus-outline' as const }, { label: 'Carte', to: `${base}/simulation`, icon: 'map-outline' as const }, { label: 'Profil', to: `${base}/profile`, icon: 'person-outline' as const }];
  return <View style={{ flex: 1, backgroundColor: c.background }}>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: c.background } }} />
    <SafeAreaView edges={['bottom']} style={{ backgroundColor: c.white, borderTopLeftRadius: 20, borderTopRightRadius: 20 }}>
      <View style={{ flexDirection: 'row', maxWidth: 560, alignSelf: 'center', width: '100%', paddingVertical: 8 }}>
        {links.map(link => { const selected = path === link.to || (link.to !== base && path.startsWith(`${link.to}/`)); return <Pressable key={link.to} accessibilityRole="button" accessibilityLabel={link.label} accessibilityState={{ selected }} onPress={() => go(link.to)} style={{ flex: 1, minHeight: 54, alignItems: 'center', justifyContent: 'center', gap: 3 }}><Icon name={link.icon} color={selected ? c.blue : c.muted} /><T style={{ fontSize: 11, color: selected ? c.blue : c.muted }}>{link.label}</T></Pressable>; })}
      </View>
    </SafeAreaView>
  </View>;
}
