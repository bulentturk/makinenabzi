import { v } from "convex/values";
import { internal } from "./_generated/api";
import { mutation, query } from "./_generated/server";
import { currentUser, requireAdmin, requireUser } from "./lib/authz";
import { ROLES } from "./schema";

/**
 * Okur katkıları: üyelerin haber veya kaynak önerisi.
 *
 * Akış: üye formu doldurur → katkı `pending` olarak kaydedilir → editör
 * `/hesabim/` içindeki Onay kuyruğunda inceler → onaylanan katkı `approved`
 * olur ve site derlemesinde `scripts/sync-contributions.mjs` ile
 * `/katkilar/` sayfasına taşınır. Üyeye sonuç bildirim kutusuna yazılır.
 */

const MAX_PENDING = 5;

function normalizeUrl(value: string): string | null {
  const trimmed = value.trim();
  if (!/^https?:\/\//i.test(trimmed)) return null;
  try {
    const url = new URL(trimmed);
    if (url.protocol !== "http:" && url.protocol !== "https:") return null;
    return url.toString();
  } catch {
    return null;
  }
}

function firstNameOf(name: string | null | undefined): string {
  const first = name?.trim().split(/\s+/)[0];
  return first || "Okur";
}

export const submit = mutation({
  args: {
    kind: v.union(v.literal("haber"), v.literal("kaynak")),
    title: v.string(),
    url: v.string(),
    sector: v.optional(v.string()),
    note: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const user = await requireUser(ctx);
    if (user.isAnonymous) {
      throw new Error("Katkı göndermek için hesabınıza giriş yapın.");
    }
    if (user.role !== ROLES.ADMIN && !user.emailVerificationTime) {
      throw new Error(
        "Katkı göndermek için e-posta adresinizi doğrulamanız gerekir.",
      );
    }

    const title = args.title.trim();
    if (title.length < 5 || title.length > 140) {
      throw new Error("Başlık 5 ile 140 karakter arasında olmalı.");
    }
    const url = normalizeUrl(args.url);
    if (!url) {
      throw new Error("Geçerli bir bağlantı girin (http:// veya https://).");
    }
    const sector = args.sector?.trim().slice(0, 80) || undefined;
    const note = args.note?.trim().slice(0, 600) || undefined;

    const mine = await ctx.db
      .query("contributions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    const pendingCount = mine.filter((row) => row.status === "pending").length;
    if (pendingCount >= MAX_PENDING) {
      throw new Error(
        "Aynı anda en fazla 5 katkı onay bekleyebilir. Önce mevcut katkılarınızın sonucunu bekleyin.",
      );
    }

    const now = Date.now();
    return await ctx.db.insert("contributions", {
      userId: user._id,
      kind: args.kind,
      title,
      url,
      ...(sector ? { sector } : {}),
      ...(note ? { note } : {}),
      status: "pending",
      createdAt: now,
      updatedAt: now,
    });
  },
});

/** Üyenin kendi katkıları ve durumları (yeniden eskiye). */
export const myContributions = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (!user) return [];
    const rows = await ctx.db
      .query("contributions")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();
    return rows
      .sort((a, b) => b.createdAt - a.createdAt)
      .map((row) => ({
        _id: row._id,
        kind: row.kind,
        title: row.title,
        url: row.url,
        sector: row.sector,
        note: row.note,
        status: row.status,
        rejectionReason: row.rejectionReason,
        createdAt: row.createdAt,
        approvedAt: row.approvedAt,
      }));
  },
});

/** Editörün onay kuyruğu: bekleyen katkılar (eskiden yeniye). */
export const pendingQueue = query({
  args: {},
  handler: async (ctx) => {
    const user = await currentUser(ctx);
    if (user?.role !== ROLES.ADMIN) return [];
    const rows = await ctx.db
      .query("contributions")
      .withIndex("by_status_createdAt", (q) => q.eq("status", "pending"))
      .order("asc")
      .take(100);
    return await Promise.all(
      rows.map(async (row) => {
        const owner = await ctx.db.get(row.userId);
        return {
          _id: row._id,
          kind: row.kind,
          title: row.title,
          url: row.url,
          sector: row.sector,
          note: row.note,
          status: row.status,
          createdAt: row.createdAt,
          userName: owner?.name ?? null,
          userEmail: owner?.email ?? null,
        };
      }),
    );
  },
});

export const approve = mutation({
  args: { contributionId: v.id("contributions") },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const row = await ctx.db.get(args.contributionId);
    if (!row) throw new Error("Katkı bulunamadı.");
    const now = Date.now();
    if (row.status !== "approved") {
      await ctx.db.patch(row._id, {
        status: "approved",
        approvedAt: now,
        updatedAt: now,
        rejectionReason: undefined,
      });
      const title = "Katkınız yayınlandı";
      const body = `"${row.title}" katkınız editör onayından geçti. Onaylanan katkılar Okur katkıları sayfasında yayınlanır.`;
      await ctx.db.insert("notifications", {
        userId: row.userId,
        title,
        body,
        category: "Katkı",
        kind: "system",
        createdAt: now,
      });
      await ctx.scheduler.runAfter(0, internal.push.sendToUsers, {
        userIds: [row.userId],
        title,
        body,
        data: { kind: "contribution", tab: "bildirimler" },
      });
    }
    return row._id;
  },
});

export const reject = mutation({
  args: { contributionId: v.id("contributions"), reason: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireAdmin(ctx);
    const row = await ctx.db.get(args.contributionId);
    if (!row) throw new Error("Katkı bulunamadı.");
    const now = Date.now();
    if (row.status !== "rejected") {
      const reason =
        args.reason?.trim().slice(0, 300) || "Editör uygun görmedi.";
      await ctx.db.patch(row._id, {
        status: "rejected",
        rejectionReason: reason,
        updatedAt: now,
      });
      const title = "Katkınız yayınlanmadı";
      const body = `"${row.title}" katkınız yayınlanmadı. Gerekçe: ${reason}`;
      await ctx.db.insert("notifications", {
        userId: row.userId,
        title,
        body,
        category: "Katkı",
        kind: "system",
        createdAt: now,
      });
      await ctx.scheduler.runAfter(0, internal.push.sendToUsers, {
        userIds: [row.userId],
        title,
        body,
        data: { kind: "contribution", tab: "bildirimler" },
      });
    }
    return row._id;
  },
});

/**
 * Siteye taşınacak onaylı katkılar (herkese açık).
 * Yalnızca yayına uygun alanlar döner; e-posta adresi paylaşılmaz.
 */
export const listApproved = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = Math.min(Math.max(args.limit ?? 100, 1), 200);
    const rows = await ctx.db
      .query("contributions")
      .withIndex("by_status_createdAt", (q) => q.eq("status", "approved"))
      .order("desc")
      .take(limit);
    return await Promise.all(
      rows.map(async (row) => {
        const owner = await ctx.db.get(row.userId);
        return {
          kind: row.kind,
          title: row.title,
          url: row.url,
          sector: row.sector ?? null,
          note: row.note ?? null,
          contributor: firstNameOf(owner?.name),
          approvedAt: row.approvedAt ?? row.updatedAt,
        };
      }),
    );
  },
});
