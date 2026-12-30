import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, ApiError } from '@/services/api';
import { useSession } from '@/contexts/SessionContext';

interface Cached<T> { data: T; savedAt: string }
export function useResource<T>(path: string | null, cache = false) {
  const { user } = useSession();
  // Les favoris et les brouillons sont propres au compte et au rôle.
  const cacheKey = `mundiabus.cache.v2:${user?.role}:${user?.id}:${user?.line_id}:${path}`;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offline, setOffline] = useState(false);
  const [savedAt, setSavedAt] = useState<string | null>(null);
  const version = useRef(0);
  const reload = useCallback(async () => {
    if (!path || !user) { setLoading(false); return; }
    const request = ++version.current;
    setLoading(true); setError(null); setOffline(false);
    try {
      const result = await api<T>(path);
      if (request !== version.current) return;
      setData(result);
      const timestamp = new Date().toISOString();
      setSavedAt(timestamp);
      if (cache) await AsyncStorage.setItem(cacheKey, JSON.stringify({ data: result, savedAt: timestamp })).catch(() => undefined);
    } catch (cause) {
      if (request !== version.current) return;
      const network = cause instanceof ApiError && cause.network;
      setOffline(network); setError(cause instanceof Error ? cause.message : 'Service indisponible.');
      if (cache && network) {
        const stored = await AsyncStorage.getItem(cacheKey).catch(() => null);
        if (stored && request === version.current) {
          try { const parsed: Cached<T> = JSON.parse(stored); setData(parsed.data); setSavedAt(parsed.savedAt); }
          catch { setData(null); }
        }
      } else setData(null);
    } finally { if (request === version.current) setLoading(false); }
  }, [path, cache, cacheKey, user]);
  useFocusEffect(useCallback(() => { setData(null); setSavedAt(null); void reload(); return () => { version.current++; }; }, [reload]));
  return { data, loading, error, offline, savedAt, reload };
}
