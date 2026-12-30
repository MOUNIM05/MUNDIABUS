import { useState } from 'react';
import { Button, Card, Confirm, Heading, Note, Page, T } from './ui-kit';
import { useResource } from '@/hooks/useResource';
import { Line } from '@/types/domain';
import { useSession } from '@/contexts/SessionContext';
import { go, replace } from '@/utils/navigation';

export function ProfileScreen() {
  const { user, logout } = useSession();
  const lines = useResource<Line[]>(user?.role === 'STUDENT' ? '/lines' : null, true);
  const [confirm, setConfirm] = useState(false); const [busy, setBusy] = useState(false); const [error, setError] = useState('');
  async function exit() {
    setBusy(true);
    try { await logout(); replace('/login'); }
    catch (cause) { setError((cause as Error).message); setConfirm(false); }
    finally { setBusy(false); }
  }
  return <Page title={user?.role === 'ADMIN' ? 'Mon compte' : 'Mon profil'}><Card><Heading>{user?.full_name}</Heading><T>{user?.email}</T>{user?.student_number && <Note>{user.student_number} · {user.program}</Note>}<Note>{user?.role === 'ADMIN' ? 'Administration du transport' : 'Communauté Mundiapolis'}</Note></Card>{user?.role === 'STUDENT' && <><Card><Note>Mon trajet attribué</Note><Heading>{lines.data?.[0] ? lines.data[0].code + ' · ' + lines.data[0].name : 'Aucun trajet attribué'}</Heading><Note>Pour modifier votre trajet, contactez le service transport.</Note></Card><Button title="Mes réclamations" kind="secondary" onPress={() => go('/student/complaints')} /><Button title="Mes notifications" kind="secondary" onPress={() => go('/student/notifications')} /></>}<Card tone="blue"><Heading>Une question ?</Heading><T>Le service transport de démonstration est accessible via les réclamations.</T><Note>Coordonnées et comptes fictifs · aucun e-mail réel envoyé.</Note></Card>{Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}<Button title="Se déconnecter" kind="danger" onPress={() => setConfirm(true)} /><Confirm visible={confirm} title="Fermer la session ?" message="Vous pourrez vous reconnecter avec votre compte." busy={busy} confirmTitle="Se déconnecter" cancelTitle="Rester connecté" onCancel={() => setConfirm(false)} onConfirm={() => void exit()} /></Page>;
}
