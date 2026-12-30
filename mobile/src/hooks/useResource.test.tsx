import { act, renderHook, waitFor } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ApiError, api } from '@/services/api';
import { useResource } from './useResource';

const mockUser = { id: 1, role: 'STUDENT', line_id: 1 };
jest.mock('@/contexts/SessionContext', () => ({ useSession: () => ({ user: mockUser }) }));
jest.mock('@/services/api', () => { const actual = jest.requireActual('@/services/api'); return { ...actual, api: jest.fn() }; });
jest.mock('@react-native-async-storage/async-storage', () => jest.requireActual('@react-native-async-storage/async-storage/jest/async-storage-mock'));
jest.mock('expo-router', () => ({ useFocusEffect: (effect: () => void) => { const React = jest.requireActual('react'); React.useEffect(effect, [effect]); } }));
const request = api as jest.MockedFunction<typeof api>;
beforeEach(async () => { request.mockReset(); await AsyncStorage.clear(); });

it('met en cache une lecture et la restitue après perte du réseau', async () => {
  request.mockResolvedValueOnce([{ id: 1, code: 'L01' }]);
  const { result } = await renderHook(() => useResource('/lines', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  request.mockRejectedValueOnce(new ApiError('Hors ligne', 0, true));
  await act(async () => { await result.current.reload(); });
  expect(result.current.offline).toBe(true);
  expect(result.current.data).toEqual([{ id: 1, code: 'L01' }]);
  expect(result.current.savedAt).toBeTruthy();
  expect(await AsyncStorage.getItem('mundiabus.cache.v2:STUDENT:1:1:/lines')).toBeTruthy();
});
it('ne restaure pas le cache après un refus du serveur', async () => {
  await AsyncStorage.setItem('mundiabus.cache.v2:STUDENT:1:1:/lines', JSON.stringify({ data: ['ancien'], savedAt: '2026-01-01' }));
  request.mockRejectedValueOnce(new ApiError('Session expirée', 401));
  const { result } = await renderHook(() => useResource('/lines', true));
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.data).toBeNull(); expect(result.current.offline).toBe(false);
});
it('ignore la réponse tardive d’une ancienne route', async () => {
  let resolveOld!: (value: unknown) => void;
  request.mockImplementationOnce(() => new Promise(resolve => { resolveOld = resolve; }));
  const { result, rerender } = await renderHook((props: { path: string }) => useResource(props.path), { initialProps: { path: '/lines/1' } });
  request.mockResolvedValueOnce({ id: 2 });
  await rerender({ path: '/lines/2' });
  await waitFor(() => expect(result.current.data).toEqual({ id: 2 }));
  await act(async () => { resolveOld({ id: 1 }); });
  expect(result.current.data).toEqual({ id: 2 });
});
it('ne requête pas une ressource désactivée', async () => {
  const { result } = await renderHook(() => useResource(null));
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(request).not.toHaveBeenCalled();
});
