import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";
import {
  parseLegalPageContent,
  type LegalPageContent,
  type LegalPageKey,
} from "@/lib/legalPageContent";

export async function getLegalPageContent(page: LegalPageKey): Promise<LegalPageContent> {
  const settingKey = `${page.replaceAll("-", "_")}_content`;
  const settings = await query<(RowDataPacket & { value: string })[]>(
    "SELECT value FROM store_settings WHERE `key` = ? LIMIT 1",
    [settingKey]
  );
  return parseLegalPageContent(settings?.[0]?.value, page);
}
