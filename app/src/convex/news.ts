import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import type { Id } from "./_generated/dataModel";
import { internalMutation, mutation, query } from "./_generated/server";
import { ROLES } from "./schema";

const digestValidator = v.union(
  v.literal("instant"),
  v.literal("daily"),
  v.literal("weekly"),
  v.literal("off"),
);

/**
 * Fallback preferences for a reader who has never opened settings.
 * An empty `categories` array means "every category the newsroom publishes".
 */
export const DEFAULT_PREFS = {
  pushEnabled: true,
  breakingOnly: false,
  digest: "instant" as const,
  quietStart: 23,
  quietEnd: 7,
  categories: [] as string[],
  emailWeekly: false,
  sources: [] as string[],
};

/** Stories from makinenabzi.com, newest first. */
export const feed = query({
  args: {
    category: v.optional(v.string()),
    search: v.optional(v.string()),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 40, 1), 100);
    const category = args.category;

    const rows =
      category && category !== "tumu"
        ? await ctx.db
            .query("articles")
            .withIndex("by_category_publishedAt", (q) =>
              q.eq("category", category),
            )
            .filter((q) => q.neq(q.field("isPublished"), false))
            .order("desc")
            .take(limit)
        : await ctx.db
            .query("articles")
            .withIndex("by_publishedAt")
            .filter((q) => q.neq(q.field("isPublished"), false))
            .order("desc")
            .take(limit);

    const term = args.search?.trim().toLocaleLowerCase("tr");
    if (!term) return rows;

    return rows.filter((article) =>
      `${article.title} ${article.summary} ${article.facts.join(" ")} ${article.tags.join(" ")}`
        .toLocaleLowerCase("tr")
        .includes(term),
    );
  },
});

/** Category labels currently in the feed, with counts, for the filter chips. */
export const categoryStats = query({
  args: {},
  handler: async (ctx) => {
    const articles = await ctx.db.query("articles").collect();
    const counts = new Map<string, number>();
    for (const article of articles) {
      if (article.isPublished === false) continue;
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return {
      total: articles.filter((article) => article.isPublished !== false).length,
      categories: [...counts.entries()]
        .map(([label, count]) => ({ label, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, "tr")),
    };
  },
});

export const getById = query({
  args: { articleId: v.id("articles") },
  handler: async (ctx, args) => {
    const article = await ctx.db.get(args.articleId);
    return article?.isPublished === false ? null : article;
  },
});

/** Looks up a published story by its site slug, for the bookmark button. */
export const bySlug = query({
  args: { slug: v.string() },
  handler: async (ctx, args) => {
    const article = await ctx.db
      .query("articles")
      .withIndex("by_slug", (q) => q.eq("slug", args.slug))
      .unique();
    return article && article.isPublished !== false ? article : null;
  },
});

/** The story currently flagged as "son dakika", if any. */
export const latestBreaking = query({
  args: {},
  handler: async (ctx) =>
    await ctx.db
      .query("articles")
      .withIndex("by_breaking", (q) => q.eq("breaking", true))
      .filter((q) => q.neq(q.field("isPublished"), false))
      .order("desc")
      .first(),
});

/** When makinenabzi.com was last mirrored, for the settings screen. */
export const latestSync = query({
  args: {},
  handler: async (ctx) =>
    await ctx.db
      .query("siteSync")
      .withIndex("by_key", (q) => q.eq("key", "makinenabzi.com"))
      .unique(),
});

// ---------------------------------------------------------------------------
// Saved stories
// ---------------------------------------------------------------------------

export const myBookmarkIds = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const rows = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
    const articles = await Promise.all(rows.map((row) => ctx.db.get(row.articleId)));
    return articles
      .filter(
        (article): article is NonNullable<typeof article> =>
          article !== null && article.isPublished !== false,
      )
      .map((article) => article._id);
  },
});

