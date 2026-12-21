import { readCache, writeCache } from "@/lib/offline-cache";
import { useQuery } from "convex/react";
import { useEffect, useState } from "react";
import { useOnlineStatus } from "./use-online-status";

/**
 * Convex `useQuery` sarmalayıcısı: canlı veri geldikçe cihazda saklar,
 * çevrimdışıyken son kayıtlı veriyi gösterir.
 *
 * `fallback`: önbellekte bu anahtar yoksa çevrimdışıyken kullanılacak
 * isteğe bağlı yedek veri (ör. akış önbelleğinden bulunan haber detayı).
 */
export function useOfflineQuery<T>(
  query: Parameters<typeof useQuery>[0],
  args: Parameters<typeof useQuery>[1],
  cacheKey: string | null,
  fallback?: () => T | undefined,
): T | undefined {
  const online = useOnlineStatus();
  const live = useQuery(query, args) as T | undefined;
  const [cached, setCached] = useState<T | undefined>(() =>
    cacheKey ? readCache<T>(cacheKey)?.value : undefined,
  );

  useEffect(() => {
    if (!cacheKey) {
      setCached(undefined);
      return;
    }
    setCached(readCache<T>(cacheKey)?.value);
  }, [cacheKey]);

  useEffect(() => {
    if (live === undefined || !cacheKey) return;
    writeCache(cacheKey, live);
    setCached(live);
  }, [live, cacheKey]);

  if (live !== undefined) return live;
  if (online) return undefined;
  if (cached !== undefined) return cached;
  return fallback ? fallback() : undefined;
}
