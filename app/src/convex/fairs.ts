import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
  action,
  internalAction,
  internalMutation,
  internalQuery,
  query,
} from "./_generated/server";
import { escapeHtml, sendEmail } from "./digest";
import { FAIRS } from "./seedData";

/**
 * Fair & event calendar.
 *
 * Dates are stored as `YYYY-MM-DD` strings so "is this over yet?" is a plain
 * lexicographic comparison against today's UTC date — no timezone drift when
 * the same rows are read from İstanbul or from a server in another region.
 *
 * The newsroom's policy is carried over: an unconfirmed date is never guessed.
 * Those rows keep their `dateLabel` ("2028 — kesin tarih açıklanacak") and are
 * still listed, sorted by their rough start date.
 */

type Fair = Doc<"fairs">;

/** Last day of the event, falling back to the start when the end is unknown. */
function lastDay(fair: Fair): string {
  return fair.end ?? fair.start;
}

// ---------------------------------------------------------------------------
// Fuar hatırlatmaları
// ---------------------------------------------------------------------------

const DAY_MS = 24 * 60 * 60 * 1000;
const DEFAULT_LEAD_DAYS = 7;
const MAX_LEAD_DAYS = 30;
const SITE = "https://makinenabzi.com";

/** Bugünün UTC tarihi (YYYY-MM-DD); fuar tarihleriyle aynı biçim. */
function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

/** Fuar başlangıcına kalan gün sayısı (negatif: geçmiş). */
function daysUntil(start: string): number {
  return Math.round(
    (Date.parse(`${start}T00:00:00Z`) - Date.parse(`${todayUtc()}T00:00:00Z`)) /
      DAY_MS,
  );
}