export const myBookmarks = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const rows = await ctx.db
      .query("bookmarks")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .order("desc")
      .take(100);

    const items = await Promise.all(
      rows.map(async (row) => {
        const article = await ctx.db.get(row.articleId);
        if (article === null || article.isPublished === false) return null;
        return {
          ...article,
          folder: row.folder ?? null,
          note: row.note ?? null,
        };
      }),
    );
    return items.filter(
      (item): item is NonNullable<typeof item> => item !== null,
    );
  },
});

export const toggleBookmark = mutation({
  args: { articleId: v.id("articles") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Haber kaydetmek için giriş yapmalısınız.");

    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_article", (q) =>
        q.eq("userId", userId).eq("articleId", args.articleId),
      )
      .unique();

    if (existing) {
      await ctx.db.delete(existing._id);
      return { saved: false };
    }

    const article = await ctx.db.get(args.articleId);
    if (!article || article.isPublished === false) {
      throw new Error("Bu haber artık yayında değil.");
    }

    await ctx.db.insert("bookmarks", {
      userId,
      articleId: args.articleId,
      createdAt: Date.now(),
    });
    return { saved: true };
  },
});

/** Kaydedilen haberin klasörünü ve notunu günceller. */
export const updateBookmark = mutation({
  args: {
    articleId: v.id("articles"),
    folder: v.optional(v.string()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Kaydı düzenlemek için giriş yapmalısınız.");
    }
    const existing = await ctx.db
      .query("bookmarks")
      .withIndex("by_user_article", (q) =>
        q.eq("userId", userId).eq("articleId", args.articleId),
      )
      .unique();
    if (!existing) throw new Error("Bu haber kaydedilmiş değil.");

    const folder = args.folder?.trim().slice(0, 40) || undefined;
    const note = args.note?.trim().slice(0, 500) || undefined;
    await ctx.db.patch(existing._id, { folder, note });
    return { folder: folder ?? null, note: note ?? null };
  },
});

// ---------------------------------------------------------------------------
// Notification preferences
// ---------------------------------------------------------------------------

export const myPrefs = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return DEFAULT_PREFS;

    const prefs = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (!prefs) return DEFAULT_PREFS;

    return {
      pushEnabled: prefs.pushEnabled,
      breakingOnly: prefs.breakingOnly,
      digest: prefs.digest,
      quietStart: prefs.quietStart,
      quietEnd: prefs.quietEnd,
      categories: prefs.categories,
      emailWeekly: prefs.emailWeekly ?? false,
      sources: prefs.sources ?? [],
      fairReminders: prefs.fairReminders ?? false,
      fairLeadDays: prefs.fairLeadDays ?? 7,
    };
  },
});

export const savePrefs = mutation({
  args: {
    pushEnabled: v.boolean(),
    breakingOnly: v.boolean(),
    digest: digestValidator,
    quietStart: v.number(),
    quietEnd: v.number(),
    categories: v.array(v.string()),
    emailWeekly: v.optional(v.boolean()),
    sources: v.optional(v.array(v.string())),
    fairReminders: v.optional(v.boolean()),
    fairLeadDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId)
      throw new Error("Bildirim tercihleri için giriş yapmalısınız.");

    const { emailWeekly, sources, fairReminders, fairLeadDays, ...rest } = args;
    const existing = await ctx.db
      .query("notificationPrefs")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .unique();

    if (existing) {
      // Eski istemciler `emailWeekly` ve `sources` göndermez; mevcut seçimi koru.
      await ctx.db.patch(existing._id, {
        ...rest,
        ...(emailWeekly === undefined ? {} : { emailWeekly }),
        ...(sources === undefined ? {} : { sources }),
        ...(fairReminders === undefined ? {} : { fairReminders }),
        ...(fairLeadDays === undefined
          ? {}
          : {
              fairLeadDays: Math.min(Math.max(Math.round(fairLeadDays), 1), 30),
            }),
      });
      return existing._id;
    }

    return await ctx.db.insert("notificationPrefs", {
      userId,
      ...rest,
      emailWeekly: emailWeekly ?? false,
      sources: sources ?? [],
      fairReminders: fairReminders ?? false,
      fairLeadDays:
        fairLeadDays === undefined
          ? 7
          : Math.min(Math.max(Math.round(fairLeadDays), 1), 30),
    });
  },
});

