import { useState } from 'react';
import { ActivityIndicator, Pressable, View } from 'react-native';
import { Button, Card, Field, Icon, Note, Page, Row, T } from '@/components/ui-kit';
import { useSession } from '@/contexts/SessionContext';
import { colors as c, typography } from '@/theme/tokens';
import { go, replace } from '@/utils/navigation';
import { loginErrors } from '@/utils/validation';

const demoEmail = (admin: boolean) => admin ? 'admin@transport.demo.ma' : 'sara.bennani@etudiant.demo.ma';
const demoPassword = 'Campus2026!';

export default function Login() {
  const { login, logout, ready, error: sessionError } = useSession();
  const [admin, setAdmin] = useState(false);
  const [email, setEmail] = useState(demoEmail(false));
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState({ email: '', password: '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  function fillDemoCredentials() {
    setEmail(demoEmail(admin));
    setPassword(demoPassword);
    setErrors({ email: '', password: '' });
    setError('');
  }
  async function submit() {
    if (busy) return;
    const validation = loginErrors(email.trim(), password); setErrors(validation);
    if (validation.email || validation.password) return;
    setBusy(true); setError('');
    try {
      const user = await login(email.trim(), password);
      if ((user.role === 'ADMIN') !== admin) {
        await logout(); throw new Error('Ce compte ne correspond pas à l’espace sélectionné.');
      }
      replace(user.role === 'ADMIN' ? '/admin' : '/student');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Connexion impossible.'); }
    finally { setBusy(false); }
  }
  if (!ready) return <Page back={false}><ActivityIndicator accessibilityLabel="Chargement de la session" color={c.blue} /></Page>;
  return <Page back={false}>
    <View style={{ marginTop: 28, marginBottom: 12 }}>
      <T style={{ fontWeight: '700', fontSize: 18 }}>MUNDIABUS</T>
      <Note>Le campus, à votre rythme.</Note>
    </View>
    <T style={typography.hero}>{admin ? 'Pilotez le\nprochain départ.' : 'Ravi de vous\nretrouver.'}</T>
    <T style={{ color: c.muted }}>Votre prochain trajet commence ici.</T>
    <Row style={{ backgroundColor: c.paleBlue, borderRadius: 14, padding: 4, marginVertical: 8 }}>
      {['Étudiant', 'Administration'].map((name, i) => <Pressable
        key={name}
        accessibilityRole="button"
        accessibilityState={{ selected: admin === Boolean(i) }}
        disabled={busy}
        onPress={() => { setAdmin(Boolean(i)); setEmail(demoEmail(Boolean(i))); setError(''); }}
        style={{ flex: 1, minHeight: 44, alignItems: 'center', justifyContent: 'center', backgroundColor: admin === Boolean(i) ? c.white : 'transparent', borderRadius: 10 }}
      ><T style={{ fontSize: 12, color: admin === Boolean(i) ? c.blue : c.muted }}>{name}</T></Pressable>)}
    </Row>
    <Button title="Remplir le compte démo" kind="secondary" disabled={busy} onPress={fillDemoCredentials} />
    <Field label="Adresse e-mail universitaire" value={email} onChangeText={setEmail} autoCapitalize="none" autoComplete="email" keyboardType="email-address" error={errors.email} />
    <Field label="Mot de passe" value={password} onChangeText={setPassword} secret autoCapitalize="none" autoComplete="current-password" error={errors.password} onSubmitEditing={() => void submit()} />
    <Pressable onPress={() => go('/forgot-password')} style={{ paddingVertical: 12 }}><T style={{ color: c.blue, fontWeight: '600' }}>Mot de passe oublié ?</T></Pressable>
    {Boolean(error || sessionError) && <Card tone="error"><T accessibilityRole="alert">{error || sessionError}</T></Card>}
    <Button title="Se connecter" loading={busy} onPress={() => void submit()} />
    <Row><Icon name="shield-checkmark-outline" color={c.muted} /><Note>Accès réservé à la communauté Mundiapolis</Note></Row>
    <Note>Démonstration · comptes fictifs locaux.</Note>
    <Note>Mot de passe de démonstration : {demoPassword}</Note>
  </Page>;
}
