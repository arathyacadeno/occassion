import { cache } from "react";
import { sql } from "@/lib/db/neon";

/**
 * Fetches the active browser favicon URL from Neon store_settings (single source of truth).
 */
export const getStoreFaviconUrl = cache(async (): Promise<string> => {
  try {
    const rows = await sql`
      SELECT value FROM store_settings WHERE key = 'store_favicon' LIMIT 1
    `;
    const val = typeof rows?.[0]?.value === "string" ? rows[0].value.trim() : "";
    if (!val || val === "/favicon.ico") {
      return "";
    }
    return val;
  } catch {
    return "";
  }
});
