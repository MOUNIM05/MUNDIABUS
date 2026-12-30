import { Stack, type ErrorBoundaryProps } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { SessionProvider } from '@/contexts/SessionContext';
import { Button, Card, Heading, Page, T } from '@/components/ui-kit';

export function ErrorBoundary({ retry }: ErrorBoundaryProps) {
  return <Page back={false}><Card tone="error"><Heading>Un petit contretemps</Heading><T>Cette page n’a pas pu être affichée. Vos données enregistrées sont conservées.</T></Card><Button title="Réessayer" onPress={retry} /></Page>;
}
export default function RootLayout() {
  return <SafeAreaProvider><SessionProvider><StatusBar style="dark" /><Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#F7F9FD' }, animation: 'slide_from_right' }} /></SessionProvider></SafeAreaProvider>;
}