// ---------------------------------------------------------------------------
// Notification inbox
// ---------------------------------------------------------------------------

export const myNotifications = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_createdAt", (q) => q.eq("userId", userId))
      .order("desc")
      .take(Math.min(Math.max(args.limit ?? 50, 1), 100));
    const articles = await Promise.all(
      rows.map((row) => row.articleId ? ctx.db.get(row.articleId) : null),
    );
    return rows.filter(
      (row, index) =>
        !row.articleId ||
        (articles[index] !== null && articles[index]?.isPublished !== false),
    );
  },
});

export const markNotificationRead = mutation({
  args: { notificationId: v.id("notifications") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const notification = await ctx.db.get(args.notificationId);
    if (!notification || notification.userId !== userId) return null;
    if (!notification.readAt) {
      await ctx.db.patch(args.notificationId, { readAt: Date.now() });
    }
    return args.notificationId;
  },
});

export const markAllNotificationsRead = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return 0;

    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_createdAt", (q) => q.eq("userId", userId))
      .order("desc")
      .take(100);

    let updated = 0;
    for (const notification of rows) {
      if (notification.readAt) continue;
      await ctx.db.patch(notification._id, { readAt: Date.now() });
      updated += 1;
    }
    return updated;
  },
});

export const clearNotifications = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return 0;

    const rows = await ctx.db
      .query("notifications")
      .withIndex("by_user_createdAt", (q) => q.eq("userId", userId))
      .collect();

    for (const row of rows) {
      await ctx.db.delete(row._id);
    }
    return rows.length;
  },
});

/**
 * Pushes a story out as a "son dakika" notification to every subscriber whose
 * preferences allow it. This is the delivery half of the pipeline: the sync
 * brings content in, `pushStory` fans it out.
 */
/** Türkiye saati (UTC+3) ile sessiz saat kontrolü. */
function inQuietHours(prefs: { quietStart: number; quietEnd: number }): boolean {
  const hour = (new Date().getUTCHours() + 3) % 24;
  if (prefs.quietStart === prefs.quietEnd) return false;
  if (prefs.quietStart > prefs.quietEnd) {
    return hour >= prefs.quietStart || hour < prefs.quietEnd;
  }
  return hour >= prefs.quietStart && hour < prefs.quietEnd;
}

/**
 * Siteye yeni eklenen haberi takip listesine uyan üyelere bildirir.
 *
 * `siteSyncStore.commitArticles` yeni haberi kaydettiğinde zamanlanır.
 * Kural: bildirim açık, sıklık `instant`, `breakingOnly` kapalı ve haber
 * üyenin alan/kaynak takibine uyuyor. Sessiz saatlerde telefon push'u
 * gönderilmez; bildirim kutusuna yine yazılır.
 */
