import { api, ApiError, configureSession, send } from './api';

const fetchMock = jest.fn();
global.fetch = fetchMock;

beforeEach(() => { fetchMock.mockReset(); configureSession(null); });
function response(status: number, body: unknown = {}) {
  fetchMock.mockResolvedValue({ ok: status < 400, status, json: async () => body });
}
it('joint le jeton et sérialise les mutations', async () => {
  configureSession('session-test'); response(201, { id: 3 });
  expect(await send('/complaints', 'POST', { subject: 'Retard' })).toEqual({ id: 3 });
  const request = fetchMock.mock.calls[0][1];
  expect(request.headers.Authorization).toBe('Bearer session-test');
  expect(request.body).toBe('{"subject":"Retard"}');
});
it('accepte une réponse vide après suppression', async () => {
  response(204); expect(await send('/lines/3', 'DELETE')).toBeUndefined();
});
it('distingue validation serveur et panne réseau', async () => {
  response(422, { detail: [{ loc: ['body', 'days'], msg: 'Un jour est nécessaire' }] });
  await expect(api('/schedules')).rejects.toMatchObject({ status: 422, network: false, message: 'days: Un jour est nécessaire' });
  fetchMock.mockRejectedValue(new TypeError('offline'));
  await expect(api('/lines')).rejects.toMatchObject({ status: 0, network: true });
});
it('expire une session refusée sans fermer une session sur une erreur de connexion', async () => {
  const expire = jest.fn(); configureSession('token', expire); response(401);
  await expect(api('/users/me')).rejects.toBeInstanceOf(ApiError); expect(expire).toHaveBeenCalledTimes(1);
  expire.mockClear();
  await expect(send('/auth/login', 'POST', {})).rejects.toBeInstanceOf(ApiError); expect(expire).not.toHaveBeenCalled();
});
it('interrompt une requête bloquée après dix secondes', async () => {
  jest.useFakeTimers();
  fetchMock.mockImplementation((_url, options) => new Promise((_resolve, reject) => options.signal.addEventListener('abort', () => reject(new Error('aborted')))));
  const pending = expect(api('/lines')).rejects.toMatchObject({ network: true });
  await jest.advanceTimersByTimeAsync(10000); await pending; jest.useRealTimers();
});
it('ne ferme pas une nouvelle session à cause d’une ancienne requête', async () => {
  const expire = jest.fn(); let finish!: (value: unknown) => void;
  configureSession('ancienne', expire);
  fetchMock.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
  const pending = expect(api('/lines')).rejects.toBeInstanceOf(ApiError);
  configureSession('nouvelle', expire);
  finish({ ok: false, status: 401, json: async () => ({}) });
  await pending; expect(expire).not.toHaveBeenCalled();
});
