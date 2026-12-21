import { getAuthUserId } from "@convex-dev/auth/server";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import {
  internalAction,
  internalMutation,
  internalQuery,
  mutation,
  query,
} from "./_generated/server";

/** Android FCM tokenını kullanıcıya bağlar (tekrar kayıt günceller). */
export const saveToken = mutation({
  args: {
    token: v.string(),
    platform: v.union(v.literal("android"), v.literal("web")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Push kaydı için giriş yapmalısınız.");
    if (args.token.length < 10) throw new Error("Geçersiz push token.");
    const existing = await ctx.db
      .query("pushTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
    const now = Date.now();
    if (existing) {
      await ctx.db.patch(existing._id, { userId, updatedAt: now });
      return existing._id;
    }
    return await ctx.db.insert("pushTokens", {
      userId,
      token: args.token,
      platform: args.platform,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const myTokens = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];
    return await ctx.db
      .query("pushTokens")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();
  },
});

export const removeToken = mutation({
  args: { token: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    const row = await ctx.db
      .query("pushTokens")
      .withIndex("by_token", (q) => q.eq("token", args.token))
      .unique();
    if (!row || row.userId !== userId) return null;
    await ctx.db.delete(row._id);
    return row._id;
  },
});

// ---------------------------------------------------------------------------
// FCM gönderimi (HTTP v1)
// ---------------------------------------------------------------------------
//
// Gereken ortam değişkeni: `FCM_SERVICE_ACCOUNT` — Firebase projesinin
// "Hizmet hesapları → Yeni özel anahtar oluştur" ile indirilen JSON dosyasının
// tamamı (tek satır ya da çok satırlı JSON). Tanımlı değilse gönderim sessizce
// atlanır; uygulama içi bildirim kutusu çalışmaya devam eder.

const FCM_SCOPE = "https://www.googleapis.com/auth/firebase.messaging";
const B64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";

interface ServiceAccount {
  project_id: string;
  client_email: string;
  private_key: string;
}

function readServiceAccount(): ServiceAccount | null {
  const raw = process.env.FCM_SERVICE_ACCOUNT;
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<ServiceAccount>;
    if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
      return null;
    }
    return {
      project_id: parsed.project_id,
      client_email: parsed.client_email,
      private_key: parsed.private_key,
    };
  } catch {
    return null;
  }
}

function base64Encode(bytes: Uint8Array): string {
  let out = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const b0 = bytes[i];
    const b1 = i + 1 < bytes.length ? bytes[i + 1] : 0;
    const b2 = i + 2 < bytes.length ? bytes[i + 2] : 0;
    out += B64[b0 >> 2];
    out += B64[((b0 & 3) << 4) | (b1 >> 4)];
    out += i + 1 < bytes.length ? B64[((b1 & 15) << 2) | (b2 >> 6)] : "=";
    out += i + 2 < bytes.length ? B64[b2 & 63] : "=";
  }
  return out;
}

function base64Url(bytes: Uint8Array): string {
  return base64Encode(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function base64UrlText(value: string): string {
  return base64Url(new TextEncoder().encode(value));
}

function base64Decode(value: string): ArrayBuffer {
  const clean = value.replace(/\s+/g, "");
  const bytes: number[] = [];
  let buffer = 0;
  let bits = 0;
  for (const ch of clean) {
    if (ch === "=") break;
    const index = B64.indexOf(ch);
    if (index < 0) continue;
    buffer = (buffer << 6) | index;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      bytes.push((buffer >> bits) & 0xff);
    }
  }
  const out = new Uint8Array(bytes.length);
  for (let i = 0; i < bytes.length; i += 1) out[i] = bytes[i];
  return out.buffer;
}

/** Hizmet hesabıyla Google OAuth2 erişim anahtarı alır (RS256 JWT). */
async function getAccessToken(account: ServiceAccount): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlText(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claims = base64UrlText(
    JSON.stringify({
      iss: account.client_email,
      scope: FCM_SCOPE,
      aud: "https://oauth2.googleapis.com/token",
      iat: now,
      exp: now + 3600,
    }),
  );
  const unsigned = `${header}.${claims}`;
  const pem = account.private_key.replace(/\\n/g, "\n");
  const body = pem
    .replace(/-----BEGIN PRIVATE KEY-----/, "")
    .replace(/-----END PRIVATE KEY-----/, "")
    .replace(/\s+/g, "");
  const key = await crypto.subtle.importKey(
    "pkcs8",
    base64Decode(body),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "RSASSA-PKCS1-v1_5",
    key,
    new TextEncoder().encode(unsigned),
  );
  const jwt = `${unsigned}.${base64Url(new Uint8Array(signature))}`;
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: `grant_type=${encodeURIComponent(
      "urn:ietf:params:oauth:grant-type:jwt-bearer",
    )}&assertion=${encodeURIComponent(jwt)}`,
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    throw new Error(
      `FCM kimlik doğrulaması başarısız (HTTP ${response.status}): ${detail.slice(0, 200)}`,
    );
  }
  const payload = (await response.json()) as { access_token?: string };
  if (!payload.access_token) {
    throw new Error("FCM erişim anahtarı yanıtta yok.");
  }
  return payload.access_token;
}

