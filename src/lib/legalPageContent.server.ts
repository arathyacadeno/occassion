import { sql } from "@/lib/db/neon";
import {
  parseLegalPageContent,
  type LegalPageContent,
  type LegalPageKey,
} from "@/lib/legalPageContent";

export async function getLegalPageContent(page: LegalPageKey): Promise<LegalPageContent> {
  const settingKey = `${page.replaceAll("-", "_")}_content`;
  const settings = await sql`
    SELECT value FROM store_settings
    WHERE key = ${settingKey}
    LIMIT 1
  `;
  return parseLegalPageContent(settings?.[0]?.value, page);
}
