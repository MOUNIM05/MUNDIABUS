import { ActivityIndicator, View } from 'react-native';
import { Href, Redirect } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { Button, Page, T } from '@/components/ui-kit';
import { Ribbon } from '@/components/Ribbon';
import { useSession } from '@/contexts/SessionContext';
import { colors as c, typography } from '@/theme/tokens';
import { go } from '@/utils/navigation';

export default function Start() {
  const { user, ready } = useSession();
  if (!ready) return <Page back={false}><ActivityIndicator color={c.blue} /></Page>;
  if (user) return <Redirect href={(user.role === 'ADMIN' ? '/admin' : '/student') as Href} />;
  return <Page back={false} dark><StatusBar style="light" /><T style={{ color: c.accent, marginTop: 32 }}>UNIVERSITÉ MUNDIAPOLIS</T><T style={{ ...typography.title, color: c.white, marginTop: 24 }}>MUNDIABUS</T><View style={{ height: 280, marginHorizontal: -24, overflow: 'hidden' }}><Ribbon /></View><T style={{ color: c.accent }}>━━</T><T style={{ ...typography.hero, color: c.white }}>Votre campus.</T><T style={{ ...typography.hero, color: c.accent }}>Votre prochain{'\n'}départ.</T><T style={{ color: '#D8E4F0', marginVertical: 16 }}>Transport universitaire · Casablanca</T><Button title="Découvrir" onPress={() => go('/onboarding')} /></Page>;
}