/** Küçük harf + Türkçe karaktersiz karşılaştırma anahtarı. */
function normalize(value: string): string {
  return value
    .toLocaleLowerCase("tr")
    .replace(/ı/g, "i")
    .replace(/ş/g, "s")
    .replace(/ğ/g, "g")
    .replace(/ç/g, "c")
    .replace(/ö/g, "o")
    .replace(/ü/g, "u")
    .replace(/&/g, " ve ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Takip edilen haber alanı (`articles.category`) → fuar takvimi sektörleri.
 * Anahtarlar `normalize()` çıktısıdır; listede olmayan alanlar için birebir
 * ad eşleşmesi kullanılır.
 */
const SECTOR_ALIASES: Record<string, string[]> = {
  "is makinalari": [
    "is makinalari",
    "is makinalari ve madencilik",
    "off-highway teknolojileri",
  ],
  madencilik: ["madencilik", "is makinalari ve madencilik"],
  "tarim makinalari": ["tarim makinalari", "tarim teknolojileri"],
};

/** Üyenin takip ettiği alanlar bu fuarın sektörünü kapsıyor mu? */
function fairMatchesCategories(
  fairSector: string,
  categories: string[],
): boolean {
  if (categories.length === 0) return true;
  const target = normalize(fairSector);
  return categories.some((category) => {
    const key = normalize(category);
    if (key === target) return true;
    return SECTOR_ALIASES[key]?.includes(target) ?? false;
  });
}

const dayFormat = new Intl.DateTimeFormat("tr-TR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

function formatDay(iso: string): string {
  return dayFormat.format(new Date(`${iso}T00:00:00Z`));
}

interface ReminderFair {
  key: string;
  name: string;
  start: string;
  end: string | null;
  dateLabel: string | null;
  city: string;
  country: string;
  sector: string;
  focus: string;
  url: string;
}

function toReminderFair(fair: Fair): ReminderFair {
  return {
    key: fair.key,
    name: fair.name,
    start: fair.start,
    end: fair.end ?? null,
    dateLabel: fair.dateLabel ?? null,
    city: fair.city,
    country: fair.country,
    sector: fair.sector,
    focus: fair.focus,
    url: fair.url,
  };
}

/** "28 Eylül 2026 – 3 Ekim 2026" gibi okunur tarih; kesin tarih yoksa etiket. */
function fairDateText(fair: ReminderFair): string {
  if (fair.dateLabel) return fair.dateLabel;
  if (fair.end && fair.end !== fair.start) {
    return `${formatDay(fair.start)} – ${formatDay(fair.end)}`;
  }
  return formatDay(fair.start);
}

function buildFairMail(input: {
  name?: string | null;
  fair: ReminderFair;
  daysUntil: number;
  sample?: boolean;
}) {
  const { name, fair, daysUntil, sample = false } = input;
  const firstName = name?.trim().split(/\s+/)[0] || "Merhaba";
  const when = fairDateText(fair);
  const subject = `Fuar hatırlatması: ${fair.name} (${fair.city})`;
  const daysText =
    daysUntil <= 0 ? "Bugün başlıyor." : `Başlamasına ${daysUntil} gün kaldı.`;
  const text = [
    `${firstName}, takip listenizdeki bir fuar yaklaşıyor:`,
    "",
    fair.name,
    when,
    `${fair.city}, ${fair.country}`,
    `Alan: ${fair.sector}`,
    fair.focus,
    daysText,
    "",
    `Resmi etkinlik sayfası: ${fair.url}`,
    `Fuar takvimi: ${SITE}/fuar-takvimi/`,
    "",
    ...(sample
      ? ["Bu e-posta, fuar hatırlatması özelliğini denemek için gönderilmiş bir örnektir."]
      : ["Fuar hatırlatmalarını yönetmek için:", `${SITE}/hesabim/?sekme=takip`]),
  ].join("\n");
  const html = `<!doctype html>
<html lang="tr"><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;padding:28px">
<tr><td>
<div style="font-size:12px;font-weight:800;letter-spacing:.08em;color:#0b7285;text-transform:uppercase">Makine Nabzı</div>
<h1 style="margin:10px 0 4px;font-size:22px;line-height:1.3">Fuar hatırlatması</h1>
<p style="margin:0 0 20px;font-size:13px;color:#64748b">${escapeHtml(firstName)}, takip listenizdeki bir fuar yaklaşıyor.</p>
<h2 style="margin:0 0 6px;font-size:18px;line-height:1.35">${escapeHtml(fair.name)}</h2>
<p style="margin:0 0 4px;font-size:14px;font-weight:700;color:#0b7285">${escapeHtml(when)}</p>
<p style="margin:0 0 12px;font-size:14px;color:#475569">${escapeHtml(fair.city)}, ${escapeHtml(fair.country)} · ${escapeHtml(fair.sector)}</p>
<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#334155">${escapeHtml(fair.focus)}</p>
<p style="margin:0 0 18px;font-size:14px;font-weight:700;color:#0f172a">${escapeHtml(daysText)}</p>
<p style="margin:0 0 18px"><a href="${escapeHtml(fair.url)}" style="display:inline-block;padding:10px 16px;border-radius:10px;background:#0b7285;color:#ffffff;font-size:14px;font-weight:700;text-decoration:none">Resmi etkinlik sayfası</a></p>
<p style="margin:8px 0 0;font-size:12px;line-height:1.6;color:#64748b">${sample ? "Bu e-posta, fuar hatırlatması özelliğini denemek için gönderilmiş bir örnektir." : `<a href="${SITE}/hesabim/?sekme=takip" style="color:#0b7285">Fuar hatırlatmalarını yönetin</a>.`}<br><a href="${SITE}/fuar-takvimi/" style="color:#0b7285">Fuar takvimi</a></p>
</td></tr></table>
</body></html>`;
  return { subject, text, html };
}

function facetCounts(
  items: Fair[],
  pick: (fair: Fair) => string,
): Array<{ label: string; count: number }> {
  const counts = new Map<string, number>();
  for (const item of items) {
    const label = pick(item);
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return [...counts.entries()]
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "tr"));
}

export const list = query({
  args: {
    sector: v.optional(v.string()),
    country: v.optional(v.string()),
    year: v.optional(v.number()),
    includePast: v.optional(v.boolean()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const rows = await ctx.db.query("fairs").collect();
    const today = new Date().toISOString().slice(0, 10);

    const upcomingAll = rows
      .filter((fair) => lastDay(fair) >= today)
      .sort((a, b) => a.start.localeCompare(b.start));
    const pastAll = rows
      .filter((fair) => lastDay(fair) < today)
      .sort((a, b) => b.start.localeCompare(a.start));

    const matches = (fair: Fair) =>
      (!args.sector || fair.sector === args.sector) &&
      (!args.country || fair.country === args.country) &&
      (args.year === undefined ||
        new Date(fair.start).getUTCFullYear() === args.year);

    const upcoming = upcomingAll.filter(matches);
    const limited =
      args.limit && args.limit > 0 ? upcoming.slice(0, args.limit) : upcoming;

    const yearCounts = new Map<number, number>();
    for (const fair of upcomingAll) {
      const year = new Date(fair.start).getUTCFullYear();
      yearCounts.set(year, (yearCounts.get(year) ?? 0) + 1);
    }

    return {
      upcoming: limited,
      past: args.includePast ? pastAll.filter(matches) : [],
      // Facets come from the unfiltered upcoming set, so a chip never leads to
      // an empty list.
      sectors: facetCounts(upcomingAll, (fair) => fair.sector),
      countries: facetCounts(upcomingAll, (fair) => fair.country),
      years: [...yearCounts.entries()]
        .map(([year, count]) => ({ year, count }))
        .sort((a, b) => a.year - b.year),
      totals: {
        all: rows.length,
        upcoming: upcomingAll.length,
        past: pastAll.length,
        /** Events still showing "tarih açıklanacak" instead of a confirmed range. */
        pending: upcomingAll.filter((fair) => !fair.end).length,
        cities: new Set(upcomingAll.map((fair) => fair.city)).size,
      },
    };
  },
});

/** Üyenin takip listesine göre yaklaşan fuarlar (panelde gösterilir). */
export const upcomingForMe = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 5, 1), 20);
    const today = todayUtc();
    const upcoming = (await ctx.db.query("fairs").collect())
      .filter((fair) => lastDay(fair) >= today)
      .sort((a, b) => a.start.localeCompare(b.start));
    const userId = await getAuthUserId(ctx);
    const prefs = userId
      ? await ctx.db
          .query("notificationPrefs")
          .withIndex("by_user", (q) => q.eq("userId", userId))
          .unique()
      : null;
    const categories = prefs?.categories ?? [];
    const matched = upcoming.filter((fair) =>
      fairMatchesCategories(fair.sector, categories),
    );
    return {
      filtered: categories.length > 0,
      totalMatched: matched.length,
      upcoming: matched.slice(0, limit).map((fair) => ({
        ...toReminderFair(fair),
        daysUntil: daysUntil(fair.start),
      })),
    };
  },
});

