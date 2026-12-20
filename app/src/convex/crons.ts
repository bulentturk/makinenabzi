import { cronJobs } from "convex/server";
import { internal } from "./_generated/api";

const crons = cronJobs();

// Pull newly approved stories from makinenabzi.com so push notifications can be
// fanned out without waiting for a reader to open the app. Haberler günde bir
// yayımlandığı için saatte bir yeterli; besleme değişmediyse ağır tarama atlanır.
crons.interval(
  "makinenabzi news sync",
  { hours: 1 },
  internal.siteSync.syncFeed,
  { limit: 15 },
);

// Taze bir dağıtımda fuar takvimi ve kaynak dizini boştur; ilk turda doldurulur,
// sonraki turlarda hiçbir şeye dokunulmaz. Ayrıntı: src/convex/seed.ts
crons.interval(
  "makinenabzi content seed",
  { hours: 6 },
  internal.seed.ensureSeeded,
);

// Haftalık özet e-postası: pazartesi 06:00 UTC (09:00 İstanbul).
// Yalnızca takip listesi ve e-posta özeti tercihi açık üyelere gönderilir.
crons.weekly(
  "haftalik ozet e-postasi",
  { dayOfWeek: "monday", hourUTC: 6, minuteUTC: 0 },
  internal.digest.sendWeekly,
  {},
);

// Fuar hatırlatmaları: her gün 06:00 UTC (09:00 İstanbul). Takip listesindeki
// sektörlerin fuarları, üyenin seçtiği gün sayısı kadar önce bildirilir.
crons.daily(
  "fuar hatirlatmasi",
  { hourUTC: 6, minuteUTC: 0 },
  internal.fairs.sendReminders,
  {},
);

export default crons;
