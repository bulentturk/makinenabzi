import { v } from "convex/values";
import { internalQuery, mutation } from "./_generated/server";

/**
 * Üye olmadan e-posta haber aboneliği.
 *
 * Site `/haber-aboneligi/` sayfasından e-posta adresini ve isteğe bağlı ilgi
 * alanlarını kaydeder. Haftalık gönderim `digest.ts` içinde üyelerle birlikte
 * yapılır; her e-postada `?iptal=<token>` bağlantısı bulunur.
 */

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_CATEGORIES = 20;
const MAX_SUBSCRIBERS = 500;

function normalizeEmail(value: string): string {
  return value.trim().toLowerCase();
}

export const subscribe = mutation({
  args: {
    email: v.string(),
    categories: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const email = normalizeEmail(args.email);
    if (!EMAIL_PATTERN.test(email) || email.length > 254) {
      throw new Error("Geçerli bir e-posta adresi girin.");
    }
    const categories = (args.categories ?? [])
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, MAX_CATEGORIES);
    const now = Date.now();

    const existing = await ctx.db
      .query("subscribers")
      .withIndex("by_email", (q) => q.eq("email", email))
      .unique();
    if (existing) {
      await ctx.db.patch(existing._id, {
        categories,
        active: true,
        updatedAt: now,
      });
      return { ok: true, already: existing.active };
    }

    await ctx.db.insert("subscribers", {
      email,
      categories,
      token: crypto.randomUUID().replace(/-/g, ""),
      active: true,
      createdAt: now,
      updatedAt: now,
    });
    return { ok: true, already: false };
  },
});

export const unsubscribe = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const token = args.token.trim();
    if (!token) return { ok: false };
    const row = await ctx.db
      .query("subscribers")
      .withIndex("by_token", (q) => q.eq("token", token))
      .unique();
    if (!row) return { ok: false };
    if (row.active) {
      await ctx.db.patch(row._id, { active: false, updatedAt: Date.now() });
    }
    return { ok: true };
  },
});

export const activeSubscribers = internalQuery({
  args: {},
  handler: async (ctx) => {
    const rows = await ctx.db
      .query("subscribers")
      .filter((q) => q.eq(q.field("active"), true))
      .take(MAX_SUBSCRIBERS);
    return rows.map((row) => ({
      email: row.email,
      categories: row.categories,
      token: row.token,
    }));
  },
});