type DueReminder = {
  userId: Id<"users">;
  email: string;
  name: string | null;
  fair: ReminderFair;
  daysUntil: number;
};

/** Bugün gönderilmesi gereken fuar hatırlatmaları (üye × fuar). */
export const pendingReminders = internalQuery({
  args: {},
  handler: async (ctx): Promise<DueReminder[]> => {
    const prefsRows = await ctx.db.query("notificationPrefs").take(500);
    const today = todayUtc();
    const upcoming = (await ctx.db.query("fairs").collect())
      .filter((fair) => fair.start >= today)
      .sort((a, b) => a.start.localeCompare(b.start));
    const due: DueReminder[] = [];
    for (const prefs of prefsRows) {
      if (!prefs.fairReminders) continue;
      const lead = Math.min(
        Math.max(prefs.fairLeadDays ?? DEFAULT_LEAD_DAYS, 1),
        MAX_LEAD_DAYS,
      );
      const user = await ctx.db.get(prefs.userId);
      if (!user || user.isAnonymous || !user.email) continue;
      for (const fair of upcoming) {
        const wait = daysUntil(fair.start);
        if (wait < 0 || wait > lead) continue;
        if (!fairMatchesCategories(fair.sector, prefs.categories)) continue;
        const already = await ctx.db
          .query("fairReminderLog")
          .withIndex("by_user_fair", (q) =>
            q.eq("userId", prefs.userId).eq("fairKey", fair.key),
          )
          .first();
        if (already) continue;
        due.push({
          userId: prefs.userId,
          email: user.email,
          name: user.name ?? null,
          fair: toReminderFair(fair),
          daysUntil: wait,
        });
        if (due.length >= 200) return due;
      }
    }
    return due;
  },
});

/** Bildirimi yazar ve aynı fuarın aynı üyeye ikinci kez gitmesini engeller. */
export const deliverReminder = internalMutation({
  args: {
    userId: v.id("users"),
    fairKey: v.string(),
    title: v.string(),
    body: v.string(),
    category: v.string(),
  },
  handler: async (ctx, args) => {
    const already = await ctx.db
      .query("fairReminderLog")
      .withIndex("by_user_fair", (q) =>
        q.eq("userId", args.userId).eq("fairKey", args.fairKey),
      )
      .first();
    if (already) return { delivered: false };
    const now = Date.now();
    await ctx.db.insert("fairReminderLog", {
      userId: args.userId,
      fairKey: args.fairKey,
      createdAt: now,
    });
    await ctx.db.insert("notifications", {
      userId: args.userId,
      title: args.title,
      body: args.body,
      category: args.category,
      kind: "fair",
      createdAt: now,
    });
    // Telefonu kayıtlı üyeye FCM bildirimi de gönder.
    await ctx.scheduler.runAfter(0, internal.push.sendToUsers, {
      userIds: [args.userId],
      title: args.title,
      body: args.body,
      data: { kind: "fair", tab: "bildirimler" },
    });
    return { delivered: true };
  },
});

