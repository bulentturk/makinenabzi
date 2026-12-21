/**
 * Çevrimdışı okuma önbelleği.
 *
 * Haber akışı, haber detayı ve kaydedilenler cihazda (localStorage) saklanır.
 * Böylece internet yokken son kayıtlı içerik açılabilir. Önbellek küçük
 * tutulur: tek kayıt ve toplam boyut sınırı vardır, eski kayıtlar silinir.
 */
const PREFIX = "mn-cache:v1:";
const MAX_ENTRIES = 60;
const MAX_TOTAL_BYTES = 2_500_000;
const MAX_ENTRY_BYTES = 500_000;

type CacheEntry<T> = { savedAt: number; value: T };

function storage(): Storage | null {
  if (typeof window === "undefined") return null;
  try {
    const probe = `${PREFIX}probe`;
    window.localStorage.setItem(probe, "1");
    window.localStorage.removeItem(probe);
    return window.localStorage;
  } catch {
    return null;
  }
}

function byteLength(text: string): number {
  return text.length * 2;
}

function listEntries(store: Storage): { key: string; savedAt: number; size: number }[] {
  const entries: { key: string; savedAt: number; size: number }[] = [];
  for (let index = 0; index < store.length; index += 1) {
    const key = store.key(index);
    if (!key || !key.startsWith(PREFIX) || key === `${PREFIX}probe`) continue;
    const raw = store.getItem(key);
    if (!raw) continue;
    let savedAt = 0;
    try {
      const parsed = JSON.parse(raw) as CacheEntry<unknown>;
      savedAt = typeof parsed?.savedAt === "number" ? parsed.savedAt : 0;
    } catch {
      savedAt = 0;
    }
    entries.push({ key, savedAt, size: byteLength(raw) });
  }
  return entries.sort((a, b) => a.savedAt - b.savedAt);
}

function trimCache(store: Storage, maxEntries = MAX_ENTRIES): void {
  const entries = listEntries(store);
  let total = entries.reduce((sum, entry) => sum + entry.size, 0);
  while (entries.length > maxEntries || total > MAX_TOTAL_BYTES) {
    const oldest = entries.shift();
    if (!oldest) break;
    store.removeItem(oldest.key);
    total -= oldest.size;
  }
}

export function readCache<T>(key: string): { value: T; savedAt: number } | null {
  const store = storage();
  if (!store) return null;
  try {
    const raw = store.getItem(PREFIX + key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.savedAt !== "number" || !("value" in parsed)) {
      return null;
    }
    return { value: parsed.value, savedAt: parsed.savedAt };
  } catch {
    return null;
  }
}

export function writeCache<T>(key: string, value: T): void {
  const store = storage();
  if (!store) return;
  try {
    const payload = JSON.stringify({ savedAt: Date.now(), value } satisfies CacheEntry<T>);
    if (byteLength(payload) > MAX_ENTRY_BYTES) return;
    store.setItem(PREFIX + key, payload);
    trimCache(store);
  } catch {
    try {
      trimCache(store, 20);
      const payload = JSON.stringify({ savedAt: Date.now(), value } satisfies CacheEntry<T>);
      if (byteLength(payload) <= MAX_ENTRY_BYTES) {
        store.setItem(PREFIX + key, payload);
      }
    } catch {
      // Depolama kapalıysa sessizce geç; çevrimiçi akış çalışmaya devam eder.
    }
  }
}

/** Çevrimdışıyken akış önbelleğinden haber detayını bulur. */
export function findCachedArticle<T extends { _id: string }>(articleId: string): T | null {
  const store = storage();
  if (!store) return null;
  try {
    for (let index = 0; index < store.length; index += 1) {
      const key = store.key(index);
      if (!key || !key.startsWith(`${PREFIX}feed:`)) continue;
      const raw = store.getItem(key);
      if (!raw) continue;
      const parsed = JSON.parse(raw) as CacheEntry<T[]>;
      if (Array.isArray(parsed?.value)) {
        const found = parsed.value.find((item) => item._id === articleId);
        if (found) return found;
      }
    }
  } catch {
    return null;
  }
  return null;
}
