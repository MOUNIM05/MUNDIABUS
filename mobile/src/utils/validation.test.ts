import { complaintErrors, loginErrors } from './validation';

describe('validation des formulaires', () => {
  it('demande une adresse valide et un mot de passe', () => {
    expect(loginErrors('sara', '').email).toBeTruthy();
    expect(loginErrors('sara', '').password).toBeTruthy();
    expect(loginErrors('sara@example.com', 'Campus2026!')).toEqual({ email: '', password: '' });
  });
  it.each(['2026-02-30', '2026-13-01', '2099-01-01', '12/12/2026', ''])('refuse la date incorrecte %s', date => {
    expect(complaintErrors('Retard', 'Le bus est arrivé en retard.', date).date).toBeTruthy();
  });
  it('accepte une date passée et contrôle les longueurs', () => {
    expect(complaintErrors('Retard', 'Le bus est arrivé en retard.', '2026-01-01')).toEqual({ subject: '', description: '', date: '' });
    expect(complaintErrors('ab', 'court', '2026-01-01').subject).toBeTruthy();
    expect(complaintErrors('Retard', 'a'.repeat(1001), '2026-01-01').description).toBeTruthy();
  });
});
