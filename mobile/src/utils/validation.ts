export function loginErrors(email: string, password: string) {
  return { email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? '' : 'Saisissez une adresse e-mail valide.', password: password.length ? '' : 'Saisissez votre mot de passe.' };
}
export function complaintErrors(subject: string, description: string, date: string) {
  const parsed = new Date(`${date}T12:00:00Z`);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Africa/Casablanca' });
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date && date <= today;
  return { subject: subject.trim().length >= 3 && subject.trim().length <= 120 ? '' : 'L’objet doit contenir de 3 à 120 caractères.', description: description.trim().length >= 10 && description.length <= 1000 ? '' : 'La description doit contenir de 10 à 1 000 caractères.', date: validDate ? '' : 'Saisissez une date passée ou actuelle (AAAA-MM-JJ).' };
}
