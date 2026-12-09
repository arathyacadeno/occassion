import { sql } from "@/lib/db/neon";
import { parseFaqItems, type FaqItem } from "@/lib/faqContent";

export async function getFaqItems(): Promise<FaqItem[]> {
  const settings = await sql`
    SELECT value FROM store_settings
    WHERE key = ${"faq_page_content"}
    LIMIT 1
  `;
  return parseFaqItems(settings?.[0]?.value);
}
