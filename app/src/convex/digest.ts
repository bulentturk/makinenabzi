import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Doc, Id } from "./_generated/dataModel";
import {
  action,
  internalAction,
  internalQuery,
} from "./_generated/server";

/**
 * Haftalık özet e-postası.
 *
 * Üyenin takip listesindeki (boşsa tüm alanlar) son 7 günün haberleri tek bir
 * e-postada Resend üzerinden gönderilir. Gönderim yalnızca `emailWeekly`
 * tercihi açık olan üyelere yapılır. Zamanlanmış giriş `crons.ts` içindedir;
 * üye kendi özetini "bana gönder" ile hemen deneyebilir.
 */

const SITE = "https://makinenabzi.com";
const DAY_MS = 24 * 60 * 60 * 1000;
const MAX_ARTICLES = 12;
const MAX_RECIPIENTS = 200;

interface DigestArticle {
  slug: string;
  title: string;
  summary: string;
  category: string;
  source: string;
  publishedAt: number;
  readingMinutes: number;
}

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function trimSummary(value: string, limit = 180): string {
  const text = value.replace(/\s+/g, " ").trim();
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text;
}

function toDigestArticle(article: Doc<"articles">): DigestArticle {
  return {
    slug: article.slug,
    title: article.title,
    summary: article.summary,
    category: article.category,
    source: article.source,
    publishedAt: article.publishedAt,
    readingMinutes: article.readingMinutes,
  };
}

export async function sendEmail(to: string, subject: string, text: string, html: string) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.AUTH_EMAIL_FROM;
  if (!apiKey || !from) {
    throw new Error(
      "Haftalık özet için Resend ve doğrulanmış gönderen adresi ayarlanmalı.",
    );
  }
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      authorization: `Bearer ${apiKey}`,
      "content-type": "application/json",
    },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  });
  if (!response.ok) {
    let detail = "";
    try {
      const payload = (await response.json()) as { message?: string };
      detail = payload.message ? `: ${payload.message}` : "";
    } catch {
      // Yanıt gövdesi okunamazsa durum kodu yeterli.
    }
    throw new Error(
      `Özet e-postası gönderilemedi (HTTP ${response.status}${detail}).`,
    );
  }
}

