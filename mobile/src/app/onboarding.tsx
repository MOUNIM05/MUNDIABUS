import { useState } from 'react';
import { Pressable, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { Button, Card, Icon, Page, Row, T } from '@/components/ui-kit';
import { Ribbon } from '@/components/Ribbon';
import { colors as c, typography } from '@/theme/tokens';
import { replace } from '@/utils/navigation';

const pages = [
  { title: 'Le campus commence', accent: 'au prochain arrêt.', text: 'Vos lignes, vos horaires et vos infos transport réunis au même endroit.', card: 'CASABLANCA → CAMPUS', detail: 'Départ 07:40                Arrivée 08:15', icon: 'bus-outline' as const },
  { title: 'Votre ligne.', accent: 'Sans les détours.', text: 'Repérez votre arrêt et préparez votre trajet avant de quitter la maison.', card: 'L01 · Les Orangers', detail: 'Les Orangers  ·  Al Amal  ·  Campus', icon: 'map-outline' as const },
  { title: 'Moins d’incertitude.', accent: 'Plus de sérénité.', text: 'Consultez une estimation de trajet grâce à la Simulation GPS.', card: 'Simulation GPS', detail: 'Positions fictives, toujours signalées.', icon: 'shield-checkmark-outline' as const },
];
export default function Onboarding() {
  const [step, setStep] = useState(0); const page = pages[step];
  return <Page dark back={false}><StatusBar style="light" /><Row style={{ justifyContent: 'space-between' }}><T style={{ color: c.white }}>MUNDIABUS</T><Pressable onPress={() => replace('/login')} style={{ padding: 12 }}><T style={{ color: c.accent }}>Passer</T></Pressable></Row><View style={{ height: 330, justifyContent: 'center' }}><Ribbon /><Card tone="dark" style={{ borderWidth: 1, borderColor: '#486076', backgroundColor: '#132E47', minHeight: 220, justifyContent: 'center', marginHorizontal: 16 }}><Icon name={page.icon} color={c.accent} size={42} /><T style={{ color: c.white, fontSize: 18, fontWeight: '600' }}>{page.card}</T><T style={{ color: c.white, fontSize: 12 }}>{page.detail}</T></Card></View><Row style={{ justifyContent: 'space-between' }}><T style={{ color: c.accent, fontSize: 12 }}>0{step + 1} / 03</T><Row>{pages.map((_, i) => <View key={i} style={{ width: 24, height: 3, backgroundColor: i === step ? c.accent : '#506076' }} />)}</Row></Row><T style={{ ...typography.hero, color: c.white }}>{page.title}{'\n'}<T style={{ ...typography.hero, color: c.accent }}>{page.accent}</T></T><T style={{ color: '#D8E4F0', marginVertical: 16 }}>{page.text}</T><Button title={step === 2 ? 'Commencer' : 'Continuer'} onPress={() => step === 2 ? replace('/login') : setStep(step + 1)} /><T style={{ color: '#D8E4F0', fontSize: 12 }}>Démonstration · itinéraires fictifs</T></Page>;
}
