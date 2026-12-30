export const clock = (value?: string | null) => value ? value.slice(0, 5) : '—';
export const label: Record<string, string> = { ACTIVE: 'Active', DRAFT: 'Brouillon', AVAILABLE: 'Disponible', MAINTENANCE: 'Maintenance', NEW: 'Nouveau', IN_PROGRESS: 'En cours', RESOLVED: 'Traitée', PUBLISHED: 'Publiée', OUTBOUND: 'Aller au campus', RETURN: 'Retour' };
export const dateLabel = (value: string) => new Date(value).toLocaleDateString('fr-MA', { day: 'numeric', month: 'long' });
export const weekdays = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
