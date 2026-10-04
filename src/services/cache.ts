// In-memory cache layer untuk OperoPOS
interface CacheEntry<T> {
  data: T
  timestamp: number
}

const cacheStore = new Map<string, CacheEntry<unknown>>()
const DEFAULT_TTL_MS = 5 * 60 * 1000 // 5 menit time-to-live

export const memoryCache = {
  get<T>(key: string): T | null {
    const entry = cacheStore.get(key)
    if (!entry) return null
    if (Date.now() - entry.timestamp > DEFAULT_TTL_MS) {
      cacheStore.delete(key)
      return null
    }
    return entry.data as T
  },

  set<T>(key: string, data: T): void {
    cacheStore.set(key, { data, timestamp: Date.now() })
  },

  invalidate(key: string): void {
    cacheStore.delete(key)
  },

  invalidatePrefix(prefix: string): void {
    for (const key of cacheStore.keys()) {
      if (key.startsWith(prefix)) {
        cacheStore.delete(key)
      }
    }
  },

  clear(): void {
    cacheStore.clear()
  },
}
