import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internalQuery, mutation, query } from "./_generated/server";
import { DEFAULT_PREFS } from "./news";

/**
 * Kişisel RSS bağlantısı.
 *
 * Üyenin takip listesine (alan + kaynak) göre süzülen haberleri veren gizli
 * bir adres üretir. Adres `http.ts` içindeki `/rss/<kod>.xml` yolundan sunulur.
 * Kod tahmin edilemez; üye "Yenile" dediğinde eski kod geçersiz olur.
 */

const MAX_ITEMS = 40;
// Üretilen kod: 32 küçük harfli onaltılık karakter (crypto.randomUUID, tiresiz).
const TOKEN_PATTERN = /^[a-f0-9]{32}$/;

function newToken(): string {
  return crypto.randomUUID().replace(/-/g, "");
}

function feedUrl(token: string): string {
  const base = process.env.CONVEX_SITE_URL?.replace(/\/$/, "");
  return base ? `${base}/rss/${token}.xml` : "";
}

export const myRss = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return { token: null, url: null };
    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    const token = prefs?.rssToken ?? null;
    return { token, url: token ? feedUrl(token) : null };
  },
});

export const ensureRssToken = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Kişisel RSS bağlantısı için giriş yapmalısınız.");
    }
    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    if (prefs?.rssToken) {
      return { token: prefs.rssToken, url: feedUrl(prefs.rssToken) };
    }
    const token = newToken();
    if (prefs) {
      await ctx.db.patch(prefs._id, { rssToken: token });
    } else {
      await ctx.db.insert("notificationPrefs", {
        userId,
        ...DEFAULT_PREFS,
        rssToken: token,
      });
    }
    return { token, url: feedUrl(token) };
  },
});

export const rotateRssToken = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Kişisel RSS bağlantısı için giriş yapmalısınız.");
    }
    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();
    const token = newToken();
    if (prefs) {
      await ctx.db.patch(prefs._id, { rssToken: token });
    } else {
      await ctx.db.insert("notificationPrefs", {
        userId,
        ...DEFAULT_PREFS,
        rssToken: token,
      });
    }
    return { token, url: feedUrl(token) };
  },
});

/** HTTP uç noktası için: koda göre süzülmüş haber listesi. */
export const personalFeed = internalQuery({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    if (!TOKEN_PATTERN.test(args.token)) return null;
    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_rss_token", (q) => q.eq("rssToken", args.token))
      .unique();
    if (!prefs) return null;
    // Kod yalnızca takip süzgecini seçer. Akışa asla hesap bilgisi, e-posta,
    // kod veya yayından kaldırılmış haber girmez; yalnız herkese açık alanlar
    // döner (aşağıdaki açık eşleme).
    const rows = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .filter((q) => q.neq(q.field("isPublished"), false))
      .order("desc")
      .take(120);
    const categories = prefs.categories ?? [];
    const sources = prefs.sources ?? [];
    const matched = rows
      .filter(
        (article) =>
          article.isPublished !== false &&
          (categories.length === 0 || categories.includes(article.category)) &&
          (sources.length === 0 || sources.includes(article.source)),
      )
      .slice(0, MAX_ITEMS);
    return {
      articles: matched.map((article) => ({
        slug: article.slug,
        title: article.title,
        summary: article.summary,
        category: article.category,
        source: article.source,
        readingMinutes: article.readingMinutes,
        publishedAt: article.publishedAt,
      })),
    };
  },
});
