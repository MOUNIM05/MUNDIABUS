import { createContext, PropsWithChildren, useContext, useEffect, useState } from 'react';
import { api, ApiError, configureSession, send } from '@/services/api';
import { sessionStorage } from '@/services/storage';
import { User } from '@/types/domain';

interface Session { user: User | null; ready: boolean; error: string | null; login: (email: string, password: string) => Promise<User>; logout: () => Promise<void> }
const Context = createContext<Session | null>(null);

export function SessionProvider({ children }: PropsWithChildren) {
  const [user, setUser] = useState<User | null>(null);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  function expire() {
    configureSession(null); setUser(null);
    void sessionStorage.clear().catch(() => setError('Impossible d’effacer la session du téléphone.'));
  }
  useEffect(() => {
    let active = true;
    async function restore() {
      try {
        const saved = await sessionStorage.get();
        configureSession(saved, expire);
        if (saved) {
          const result = await api<User>('/users/me');
          if (active) setUser(result);
        }
      } catch (cause) {
        if (active && cause instanceof ApiError && cause.network) {
          const snapshot = await sessionStorage.getSnapshot().catch(() => null);
          if (active && snapshot?.user.role === 'STUDENT' && new Date(snapshot.expires_at).getTime() > Date.now()) setUser(snapshot.user);
        }
        if (active) setError(cause instanceof Error ? cause.message : 'Session indisponible.');
      }
      finally { if (active) setReady(true); }
    }
    void restore();
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!user || user.role !== 'STUDENT') return;
    let active = true;
    const refresh = async () => {
      try {
        const current = await api<User>('/users/me');
        if (active && current.id === user.id && JSON.stringify(current) !== JSON.stringify(user)) {
          setUser(current);
          const saved = await sessionStorage.getSnapshot().catch(() => null);
          if (saved && active) await sessionStorage.setSnapshot(current, saved.expires_at);
        }
      } catch { /* session invalidation is handled by the API */ }
    };
    const timer = setInterval(() => void refresh(), 5000);
    return () => { active = false; clearInterval(timer); };
  }, [user]);
  async function login(email: string, password: string) {
    const result = await send<{ access_token: string; user: User; expires_at: string }>('/auth/login', 'POST', { email, password });
    try { await sessionStorage.set(result.access_token); await sessionStorage.setSnapshot(result.user, result.expires_at); }
    catch { await sessionStorage.clear().catch(() => undefined); throw new Error('Le stockage sécurisé est indisponible. Connexion annulée.'); }
    configureSession(result.access_token, expire); setUser(result.user); setError(null);
    return result.user;
  }
  async function logout() {
    let failure: unknown;
    try { await send('/auth/logout', 'POST'); } catch (cause) { failure = cause; }
    await sessionStorage.clear(); configureSession(null); setUser(null);
    if (failure) setError('Session locale fermée. Le serveur n’a pas confirmé la révocation ; le jeton expirera automatiquement.');
  }
  return <Context.Provider value={{ user, ready, error, login, logout }}>{children}</Context.Provider>;
}
export function useSession() {
  const value = useContext(Context);
  if (!value) throw new Error('SessionProvider requis.');
  return value;
}
