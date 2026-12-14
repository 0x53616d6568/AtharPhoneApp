/**
 * Local storage — AsyncStorage wrapper for preferences and the offline cache.
 * Every read is defensive: a corrupted entry is dropped instead of crashing.
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const PREFIX = 'athar:';

export const storage = {
  async get<T>(key: string): Promise<T | null> {
    try {
      const raw = await AsyncStorage.getItem(`${PREFIX}${key}`);
      if (!raw) return null;
      return JSON.parse(raw) as T;
    } catch {
      return null;
    }
  },

  async set<T>(key: string, value: T): Promise<void> {
    try {
      await AsyncStorage.setItem(`${PREFIX}${key}`, JSON.stringify(value));
    } catch {
      // Storage full or unavailable: caching is best-effort, never fatal.
    }
  },

  async remove(key: string): Promise<void> {
    try {
      await AsyncStorage.removeItem(`${PREFIX}${key}`);
    } catch {
      // ignore
    }
  },

  async clear(): Promise<void> {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const own = keys.filter((k) => k.startsWith(PREFIX));
      if (own.length > 0) await AsyncStorage.multiRemove(own);
    } catch {
      // ignore
    }
  },
};

export type CachedEntry<T> = { value: T; savedAt: number };

export const cache = {
  async read<T>(key: string): Promise<CachedEntry<T> | null> {
    return storage.get<CachedEntry<T>>(`cache:${key}`);
  },
  async write<T>(key: string, value: T): Promise<void> {
    await storage.set<CachedEntry<T>>(`cache:${key}`, { value, savedAt: Date.now() });
  },
};
