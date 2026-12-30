import { useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { Button, Card, Field, Note, Page, T } from '@/components/ui-kit';
import { send } from '@/services/api';
import { loginErrors } from '@/utils/validation';
import { replace } from '@/utils/navigation';
import { useSession } from '@/contexts/SessionContext';
export default function ForgotPassword() {
  const { ready } = useSession();
  const [email, setEmail] = useState(''); const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function submit() {
    if (busy || sent) return;
    const validation = loginErrors(email, 'ignored');
    if (validation.email) { setError(validation.email); return; }
    setBusy(true); setError('');
    try { await send('/auth/forgot-password', 'POST', { email }); setSent(true); }
    catch (cause) { setError((cause as Error).message); } finally { setBusy(false); }
  }
  if (!ready) return <Page back={false}><ActivityIndicator accessibilityLabel="Chargement de la session" /></Page>;
  return <Page back={false} title={sent ? 'Demande enregistrée' : 'Retrouver votre accès'} subtitle="Saisissez votre adresse universitaire."><T>{sent ? 'Si un compte correspond à cette adresse, une demande de récupération est simulée.' : 'La récupération par e-mail est simulée pour cette démonstration.'}</T><Field label="Adresse e-mail" value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" editable={!sent} />{Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}<Button title={sent ? 'Demande envoyée · démo' : 'Envoyer la demande'} disabled={sent} loading={busy} onPress={() => void submit()} /><Button title="Retour à la connexion" kind="secondary" onPress={() => replace('/login')} /><Note>Démonstration · aucun e-mail réel n’est envoyé.</Note></Page>;
}