function buildDigest(input: {
  name?: string | null;
  categories: string[];
  sources?: string[];
  articles: DigestArticle[];
  /** Üye olmadan abone olanlara özel abonelikten çıkma bağlantısı. */
  unsubscribeUrl?: string;
}) {
  const { name, categories, sources = [], articles, unsubscribeUrl } = input;
  const firstName = name?.trim().split(/\s+/)[0] || "Merhaba";
  const scopeParts = [...categories, ...sources];
  const scope =
    scopeParts.length === 0 ? "Tüm alanlar" : scopeParts.join(" · ");
  const count = articles.length;
  const subject =
    count === 1
      ? "Makine Nabzı haftalık özeti · 1 haber"
      : `Makine Nabzı haftalık özeti · ${count} haber`;

  const lines = articles.map((article) => {
    const url = `${SITE}/haberler/${article.slug}/`;
    return `• ${article.title}\n  ${article.category} · ${article.source}\n  ${trimSummary(article.summary)}\n  ${url}`;
  });

  const text = [
    `${firstName}, Makine Nabzı haftalık özeti`,
    `Takip listeniz: ${scope}`,
    "",
    ...lines,
    "",
    ...(unsubscribeUrl
      ? [
          "Bu e-postayı Makine Nabzı haber aboneliği için alıyorsunuz.",
          "Abonelikten çıkmak için:",
          unsubscribeUrl,
        ]
      : [
          "Takip listenizi düzenlemek veya e-postayı kapatmak için:",
          `${SITE}/hesabim/`,
        ]),
  ].join("\n");

  const itemsHtml = articles
    .map((article) => {
      const url = `${SITE}/haberler/${article.slug}/`;
      return [
        '<tr><td style="padding:0 0 18px">',
        `<div style="font-size:12px;font-weight:700;letter-spacing:.04em;color:#0b7285;text-transform:uppercase;margin-bottom:4px">${escapeHtml(article.category)}</div>`,
        `<a href="${url}" style="font-size:16px;font-weight:700;color:#0f172a;text-decoration:none;line-height:1.4">${escapeHtml(article.title)}</a>`,
        `<p style="margin:6px 0 0;font-size:14px;line-height:1.6;color:#475569">${escapeHtml(trimSummary(article.summary))}</p>`,
        `<div style="margin-top:6px;font-size:12px;color:#64748b">${escapeHtml(article.source)} · ${article.readingMinutes} dk okuma</div>`,
        "</td></tr>",
      ].join("");
    })
    .join("");

  const html = `<!doctype html>
<html lang="tr"><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Arial,Helvetica,sans-serif;color:#0f172a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:620px;margin:0 auto;background:#ffffff;border-radius:14px;padding:28px">
<tr><td>
<div style="font-size:12px;font-weight:800;letter-spacing:.08em;color:#0b7285;text-transform:uppercase">Makine Nabzı</div>
<h1 style="margin:10px 0 4px;font-size:22px;line-height:1.3">Haftalık özet</h1>
<p style="margin:0 0 22px;font-size:13px;color:#64748b">${escapeHtml(firstName)}, takip listeniz: ${escapeHtml(scope)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0">${itemsHtml}</table>
${unsubscribeUrl ? `<p style="margin:8px 0 0;font-size:12px;line-height:1.6;color:#64748b">Bu e-postayı Makine Nabzı haber aboneliği için alıyorsunuz. <a href="${escapeHtml(unsubscribeUrl)}" style="color:#0b7285">Abonelikten çıkın</a>.<br><a href="${SITE}/haberler/" style="color:#0b7285">Tüm haberler</a></p>` : `<p style="margin:8px 0 0;font-size:12px;line-height:1.6;color:#64748b">Takip listenizi düzenlemek veya e-postayı kapatmak için <a href="${SITE}/hesabim/" style="color:#0b7285">Hesabım</a> sayfanızı kullanın.<br><a href="${SITE}/haberler/" style="color:#0b7285">Tüm haberler</a></p>`}
</td></tr></table>
</body></html>`;

  return { subject, text, html };
}

/** Son 7 günün yayındaki haberleri (en yeni önce), takip listesine göre süzer. */
function filterForUser(
  articles: DigestArticle[],
  categories: string[],
  sources: string[] = [],
): DigestArticle[] {
  const picked = articles.filter(
    (article) =>
      (categories.length === 0 || categories.includes(article.category)) &&
      (sources.length === 0 || sources.includes(article.source)),
  );
  return picked.slice(0, MAX_ARTICLES);
}

export const recentArticles = internalQuery({
  args: { since: v.number() },
  handler: async (ctx, args): Promise<DigestArticle[]> => {
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .filter((q) => q.neq(q.field("isPublished"), false))
      .order("desc")
      .take(120);
    return rows
      .filter((article) => article.publishedAt >= args.since)
      .map(toDigestArticle);
  },
});

export const weeklyRecipients = internalQuery({
  args: {},
  handler: async (ctx) => {
    const prefsRows = await ctx.db
      .query("notificationPrefs")
      .take(MAX_RECIPIENTS);
    const recipients: {
      email: string;
      name: string | null;
      categories: string[];
      sources: string[];
    }[] = [];
    for (const prefs of prefsRows) {
      if (!prefs.emailWeekly) continue;
      const user = await ctx.db.get(prefs.userId);
      if (!user || user.isAnonymous || !user.email) continue;
      recipients.push({
        email: user.email,
        name: user.name ?? null,
        categories: prefs.categories,
        sources: prefs.sources ?? [],
      });
    }
    return recipients;
  },
});

export const userDigest = internalQuery({
  args: { userId: v.id("users"), since: v.number() },
  handler: async (ctx, args) => {
    const user = await ctx.db.get(args.userId as Id<"users">);
    if (!user) return null;
    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .unique();
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .filter((q) => q.neq(q.field("isPublished"), false))
      .order("desc")
      .take(120);
    const sources = prefs?.sources ?? [];
    const inFollowList = (article: DigestArticle) =>
      !prefs ||
      ((prefs.categories.length === 0 ||
        prefs.categories.includes(article.category)) &&
        (sources.length === 0 || sources.includes(article.source)));
    const all = rows.map(toDigestArticle).filter(inFollowList);
    let articles = all
      .filter((article) => article.publishedAt >= args.since)
      .slice(0, MAX_ARTICLES);
    // Test gönderimi: son 7 günde haber yoksa takip listesindeki son
    // haberler gönderilir; böylece "bana gönder" düğmesi boş dönmez.
    if (articles.length === 0) articles = all.slice(0, MAX_ARTICLES);
    return {
      email: user.email ?? null,
      name: user.name ?? null,
      categories: prefs?.categories ?? [],
      sources,
      articles,
    };
  },
});

