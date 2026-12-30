import { useState } from 'react';
import { Button, Card, Choice, Field, Note, Page, ResourceState, T } from '@/components/ui-kit';
import { useResource } from '@/hooks/useResource';
import { send } from '@/services/api';
import { Complaint, Line } from '@/types/domain';
import { complaintErrors } from '@/utils/validation';
import { replace } from '@/utils/navigation';

export default function NewComplaint() {
  const lines = useResource<Line[]>('/lines', true);
  const [, setLine] = useState(''); const [category, setCategory] = useState('Retard au départ');
  const [date, setDate] = useState(''); const [subject, setSubject] = useState(''); const [description, setDescription] = useState('');
  const [errors, setErrors] = useState({ subject: '', description: '', date: '' });
  const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  async function submit() {
    if (busy) return;
    const validation = complaintErrors(subject, description, date); setErrors(validation); setError('');
    const assigned = lines.data?.[0]?.id;
    if (!assigned) { setError('Sélectionnez une ligne.'); return; }
    if (Object.values(validation).some(Boolean)) return;
    setBusy(true);
    try {
      const result = await send<Complaint>('/complaints', 'POST', { line_id: assigned, category, incident_date: date, subject, description });
      replace(`/student/complaints/${result.id}?sent=1`);
    } catch (cause) { setError((cause as Error).message); } finally { setBusy(false); }
  }
  return <Page title="Nouvelle réclamation" subtitle="Nous sommes à votre écoute."><ResourceState {...lines} hasData={Boolean(lines.data)} /><Choice label="Catégorie" value={category} options={['Retard au départ', 'Information sur un arrêt', 'Confort', 'Autre'].map(value => ({ value, label: value }))} onChange={setCategory} /><Choice label="Ligne concernée" value={String(lines.data?.[0]?.id ?? '')} options={(lines.data ?? []).map(item => ({ value: String(item.id), label: `${item.code} · ${item.name}` }))} onChange={setLine} /><Field label="Date de l’incident (AAAA-MM-JJ)" placeholder="2026-12-18" value={date} onChangeText={setDate} error={errors.date} maxLength={10} /><Field label="Objet" value={subject} onChangeText={setSubject} error={errors.subject} maxLength={120} /><Field label="Description" value={description} onChangeText={setDescription} multiline maxLength={1000} error={errors.description} /><Note>{description.length} / 1 000 caractères</Note>{Boolean(error) && <Card tone="error"><T accessibilityRole="alert">{error}</T></Card>}<Button title="Envoyer la réclamation" loading={busy} disabled={lines.offline} onPress={() => void submit()} /><Note>Le service transport répondra dans votre espace personnel.</Note></Page>;
}
