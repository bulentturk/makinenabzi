import { authTables } from "@convex-dev/auth/server";
import { defineSchema, defineTable } from "convex/server";
import { Infer, v } from "convex/values";

// default user roles. can add / remove based on the project as needed
export const ROLES = {
  ADMIN: "admin",
  USER: "user",
  MEMBER: "member",
} as const;

export const roleValidator = v.union(
  v.literal(ROLES.ADMIN),
  v.literal(ROLES.USER),
  v.literal(ROLES.MEMBER),
);
export type Role = Infer<typeof roleValidator>;

const schema = defineSchema(
  {
    // default auth tables using convex auth.
    ...authTables, // do not remove or modify

    // the users table is the default users table that is brought in by the authTables
    users: defineTable({
      name: v.optional(v.string()), // name of the user. do not remove
      image: v.optional(v.string()), // image of the user. do not remove
      email: v.optional(v.string()), // email of the user. do not remove
      emailVerificationTime: v.optional(v.number()), // email verification time. do not remove
      isAnonymous: v.optional(v.boolean()), // is the user anonymous. do not remove

      role: v.optional(roleValidator), // role of the user. do not remove
    }).index("email", ["email"]), // index for the email. do not remove or modify

    // ---- Makine Nabzı newsroom ----

    // Stories mirrored from makinenabzi.com (see `siteSync.ts`).
    articles: defineTable({
      slug: v.string(), // path segment of the story URL, used for de-duplication
      url: v.string(), // canonical URL on makinenabzi.com
      title: v.string(),
      summary: v.string(), // the article's own "dek" paragraph
      body: v.string(), // intro paragraphs separated by a blank line
      facts: v.array(v.string()), // "Öne çıkan bilgiler" bullets
      analysis: v.optional(v.string()), // "Makine Nabzı yorumu"
      category: v.string(), // newsroom tag, e.g. "İş Makinaları"
      source: v.string(), // original outlet credited by the newsroom
      sourceUrl: v.optional(v.string()),
      readingMinutes: v.number(),
      publishedAt: v.number(),
      // A withdrawn site article remains in storage for audit/bookmark integrity,
      // but is hidden from every public reader query.
      isPublished: v.optional(v.boolean()),
      breaking: v.boolean(),
      tags: v.array(v.string()),
    })
      .index("by_slug", ["slug"])
      .index("by_publishedAt", ["publishedAt"])
      .index("by_category_publishedAt", ["category", "publishedAt"])
      .index("by_breaking", ["breaking", "publishedAt"]),

    // Per-user notification delivery preferences.
    notificationPrefs: defineTable({
      userId: v.id("users"),
      pushEnabled: v.boolean(),
      breakingOnly: v.boolean(),
      digest: v.union(
        v.literal("instant"),
        v.literal("daily"),
        v.literal("weekly"),
        v.literal("off"),
      ),
      quietStart: v.number(), // hour of day, 0-23
      quietEnd: v.number(), // hour of day, 0-23
      categories: v.array(v.string()),
      // Haftalık özet e-postası aboneliği (varsayılan: kapalı).
      emailWeekly: v.optional(v.boolean()),
      // Takip edilen kaynak adları (bkz. `articles.source`). Boş: tüm kaynaklar.
      sources: v.optional(v.array(v.string())),
      // Fuar hatırlatmaları: takip edilen alanların fuarları başlamadan önce
      // e-posta ve uygulama içi bildirimle hatırlatılır.
      fairReminders: v.optional(v.boolean()),
      // Hatırlatmanın fuar başlangıcından kaç gün önce gideceği (1-30).
      fairLeadDays: v.optional(v.number()),
      // Kişisel RSS bağlantısının gizli kodu (bkz. rss.ts).
      rssToken: v.optional(v.string()),
    })
      .index("by_user", ["userId"])
      .index("by_rss_token", ["rssToken"]),

    // Gönderilmiş fuar hatırlatmaları: aynı üyeye aynı fuar iki kez gitmez.
    fairReminderLog: defineTable({
      userId: v.id("users"),
      fairKey: v.string(),
      createdAt: v.number(),
    }).index("by_user_fair", ["userId", "fairKey"]),

    // ---- Okur katkıları (haber / kaynak önerisi, bkz. contributions.ts) ----
    contributions: defineTable({
      userId: v.id("users"),
      kind: v.union(v.literal("haber"), v.literal("kaynak")),
      title: v.string(),
      url: v.string(),
      sector: v.optional(v.string()),
      note: v.optional(v.string()),
      status: v.union(
        v.literal("pending"),
        v.literal("approved"),
        v.literal("rejected"),
      ),
      rejectionReason: v.optional(v.string()),
      createdAt: v.number(),
      updatedAt: v.number(),
      approvedAt: v.optional(v.number()),
    })
      .index("by_user", ["userId"])
      .index("by_status_createdAt", ["status", "createdAt"]),

    // Üye olmadan e-posta haber aboneliği (bkz. newsletter.ts).
    subscribers: defineTable({
      email: v.string(), // küçük harfe çevrilmiş adres
      categories: v.array(v.string()), // boş dizi: tüm alanlar
      token: v.string(), // abonelikten çıkma bağlantısındaki kod
      active: v.boolean(),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_email", ["email"])
      .index("by_token", ["token"]),

    // Notifications actually delivered to a user (in-app inbox + browser push).
    notifications: defineTable({
      userId: v.id("users"),
      articleId: v.optional(v.id("articles")),
      title: v.string(),
      body: v.string(),
      category: v.string(),
      kind: v.union(
        v.literal("breaking"),
        v.literal("digest"),
        v.literal("system"),
        v.literal("fair"),
        v.literal("article"),
      ),
      readAt: v.optional(v.number()),
      createdAt: v.number(),
    }).index("by_user_createdAt", ["userId", "createdAt"]),

    // One row per external content source, so the app can show "son güncelleme".
    siteSync: defineTable({
      key: v.string(),
      lastRunAt: v.number(),
      lastStatus: v.union(v.literal("ok"), v.literal("error")),
      imported: v.number(),
      scanned: v.number(),
      message: v.optional(v.string()),
      // Besleme içeriğinin parmak izi: değişmediyse haberler tekrar taranmaz.
      feedHash: v.optional(v.string()),
    }).index("by_key", ["key"]),

    // Verified fair & event calendar, mirrored from the newsroom's events file.
    fairs: defineTable({
      key: v.string(),
      name: v.string(),
      start: v.string(), // ISO date, YYYY-MM-DD
      end: v.optional(v.string()), // omitted when the organiser has not confirmed an end day
      dateLabel: v.optional(v.string()), // e.g. "2028 — kesin tarih açıklanacak"
      city: v.string(),
      country: v.string(),
      sector: v.string(),
      focus: v.string(),
      url: v.string(),
      importance: v.union(v.literal("high"), v.literal("medium")),
    })
      .index("by_key", ["key"])
      .index("by_start", ["start"])
      .index("by_sector", ["sector"]),

    // Outlets the newsroom tracks: active RSS feeds, watchlist, research pool.
    sources: defineTable({
      key: v.string(),
      name: v.string(),
      url: v.optional(v.string()),
      feedUrl: v.optional(v.string()),
      kind: v.union(
        v.literal("industry_media"),
        v.literal("technical_media"),
        v.literal("press_release_wire"),
        v.literal("event_source"),
        v.literal("association"),
        v.literal("institution"),
      ),
      status: v.union(
        v.literal("active-rss"),
        v.literal("watchlist"),
        v.literal("watchlist-priority"),
        v.literal("needs-verification"),
        v.literal("event-watch"),
        v.literal("reference"),
      ),
      group: v.string(),
      sector: v.optional(v.string()),
      focus: v.array(v.string()),
      priority: v.number(),
      origin: v.union(v.literal("agent"), v.literal("kaynaklar")),
    })
      .index("by_key", ["key"])
      .index("by_group", ["group"])
      .index("by_status", ["status"]),

    // Saved stories.
    bookmarks: defineTable({
      userId: v.id("users"),
      articleId: v.id("articles"),
      createdAt: v.number(),
      // Okurun kendi klasörü (ör. "Takip ettiğim makineler") ve notu.
      folder: v.optional(v.string()),
      note: v.optional(v.string()),
    })
      .index("by_user", ["userId"])
      .index("by_user_article", ["userId", "articleId"]),

    // ---- Firma rehberi (OEM / bayi / servis / tedarikçi) ----
    companies: defineTable({
      key: v.string(),
      name: v.string(),
      sector: v.string(),
      kind: v.union(
        v.literal("oem"),
        v.literal("dealer"),
        v.literal("service"),
        v.literal("supplier"),
      ),
      city: v.optional(v.string()),
      country: v.optional(v.string()),
      description: v.optional(v.string()),
      website: v.optional(v.string()),
      phone: v.optional(v.string()),
      logoUrl: v.optional(v.string()),
      verified: v.boolean(),
      status: v.union(
        v.literal("pending"),
        v.literal("approved"),
        v.literal("rejected"),
      ),
      createdBy: v.optional(v.id("users")),
      createdAt: v.number(),
    })
      .index("by_key", ["key"])
      .index("by_sector", ["sector"])
      .index("by_status", ["status"]),

    // ---- İlanlar (satılık / kiralık / yedek parça / hizmet) ----
    // Sahiplik: `ownerId`. İstemciden gelen sahip bilgisi asla kabul edilmez;
    // sunucu tarafında oturumdan yazılır (bkz. lib/authz.ts).
    listings: defineTable({
      slug: v.string(), // URL parçası: /ilanlar/[sektor]/[slug]/
      title: v.string(),
      description: v.string(),
      sector: v.string(), // "İş Makinaları" | "Madencilik" | ...
      category: v.union(
        v.literal("satilik"),
        v.literal("kiralik"),
        v.literal("yedek-parca"),
        v.literal("hizmet"),
      ),
      // Makine künyesi
      brand: v.optional(v.string()),
      model: v.optional(v.string()),
      year: v.optional(v.number()),
      hours: v.optional(v.number()),
      condition: v.optional(
        v.union(
          v.literal("sifir"),
          v.literal("ikinci-el"),
          v.literal("yenilenmis"),
        ),
      ),
      powerKw: v.optional(v.number()),
      weightKg: v.optional(v.number()),
      // Konum ve fiyat
      city: v.optional(v.string()),
      country: v.optional(v.string()),
      price: v.optional(v.number()),
      currency: v.optional(v.string()),
      priceHidden: v.optional(v.boolean()),
      // Sahiplik
      ownerId: v.id("users"),
      companyId: v.optional(v.id("companies")),
      contactName: v.string(),
      contactPhone: v.string(),
      contactEmail: v.optional(v.string()),
      // Yayın durumu
      status: v.union(
        v.literal("pending"),
        v.literal("approved"),
        v.literal("rejected"),
        v.literal("sold"),
        v.literal("expired"),
      ),
      rejectionReason: v.optional(v.string()),
      images: v.array(v.id("_storage")),
      coverImage: v.optional(v.id("_storage")),
      views: v.number(),
      expiresAt: v.number(),
      bumpedAt: v.optional(v.number()),
      featuredUntil: v.optional(v.number()),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_slug", ["slug"])
      .index("by_status_createdAt", ["status", "createdAt"])
      .index("by_owner", ["ownerId"])
      .index("by_sector_status", ["sector", "status"]),

    // ---- Üyelik profili (bireysel satıcı / firma) ----
    profiles: defineTable({
      userId: v.id("users"),
      type: v.union(
        v.literal("bireysel"),
        v.literal("bayi"),
        v.literal("servis"),
        v.literal("oem"),
        v.literal("kurumsal"),
      ),
      displayName: v.string(),
      companyId: v.optional(v.id("companies")),
      city: v.optional(v.string()),
      phone: v.optional(v.string()),
      about: v.optional(v.string()),
      logoStorageId: v.optional(v.id("_storage")),
      verification: v.union(
        v.literal("yok"),
        v.literal("bekliyor"),
        v.literal("dogrulandi"),
      ),
      // Aktif ilan hakkı; boşsa `type`'a göre varsayılan uygulanır.
      listingQuota: v.optional(v.number()),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_user", ["userId"])
      .index("by_company", ["companyId"]),

    // ---- İlan şikayeti ----
    listingReports: defineTable({
      listingId: v.id("listings"),
      reporterId: v.id("users"),
      reason: v.string(),
      note: v.optional(v.string()),
      status: v.union(
        v.literal("acik"),
        v.literal("incelendi"),
        v.literal("reddedildi"),
      ),
      createdAt: v.number(),
    })
      .index("by_listing", ["listingId"])
      .index("by_status_createdAt", ["status", "createdAt"]),

    // ---- İlan favorileri ----
    listingFavorites: defineTable({
      listingId: v.id("listings"),
      userId: v.id("users"),
      createdAt: v.number(),
    })
      .index("by_user", ["userId"])
      .index("by_listing", ["listingId"])
      .index("by_user_listing", ["userId", "listingId"]),

    // ---- Moderasyon günlüğü (kim ne zaman onayladı) ----
    moderationLog: defineTable({
      kind: v.literal("listing"),
      targetId: v.id("listings"),
      action: v.union(
        v.literal("approve"),
        v.literal("reject"),
        v.literal("close"),
      ),
      reason: v.optional(v.string()),
      adminId: v.id("users"),
      createdAt: v.number(),
    }).index("by_target", ["targetId"]),

    // ---- Dergi sayıları (offline okuma paketi) ----
    magazines: defineTable({
      issueNo: v.number(),
      title: v.string(),
      coverUrl: v.optional(v.string()),
      pdfUrl: v.optional(v.string()),
      articleIds: v.array(v.id("articles")),
      isPublished: v.boolean(),
      publishedAt: v.number(),
    })
      .index("by_issueNo", ["issueNo"])
      .index("by_publishedAt", ["publishedAt"]),

    // ---- Native push tokenları (FCM → Convex) ----
    pushTokens: defineTable({
      userId: v.id("users"),
      token: v.string(),
      platform: v.union(v.literal("android"), v.literal("web")),
      createdAt: v.number(),
      updatedAt: v.number(),
    })
      .index("by_user", ["userId"])
      .index("by_token", ["token"]),
  },
  {
    schemaValidation: false,
  },
);

export default schema;