/** Zamanlanmış haftalık gönderim (pazartesi sabahı). */
export const sendWeekly = internalAction({
  args: {},
  handler: async (
    ctx,
  ): Promise<{ sent: number; skipped: number; failed: number }> => {
    const since = Date.now() - 7 * DAY_MS;
    const articles: DigestArticle[] = await ctx.runQuery(
      internal.digest.recentArticles,
      { since },
    );
    if (articles.length === 0) return { sent: 0, skipped: 0, failed: 0 };

    const recipients: {
      email: string;
      name: string | null;
      categories: string[];
      sources: string[];
    }[] = await ctx.runQuery(internal.digest.weeklyRecipients, {});

    // Üye olmadan yalnız e-posta ile abone olanlar.
    const subscribers: {
      email: string;
      categories: string[];
      token: string;
    }[] = await ctx.runQuery(internal.newsletter.activeSubscribers, {});

    const memberEmails = new Set(
      recipients.map((item) => item.email.trim().toLowerCase()),
    );

    const targets = [
      ...recipients.map((item) => ({
        email: item.email,
        name: item.name,
        categories: item.categories,
        sources: item.sources,
        unsubscribeUrl: null as string | null,
      })),
      ...subscribers
        .filter((item) => !memberEmails.has(item.email.trim().toLowerCase()))
        .map((item) => ({
          email: item.email,
          name: null as string | null,
          categories: item.categories,
          sources: [] as string[],
          unsubscribeUrl: `${SITE}/haber-aboneligi/?iptal=${encodeURIComponent(item.token)}`,
        })),
    ];

    let sent = 0;
    let skipped = 0;
    let failed = 0;
    for (const recipient of targets) {
      const picked = filterForUser(
        articles,
        recipient.categories,
        recipient.sources,
      );
      if (picked.length === 0) {
        skipped += 1;
        continue;
      }
      const mail = buildDigest({
        name: recipient.name,
        categories: recipient.categories,
        sources: recipient.sources,
        articles: picked,
        ...(recipient.unsubscribeUrl
          ? { unsubscribeUrl: recipient.unsubscribeUrl }
          : {}),
      });
      try {
        await sendEmail(recipient.email, mail.subject, mail.text, mail.html);
        sent += 1;
      } catch (error) {
        failed += 1;
        console.error(
          `[digest] ${recipient.email}: ${
            error instanceof Error ? error.message : "bilinmeyen hata"
          }`,
        );
      }
    }
    return { sent, skipped, failed };
  },
});

/**
 * Üyenin kendi haftalık özetini hemen göndermesi (önizleme / test).
 * E-posta yalnızca giriş yapmış üyenin kendi adresine gider.
 */
export const sendMine = action({
  args: {},
  handler: async (ctx): Promise<{ sent: boolean; count: number }> => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Özet e-postası için giriş yapmalısınız.");
    }
    const payload: {
      email: string | null;
      name: string | null;
      categories: string[];
      sources: string[];
      articles: DigestArticle[];
    } | null = await ctx.runQuery(internal.digest.userDigest, {
      userId,
      since: Date.now() - 7 * DAY_MS,
    });
    if (!payload?.email) {
      throw new Error("Hesabınızda kayıtlı bir e-posta adresi yok.");
    }
    if (payload.articles.length === 0) {
      return { sent: false, count: 0 };
    }
    const mail = buildDigest({
      name: payload.name,
      categories: payload.categories,
      sources: payload.sources,
      articles: payload.articles,
    });
    await sendEmail(payload.email, mail.subject, mail.text, mail.html);
    return { sent: true, count: payload.articles.length };
  },
});
