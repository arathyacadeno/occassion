import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";
import { parseFaqItems, type FaqItem } from "@/lib/faqContent";

export async function getFaqItems(): Promise<FaqItem[]> {
  const settings = await query<(RowDataPacket & { value: string })[]>(
    "SELECT value FROM store_settings WHERE `key` = ? LIMIT 1",
    ["faq_page_content"]
  );
  return parseFaqItems(settings?.[0]?.value);
}
