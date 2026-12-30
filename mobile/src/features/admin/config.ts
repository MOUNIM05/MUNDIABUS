export type ResourceName = 'lines' | 'stops' | 'schedules' | 'buses' | 'complaints' | 'announcements' | 'students';
export const resourceTitles: Record<ResourceName, string> = { lines: 'Lignes', stops: 'Arrêts', schedules: 'Horaires', buses: 'Bus', complaints: 'Réclamations', announcements: 'Annonces', students: 'Étudiants' };
export const createTitles: Partial<Record<ResourceName, string>> = { lines: 'Créer une ligne', stops: 'Créer un arrêt', schedules: 'Créer un horaire', buses: 'Ajouter un bus', announcements: 'Nouvelle annonce', students: 'Créer un compte étudiant' };
export function isResource(value: string): value is ResourceName { return Object.hasOwn(resourceTitles, value); }
export type FormValues = Record<string, string>;
export const defaults: Record<ResourceName, FormValues> = {
  lines: { code: '', name: '', terminus: 'Campus Mundiapolis', bus_id: '', status: 'ACTIVE' },
  stops: { name: '', line_id: '', position: '1', latitude: '33.5731', longitude: '-7.5898' },
  schedules: { line_id: '', bus_id: '', departure: '07:40', arrival: '08:15', direction: 'OUTBOUND', days: '0,1,2,3,4' },
  buses: { code: '', plate: '', capacity: '48', passengers: '', line_id: '', status: 'AVAILABLE' },
  students: { full_name: '', email: '', student_number: '', program: 'Génie informatique', line_id: '', password: '' },
  complaints: { status: 'IN_PROGRESS', response: '' },
  announcements: { title: '', message: '', line_id: '', level: 'INFO', status: 'DRAFT' },
};
export function payload(resource: ResourceName, values: FormValues) {
  const result: Record<string, unknown> = {};
  for (const key of Object.keys(defaults[resource])) {
    const value = values[key] ?? '';
    if (['line_id', 'bus_id'].includes(key)) result[key] = value ? Number(value) : null;
    else if (key === 'passengers') result[key] = value === '' ? null : Number(value);
    else if (key === 'password' && !value) continue;
    else if (['capacity', 'position', 'latitude', 'longitude'].includes(key)) result[key] = Number(value);
    else if (key === 'days') result[key] = value.split(',').filter(Boolean).map(Number).sort();
    else result[key] = value;
  }
  return result;
}