export const notifyFollowers = internalMutation({
  args: { articleId: v.id("articles") },
  handler: async (ctx, args) => {
    const article = await ctx.db.get(args.articleId);
    if (!article || article.isPublished === false) return { delivered: 0 };

    const prefsRows = await ctx.db.query("notificationPrefs").take(500);
    const pushTargets: Id<"users">[] = [];
    for (const prefs of prefsRows) {
      if (
        !prefs.pushEnabled ||
        prefs.digest !== "instant" ||
        prefs.breakingOnly
      ) {
        continue;
      }
      const wantsCategory =
        prefs.categories.length === 0 ||
        prefs.categories.includes(article.category);
      const wantsSource =
        !prefs.sources ||
        prefs.sources.length === 0 ||
        prefs.sources.includes(article.source);
      if (!wantsCategory || !wantsSource) continue;

      const recent = await ctx.db
        .query("notifications")
        .withIndex("by_user_createdAt", (q) => q.eq("userId", prefs.userId))
        .order("desc")
        .take(30);
      if (recent.some((row) => row.articleId === article._id)) continue;

      await ctx.db.insert("notifications", {
        userId: prefs.userId,
        articleId: article._id,
        title: article.title,
        body: article.summary.slice(0, 150),
        category: article.category,
        kind: "article",
        createdAt: Date.now(),
      });
      if (!inQuietHours(prefs)) pushTargets.push(prefs.userId);
    }

    if (pushTargets.length > 0) {
      await ctx.scheduler.runAfter(0, internal.push.sendToUsers, {
        userIds: pushTargets,
        title: article.title,
        body: article.summary.slice(0, 150),
        data: {
          kind: "article",
          articleId: article._id,
          tab: "bildirimler",
        },
      });
    }
    return { delivered: pushTargets.length };
  },
});

export const pushStory = mutation({
  args: { articleId: v.optional(v.id("articles")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) {
      throw new Error("Son dakika bildirimi yalnızca editör tarafından gönderilebilir.");
    }
    const user = await ctx.db.get(userId);
    if (user?.role !== ROLES.ADMIN) {
      throw new Error("Son dakika bildirimi yalnızca editör tarafından gönderilebilir.");
    }

    const recent = await ctx.db
      .query("articles")
      .withIndex("by_publishedAt")
      .filter((q) => q.neq(q.field("isPublished"), false))
      .order("desc")
      .take(20);

    const article = args.articleId
      ? await ctx.db.get(args.articleId)
      : (recent.find((row) => !row.breaking) ?? recent[0] ?? null);

    if (!article || article.isPublished === false) {
      if (args.articleId) throw new Error("Bu haber artık yayında değil.");
      return { delivered: 0, articleId: null };
    }

    if (!article.breaking) {
      await ctx.db.patch(article._id, { breaking: true });
    }

    const prefsRows = await ctx.db.query("notificationPrefs").take(500);

    const recipients = new Set([userId]);
    for (const prefs of prefsRows) {
      if (!prefs.pushEnabled || prefs.digest === "off") continue;
      const wantsCategory =
        prefs.breakingOnly ||
        prefs.categories.length === 0 ||
        prefs.categories.includes(article.category);
      const wantsSource =
        !prefs.sources ||
        prefs.sources.length === 0 ||
        prefs.sources.includes(article.source);
      if (wantsCategory && wantsSource) recipients.add(prefs.userId);
    }

    let delivered = 0;
    for (const recipient of recipients) {
      const existing = await ctx.db
        .query("notifications")
        .withIndex("by_user_createdAt", (q) => q.eq("userId", recipient))
        .order("desc")
        .take(50);

      if (existing.some((row) => row.articleId === article._id)) continue;

      await ctx.db.insert("notifications", {
        userId: recipient,
        articleId: article._id,
        title: article.title,
        body: article.summary.slice(0, 150),
        category: article.category,
        kind: "breaking",
        createdAt: Date.now(),
      });
      delivered += 1;
    }

    // Bildirim kutusuna yazılan son dakika haberi, telefonu kayıtlı üyelerin
    // cihazlarına da FCM ile düşer (bkz. push.ts, `FCM_SERVICE_ACCOUNT`).
    if (delivered > 0) {
      await ctx.scheduler.runAfter(0, internal.push.sendToUsers, {
        userIds: [...recipients] as Id<"users">[],
        title: article.title,
        body: article.summary.slice(0, 150),
        data: {
          kind: "breaking",
          articleId: article._id,
          tab: "bildirimler",
        },
      });
    }

    return { delivered, articleId: article._id };
  },
});
