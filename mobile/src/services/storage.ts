import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { User } from '@/types/domain';

const key = 'mundiabus.session';
export const sessionStorage = {
  get: () => Platform.OS === 'web' ? Promise.resolve(null) : SecureStore.getItemAsync(key),
  set: (value: string) => Platform.OS === 'web' ? Promise.resolve() : SecureStore.setItemAsync(key, value),
  getSnapshot: async (): Promise<{ user: User; expires_at: string } | null> => {
    if (Platform.OS === 'web') return null;
    const stored = await SecureStore.getItemAsync(`${key}.profile`);
    if (!stored) return null;
    try { return JSON.parse(stored); } catch { return null; }
  },
  setSnapshot: (user: User, expires_at: string) => Platform.OS === 'web' ? Promise.resolve() : SecureStore.setItemAsync(`${key}.profile`, JSON.stringify({ user, expires_at })),
  clear: async () => {
    if (Platform.OS !== 'web') await Promise.all([SecureStore.deleteItemAsync(key), SecureStore.deleteItemAsync(`${key}.profile`)]);
  },
};
