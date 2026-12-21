import { Capacitor, registerPlugin } from "@capacitor/core";

/**
 * Android'in sistem takvimine etkinlik ekleme ekranını açar. Ekran açılır,
 * kaydı kullanıcı kendi takvim uygulamasında onaylar. Web'de çağrılmaz.
 */
interface CalendarPlugin {
  addEvent(options: {
    title: string;
    location: string;
    description: string;
    start: number;
    end: number;
  }): Promise<void>;
}

interface CalendarFair {
  name: string;
  start: string;
  end?: string | null;
  city: string;
  country: string;
  focus: string;
  url: string;
}

const Calendar = registerPlugin<CalendarPlugin>("Calendar");

/** `YYYY-MM-DD` gününün yerel başlangıcı (ms). */
function localMidnight(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day).getTime();
}

/** Yerel gece yarısı + gün sayısı; bitiş günü dahil edilir. */
function localDayAfter(iso: string): number {
  const [year, month, day] = iso.split("-").map(Number);
  return new Date(year, month - 1, day + 1).getTime();
}

/**
 * Etkinliği Android takvimine ekleme ekranında açar. Yalnızca tarihi kesin
 * (bitişi belli) etkinliklerde ve Android'de çalışır. Diğer durumda `false`.
 */
export async function addToNativeCalendar(fair: CalendarFair): Promise<boolean> {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== "android") {
    return false;
  }
  if (!fair.end) return false;

  await Calendar.addEvent({
    title: fair.name,
    location: `${fair.city}, ${fair.country}`,
    description: `${fair.focus} — ${fair.url}`,
    start: localMidnight(fair.start),
    end: localDayAfter(fair.end),
  });
  return true;
}
