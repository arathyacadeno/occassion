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
  // Push tables are pre-created in Hostinger MariaDB; no runtime DDL required.
  return;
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
