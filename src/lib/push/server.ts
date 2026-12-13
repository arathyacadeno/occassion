import { sql } from "@/lib/db/neon";

export interface PushSubscriptionPayload {
  endpoint: string;
  expirationTime?: number | null;
  keys: {
    p256dh: string;
    auth: string;
  };
}

export interface PushEnvironment {
  publicKey: string;
  privateKey: string;
  subject: string;
}

const allowedPushHosts = [
  "fcm.googleapis.com",
  "push.services.mozilla.com",
  "push.apple.com",
  "notify.windows.com",
];

let schemaReady: Promise<void> | null = null;

export function isAllowedPushEndpoint(endpoint: string): boolean {
  try {
    const url = new URL(endpoint);
    if (url.protocol !== "https:" || url.username || url.password) return false;
    return allowedPushHosts.some(
      (host) => url.hostname === host || url.hostname.endsWith(`.${host}`)
    );
  } catch {
    return false;
  }
}

export function getPushEnvironment(): PushEnvironment | null {
  const { VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT } = process.env;
  if (!VAPID_PUBLIC_KEY || !VAPID_PRIVATE_KEY || !VAPID_SUBJECT) return null;
  return {
    publicKey: VAPID_PUBLIC_KEY,
    privateKey: VAPID_PRIVATE_KEY,
    subject: VAPID_SUBJECT,
  };
}

export async function ensurePushSchema(): Promise<void> {
  if (!schemaReady) {
    schemaReady = (async () => {
      await sql`
        CREATE TABLE IF NOT EXISTS push_subscriptions (
          id TEXT PRIMARY KEY,
          user_id TEXT,
          endpoint TEXT NOT NULL UNIQUE,
          subscription JSONB NOT NULL,
          active BOOLEAN NOT NULL DEFAULT TRUE,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
          last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_push_subscriptions_active
        ON push_subscriptions (active)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS push_notification_history (
          id TEXT PRIMARY KEY,
          title TEXT NOT NULL,
          message TEXT NOT NULL,
          image_url TEXT,
          click_url TEXT NOT NULL DEFAULT '/',
          category TEXT NOT NULL,
          emergency BOOLEAN NOT NULL DEFAULT FALSE,
          emergency_reason TEXT,
          sent_count INTEGER NOT NULL DEFAULT 0,
          success_count INTEGER NOT NULL DEFAULT 0,
          failure_count INTEGER NOT NULL DEFAULT 0,
          status TEXT NOT NULL,
          created_by TEXT,
          created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
        )
      `;
      await sql`
        CREATE INDEX IF NOT EXISTS idx_push_notification_history_created
        ON push_notification_history (created_at DESC)
      `;
      await sql`
        CREATE TABLE IF NOT EXISTS push_broadcast_guard (
          guard_key TEXT PRIMARY KEY,
          claim_id TEXT NOT NULL,
          reserved_until TIMESTAMPTZ NOT NULL
        )
      `;
    })().catch((error) => {
      schemaReady = null;
      throw error;
    });
  }
  await schemaReady;
}

export function resolveSameOriginUrl(
  value: string,
  siteOrigin: string,
  allowExternalHttps = false
): string | null {
  const clean = value.trim();
  if (!clean) return null;

  try {
    const resolved = new URL(clean, siteOrigin);
    const siteUrl = new URL(siteOrigin);
    const isLocalOrigin =
      siteUrl.hostname === "localhost" ||
      siteUrl.hostname === "127.0.0.1" ||
      siteUrl.hostname === "[::1]";
    if (resolved.protocol !== "https:" && !(isLocalOrigin && resolved.protocol === "http:")) {
      return null;
    }
    if (resolved.username || resolved.password) return null;
    if (!allowExternalHttps && resolved.origin !== siteOrigin) return null;
    if (allowExternalHttps && resolved.protocol !== "https:" && resolved.origin !== siteOrigin) {
      return null;
    }
    return resolved.toString();
  } catch {
    return null;
  }
}
