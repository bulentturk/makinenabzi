import { api } from "@/convex/_generated/api";
import { isNativeAndroid } from "@/lib/capacitor";
import { useMutation } from "convex/react";
import { useEffect, useState } from "react";

export type NativePushStatus =
  | "unsupported"
  | "idle"
  | "granted"
  | "denied"
  | "error";

/**
 * Android (Capacitor) FCM kaydı.
 *
 * İzin ister, cihaz tokenını `push.saveToken` ile hesaba yazar ve bildirime
 * dokunulduğunda hedefi (`data.articleId` / `data.tab`) açar. `tick` değişince
 * kayıt yeniden denenir (kullanıcı Ayarlar'dan izni tekrar isterse).
 * Tarayıcıda hiçbir şey yapmaz.
 */
export function useNativePush(
  enabled: boolean,
  tick: number,
  onOpen: (data: Record<string, string>) => void,
): { status: NativePushStatus; token: string | null } {
  const saveToken = useMutation(api.push.saveToken);
  const [status, setStatus] = useState<NativePushStatus>(
    isNativeAndroid() ? "idle" : "unsupported",
  );
  const [token, setToken] = useState<string | null>(null);

  useEffect(() => {
    if (!isNativeAndroid()) return;
    if (!enabled) {
      setStatus("idle");
      return;
    }
    let disposed = false;
    const cleanups: Array<() => void> = [];

    void (async () => {
      try {
        const { PushNotifications } = await import(
          "@capacitor/push-notifications"
        );
        const perm = await PushNotifications.requestPermissions();
        if (disposed) return;
        if (perm.receive !== "granted") {
          setStatus("denied");
          return;
        }

        const registration = await PushNotifications.addListener(
          "registration",
          (registration) => {
            if (disposed) return;
            setStatus("granted");
            setToken(registration.value);
            void saveToken({
              token: registration.value,
              platform: "android",
            }).catch(() => {
              if (!disposed) setStatus("error");
            });
          },
        );
        cleanups.push(() => void registration.remove());

        const registrationError = await PushNotifications.addListener(
          "registrationError",
          () => {
            if (!disposed) setStatus("error");
          },
        );
        cleanups.push(() => void registrationError.remove());

        const action = await PushNotifications.addListener(
          "pushNotificationActionPerformed",
          (event) => {
            const data = (event.notification.data ?? {}) as Record<
              string,
              string
            >;
            onOpen(data);
          },
        );
        cleanups.push(() => void action.remove());

        await PushNotifications.register();
      } catch {
        if (!disposed) setStatus("error");
      }
    })();

    return () => {
      disposed = true;
      cleanups.forEach((cleanup) => cleanup());
    };
  }, [enabled, tick, saveToken, onOpen]);

  return { status, token };
}
