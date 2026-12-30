import { fireEvent, render, screen } from '@testing-library/react-native';
import { Choice, Confirm, Field, ResourceState } from './ui-kit';

jest.mock('expo-router', () => ({ router: { canGoBack: () => false, replace: jest.fn() } }));
jest.mock('@expo/vector-icons', () => ({ Ionicons: () => null }));

it('masque le mot de passe et permet de le révéler', async () => {
  await render(<Field label="Mot de passe" secret value="Campus2026!" onChangeText={jest.fn()} />);
  expect(screen.getByLabelText('Mot de passe').props.secureTextEntry).toBe(true);
  await fireEvent.press(screen.getByLabelText('Afficher le mot de passe'));
  expect(screen.getByLabelText('Mot de passe').props.secureTextEntry).toBe(false);
});
it('permet de choisir une ligne dans la modale', async () => {
  const change = jest.fn();
  await render(<Choice label="Ligne" value="" options={[{ value: '2', label: 'L02 · Jardin Atlas' }]} onChange={change} />);
  await fireEvent.press(screen.getByLabelText('Ligne'));
  await fireEvent.press(screen.getByText('L02 · Jardin Atlas'));
  expect(change).toHaveBeenCalledWith('2');
});
it('présente le cache hors connexion avec une action de reprise', async () => {
  const reload = jest.fn();
  await render(<ResourceState loading={false} error="Réseau absent" offline savedAt="2026-12-18T12:00:00Z" reload={reload} hasData />);
  expect(screen.getByText('Vous êtes hors connexion')).toBeTruthy();
  expect(screen.getByText(/Dernière synchronisation/)).toBeTruthy();
  await fireEvent.press(screen.getByText('Réessayer la connexion')); expect(reload).toHaveBeenCalledTimes(1);
});
it('ne confirme aucune suppression tant que le bouton est en chargement', async () => {
  const confirm = jest.fn();
  await render(<Confirm visible danger busy title="Supprimer la ligne ?" message="Ses horaires seront supprimés." onCancel={jest.fn()} onConfirm={confirm} />);
  const button = screen.getAllByRole('button').find(item => item.props.accessibilityState?.busy);
  expect(button).toBeTruthy();
  await fireEvent.press(button!); expect(confirm).not.toHaveBeenCalled();
});