/** Verilen üyelerin Android cihaz tokenları (tekilleştirilmiş). */
export const tokensForUsers = internalQuery({
  args: { userIds: v.array(v.id("users")) },
  handler: async (ctx, args) => {
    const tokens: { token: string }[] = [];
    const seen = new Set<string>();
    for (const userId of args.userIds) {
      const rows = await ctx.db
        .query("pushTokens")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect();
      for (const row of rows) {
        if (row.platform !== "android" || seen.has(row.token)) continue;
        seen.add(row.token);
        tokens.push({ token: row.token });
      }
    }
    return tokens;
  },
});

/** Süresi dolmuş / kaldırılmış cihaz tokenlarını siler. */
export const removeTokens = internalMutation({
  args: { tokens: v.array(v.string()) },
  handler: async (ctx, args) => {
    let removed = 0;
    for (const token of args.tokens) {
      const row = await ctx.db
        .query("pushTokens")
        .withIndex("by_token", (q) => q.eq("token", token))
        .unique();
      if (row) {
        await ctx.db.delete(row._id);
        removed += 1;
      }
    }
    return removed;
  },
});

/**
 * Üyelere telefon bildirimi gönderir (FCM HTTP v1).
 * `FCM_SERVICE_ACCOUNT` tanımlı değilse hiçbir şey yapmaz.
 */
export const sendToUsers = internalAction({
  args: {
    userIds: v.array(v.id("users")),
    title: v.string(),
    body: v.string(),
    data: v.optional(v.record(v.string(), v.string())),
  },
  handler: async (
    ctx,
    args,
  ): Promise<{ configured: boolean; sent: number; failed: number }> => {
    const account = readServiceAccount();
    if (!account) return { configured: false, sent: 0, failed: 0 };
    const tokens: { token: string }[] = await ctx.runQuery(
      internal.push.tokensForUsers,
      { userIds: args.userIds },
    );
    if (tokens.length === 0) return { configured: true, sent: 0, failed: 0 };

    let accessToken: string;
    try {
      accessToken = await getAccessToken(account);
    } catch (error) {
      console.error(
        `[push] ${error instanceof Error ? error.message : "bilinmeyen hata"}`,
      );
      return { configured: true, sent: 0, failed: tokens.length };
    }

    const endpoint = `https://fcm.googleapis.com/v1/projects/${account.project_id}/messages:send`;
    let sent = 0;
    let failed = 0;
    const stale: string[] = [];
    for (const { token } of tokens) {
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          authorization: `Bearer ${accessToken}`,
          "content-type": "application/json",
        },
        body: JSON.stringify({
          message: {
            token,
            notification: {
              title: args.title,
              body: args.body.slice(0, 180),
            },
            data: args.data ?? {},
            android: {
              priority: "high",
              notification: { sound: "default" },
            },
          },
        }),
      });
      if (response.ok) {
        sent += 1;
        continue;
      }
      failed += 1;
      const detail = await response.text().catch(() => "");
      if (response.status === 404 || detail.includes("UNREGISTERED")) {
        stale.push(token);
      } else {
        console.error(`[push] FCM HTTP ${response.status}: ${detail.slice(0, 200)}`);
      }
    }
    if (stale.length > 0) {
      await ctx.runMutation(internal.push.removeTokens, { tokens: stale });
    }
    return { configured: true, sent, failed };
  },
});
