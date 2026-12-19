import { cache } from "react";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";

export interface StoreBrandingSettings {
  store_name: string;
  store_address: string;
  store_phone: string;
  store_email: string;
  store_favicon: string;
}

const DEFAULT_BRANDING: StoreBrandingSettings = {
  store_name: "Occasions",
  store_address: "Near Y.M.C.A Junction, Opp. Seiken Chambers, Kannur Road, (Calicut -1) 673001",
  store_phone: "+91 8606464700",
  store_email: "occassions.flowers@gmail.com",
  store_favicon: "",
};

/**
 * Fetches live store branding & contact details from MariaDB store_settings (single source of truth).
 */
export const getStoreBrandingSettings = cache(async (): Promise<StoreBrandingSettings> => {
  try {
    const rows = await query<(RowDataPacket & { key: string; value: string })[]>(
      "SELECT `key`, value FROM store_settings WHERE `key` IN (?, ?, ?, ?, ?)",
      ["store_name", "store_address", "store_phone", "store_email", "store_favicon"]
    );
    const result: StoreBrandingSettings = { ...DEFAULT_BRANDING };
    for (const row of rows || []) {
      const val = typeof row.value === "string" ? row.value.trim() : "";
      if (!val) continue;
      if (row.key === "store_favicon" && val === "/favicon.ico") continue;
      if (row.key in result) {
        (result as any)[row.key] = val;
      }
    }
    return result;
  } catch {
    return { ...DEFAULT_BRANDING };
  }
});

/**
 * Fetches the active browser favicon URL from MariaDB store_settings (single source of truth).
 */
export const getStoreFaviconUrl = cache(async (): Promise<string> => {
  const branding = await getStoreBrandingSettings();
  return branding.store_favicon || "";
});
