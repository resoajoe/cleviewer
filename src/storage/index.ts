import type { Storage } from "../sdk";

const PREFIX = "cleviewer:v1:";
const MAX_BYTES = 32 * 1024;

/**
 * Small namespaced localStorage wrapper. Corrupt or incompatible values fall
 * back safely. Never stores secrets.
 */
export function createStorage(namespace: string): Storage {
  const base = `${PREFIX}${namespace}:`;
  return {
    get<T>(key: string, fallback: T): T {
      try {
        const raw = localStorage.getItem(base + key);
        if (raw === null) return fallback;
        return JSON.parse(raw) as T;
      } catch {
        return fallback;
      }
    },
    set<T>(key: string, value: T): void {
      try {
        const encoded = JSON.stringify(value);
        if (encoded.length > MAX_BYTES) return;
        localStorage.setItem(base + key, encoded);
      } catch {
        // Quota or serialization failure: settings are non-critical.
      }
    },
    remove(key: string): void {
      try {
        localStorage.removeItem(base + key);
      } catch {
        // ignore
      }
    },
  };
}

/** In-memory Storage for tests and non-browser hosts. */
export function createMemoryStorage(seed: Record<string, unknown> = {}): Storage {
  const data = new Map<string, unknown>(Object.entries(seed));
  return {
    get<T>(key: string, fallback: T): T {
      return (data.has(key) ? (data.get(key) as T) : fallback);
    },
    set<T>(key: string, value: T): void {
      data.set(key, value);
    },
    remove(key: string): void {
      data.delete(key);
    },
  };
}
