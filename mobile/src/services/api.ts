export const API_URL = (process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:8000/api').replace(/\/$/, '');
let token: string | null = null;
let unauthorized: (() => void) | undefined;

export class ApiError extends Error {
  constructor(message: string, public status: number, public network = false) { super(message); }
}
export function configureSession(value: string | null, onUnauthorized?: () => void) {
  token = value;
  if (onUnauthorized) unauthorized = onUnauthorized;
}

export async function api<T>(path: string, options: RequestInit = {}): Promise<T> {
  const requestToken = token;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const response = await fetch(`${API_URL}${path}`, {
      ...options, signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(requestToken ? { Authorization: `Bearer ${requestToken}` } : {}), ...options.headers },
    });
    if (!response.ok) {
      const body = await response.json().catch(() => ({}));
      const detail = Array.isArray(body.detail)
        ? body.detail.map((item: { msg: string; loc: string[] }) => `${item.loc.slice(1).join('.')}: ${item.msg}`).join('\n')
        : body.detail;
      if (response.status === 401 && token === requestToken && !path.startsWith('/auth/login')) unauthorized?.();
      throw new ApiError(detail || `Service indisponible (${response.status}).`, response.status);
    }
    return response.status === 204 ? undefined as T : await response.json();
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError('Connexion au service impossible. Vérifiez le réseau et l’adresse de l’API.', 0, true);
  } finally { clearTimeout(timeout); }
}
export const send = <T>(path: string, method: string, body?: unknown) => api<T>(path, { method, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