/** Zamanlanmış günlük gönderim: takip edilen sektörlerin yaklaşan fuarları. */
export const sendReminders = internalAction({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ due: number; sent: number; failed: number }> => {
    const due: DueReminder[] = await ctx.runQuery(
      internal.fairs.pendingReminders,
      {},
    );
    let sent = 0;
    let failed = 0;
    for (const item of due) {
      const fair = item.fair;
      const when = fairDateText(fair);
      const focus =
        fair.focus.length > 140
          ? `${fair.focus.slice(0, 139).trimEnd()}…`
          : fair.focus;
      const title = `Fuar hatırlatması: ${fair.name}`;
      const body = `${fair.name}, ${when} tarihlerinde ${fair.city}, ${fair.country} şehrinde. ${
        item.daysUntil <= 0
          ? "Bugün başlıyor."
          : `Başlamasına ${item.daysUntil} gün kaldı.`
      } ${focus}`;
      const result: { delivered: boolean } = await ctx.runMutation(
        internal.fairs.deliverReminder,
        {
          userId: item.userId,
          fairKey: fair.key,
          title,
          body,
          category: fair.sector,
        },
      );
      if (!result.delivered) continue;
      const mail = buildFairMail({
        name: item.name,
        fair,
        daysUntil: item.daysUntil,
      });
      try {
        await sendEmail(item.email, mail.subject, mail.text, mail.html);
        sent += 1;
      } catch (error) {
        failed += 1;
        console.error(
          `[fuar] ${item.email}: ${
            error instanceof Error ? error.message : "bilinmeyen hata"
          }`,
        );
      }
    }
    return { due: due.length, sent, failed };
  },
});

/** Test gönderimi için üyenin en yakın uygun fuarı (yoksa tüm takvimden). */
export const testReminder = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId);
    if (!user) return null;
    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
    const today = todayUtc();
    const upcoming = (await ctx.db.query("fairs").collect())
      .filter((fair) => fair.start >= today)
      .sort((a, b) => a.start.localeCompare(b.start));
    const matched = upcoming.filter((fair) =>
      fairMatchesCategories(fair.sector, prefs?.categories ?? []),
    );
    const sample = matched.length === 0;
    const fair = matched[0] ?? upcoming[0] ?? null;
    return {
      email: user.email ?? null,
      name: user.name ?? null,
      sample,
      fair: fair ? toReminderFair(fair) : null,
      daysUntil: fair ? daysUntil(fair.start) : 0,
    };
  },
});

/** Üyenin kendisine örnek fuar hatırlatması e-postası gönderir. */
export const sendFairTest = action({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ sent: boolean; fairName: string; sample: boolean }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Fuar hatırlatması için giriş yapmalısınız.");
    }
    const payload: {
      email: string | null;
      name: string | null;
      sample: boolean;
      fair: ReminderFair | null;
      daysUntil: number;
    } | null = await ctx.runQuery(internal.fairs.testReminder, { userId });
    if (!payload?.email) {
      throw new Error("Hesabınızda kayıtlı bir e-posta adresi yok.");
    }
    if (!payload.fair) {
      throw new Error("Takvimde yaklaşan fuar yok.");
    }
    const mail = buildFairMail({
      name: payload.name,
      fair: payload.fair,
      daysUntil: payload.daysUntil,
      sample: payload.sample,
    });
    await sendEmail(payload.email, mail.subject, mail.text, mail.html);
    return { sent: true, fairName: payload.fair.name, sample: payload.sample };
  },
});

/**
 * Replaces the calendar with the newsroom's current events file. Idempotent, so
 * it can be re-run after every editorial update.
 */
export const reseed = internalMutation({
  args: {},
  handler: async (ctx) => {
    const existing = await ctx.db.query("fairs").collect();
    for (const row of existing) {
      await ctx.db.delete(row._id);
    }

    for (const fair of FAIRS) {
      await ctx.db.insert("fairs", {
        key: `${fair.start}:${fair.name}`,
        name: fair.name,
        start: fair.start,
        end: fair.end ?? undefined,
        dateLabel: fair.dateLabel,
        city: fair.city,
        country: fair.country,
        sector: fair.sector,
        focus: fair.focus,
        url: fair.url,
        importance: fair.importance,
      });
    }

    return { imported: FAIRS.length, replaced: existing.length };
  },
});
