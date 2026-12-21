import { isNative } from "@/lib/capacitor";
import { useCallback, useEffect, useRef, useState } from "react";

export type PushPermission = "unsupported" | "default" | "granted" | "denied";

export interface PushPayload {
  title: string;
  body: string;
  tag?: string;
}

interface LocalNotificationPlugin {
  checkPermissions(): Promise<{ display: string }>;
  requestPermissions(): Promise<{ display: string }>;
  schedule(options: {
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      extra?: Record<string, string>;
    }>;
  }): Promise<unknown>;
}

/**
 * Android/iOS kabuğunda yerel bildirim eklentisini yükler.
 *
 * Eklenti nesnesi "then" özelliği taşıyan bir Capacitor proxy'sidir; async
 * fonksiyondan doğrudan döndürülürse JavaScript onu thenable sanıp `.then()`
 * çağırır. Bu yüzden sarmalayıcı bir kutu içinde döndürülür.
 */
async function loadLocalNotifications(): Promise<{
  plugin: LocalNotificationPlugin;
} | null> {
  if (!isNative()) return null;
  try {
    const mod = await import("@capacitor/local-notifications");
    return { plugin: mod.LocalNotifications as unknown as LocalNotificationPlugin };
  } catch {
    return null;
  }
}

function readPermission(): PushPermission {
  if (isNative()) {
    // Native kabukta gerçek izin durumu asenkron okunur (aşağıdaki effect).
    return "default";
  }
  if (typeof window === "undefined" || !("Notification" in window)) {
    return "unsupported";
  }
  return Notification.permission as PushPermission;
}

function mapNativeDisplay(display: string): PushPermission {
  if (display === "granted") return "granted";
  if (display === "denied") return "denied";
  return "default";
}

/**
 * Bildirim hattı.
 *
 * - Native (Android/iOS kabuk): cihazın kendi bildirim sistemine düşer
 *   (@capacitor/local-notifications). Yeni bildirim geldiğinde tabletin
 *   bildirim gölgesinde görünür.
 * - Web/PWA: tarayıcının Notification API'si kullanılır.
 */
export function useWebPush() {
  const [permission, setPermission] = useState<PushPermission>(readPermission);
  const [error, setError] = useState<string | null>(null);
  const nativeRef = useRef<LocalNotificationPlugin | null>(null);
  const nextId = useRef(1000);

  useEffect(() => {
    if (!isNative()) return;
    let cancelled = false;
    void (async () => {
      const loaded = await loadLocalNotifications();
      if (cancelled) return;
      const plugin = loaded?.plugin ?? null;
      nativeRef.current = plugin;
      if (!plugin) {
        setPermission("unsupported");
        return;
      }
      try {
        const status = await plugin.checkPermissions();
        console.log("[push] native izin durumu:", status.display);
        if (!cancelled) setPermission(mapNativeDisplay(status.display));
      } catch (err) {
        console.error("[push] izin durumu okunamadı", err);
        if (!cancelled) setPermission("default");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const request = useCallback(async (): Promise<PushPermission> => {
    if (isNative()) {
      const plugin =
        nativeRef.current ?? (await loadLocalNotifications())?.plugin ?? null;
      nativeRef.current = plugin;
      if (!plugin) {
        setPermission("unsupported");
        setError("Bu cihazda bildirimler kullanılamıyor.");
        return "unsupported";
      }
      try {
        const status = await plugin.requestPermissions();
        const mapped = mapNativeDisplay(status.display);
        console.log("[push] native izin sonucu:", status.display);
        setPermission(mapped);
        setError(
          mapped === "denied"
            ? "Cihaz ayarlarından Makine Nabzı bildirimlerine izin verin."
            : null,
        );
        return mapped;
      } catch (err) {
        console.error("[push] native izin isteği başarısız", err);
        setError(
          "Bildirim izni istenemedi. Cihaz ayarlarından izin verebilirsiniz.",
        );
        return "default";
      }
    }

    if (typeof window === "undefined" || !("Notification" in window)) {
      setPermission("unsupported");
      setError("Bu tarayıcı sistem bildirimlerini desteklemiyor.");
      return "unsupported";
    }

    try {
      const result = (await Notification.requestPermission()) as PushPermission;
      setPermission(result);
      if (result === "granted") {
        setError(null);
      } else if (result === "denied") {
        setError(
          "Tarayıcı izni verilmedi. Adres çubuğundaki kilit simgesinden bildirimleri açabilirsiniz.",
        );
      }
      return result;
    } catch {
      setError(
        "İzin isteği engellendi. Önizleme çerçevesi içinde bildirimler kapalı olabilir.",
      );
      return readPermission();
    }
  }, []);

  const show = useCallback((payload: PushPayload): boolean => {
    if (isNative()) {
      const plugin = nativeRef.current;
      if (!plugin) return false;
      nextId.current += 1;
      void plugin
        .schedule({
          notifications: [
            {
              id: nextId.current,
              title: payload.title,
              body: payload.body,
              extra: { tag: payload.tag ?? "" },
            },
          ],
        })
        .catch(() => {});
      return true;
    }

    if (readPermission() !== "granted") return false;
    try {
      new Notification(payload.title, {
        body: payload.body,
        tag: payload.tag,
        icon: "/brand-mark.svg",
        badge: "/brand-mark.svg",
      });
      return true;
    } catch {
      return false;
    }
  }, []);

  return { permission, error, request, show };
}

/**
 * Fires a system notification for rows that arrived after the first render,
 * so opening the app never replays the whole inbox.
 */
export function useNotifyOnNew<T extends { _id: string }>(
  items: T[] | undefined,
  show: (payload: PushPayload) => boolean,
  enabled: boolean,
  toPayload: (item: T) => PushPayload,
) {
  const seen = useRef<Set<string> | null>(null);

  useEffect(() => {
    if (!items) return;

    if (seen.current === null) {
      seen.current = new Set(items.map((item) => item._id));
      return;
    }

    for (const item of items) {
      if (seen.current.has(item._id)) continue;
      seen.current.add(item._id);
      if (enabled) show(toPayload(item));
    }
  }, [items, enabled, show, toPayload]);
}
