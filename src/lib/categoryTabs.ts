import { sql } from "@/lib/db/neon";

export interface CategoryFilterTabItem {
  id: string;
  tab_id: string;
  category_id?: string;
  category_slug?: string;
  label: string;
  description?: string | null;
  keywords?: string | null;
  display_order?: number;
  active?: number;
}

const DEFAULT_FALLBACK_TABS: Record<string, { id: string; label: string; keywords?: string }[]> = {
  cakes: [
    { id: "all", label: "All Items" },
    { id: "birthday", label: "Birthday", keywords: "birthday" },
    { id: "anniversary", label: "Anniversary", keywords: "anniversary, wedding, romance" },
    { id: "chocolate", label: "Chocolate Cakes", keywords: "chocolate, truffle, fudge, cocoa" },
  ],
  "flower-bouquets": [
    { id: "all", label: "All Items" },
    { id: "roses", label: "Roses", keywords: "rose, roses" },
    { id: "orchids", label: "Orchids", keywords: "orchid, orchids" },
    { id: "carnations", label: "Carnations", keywords: "carnation, carnations" },
    { id: "sunflowers", label: "Sunflowers", keywords: "sunflower, sunflowers" },
  ],
  "flower-baskets": [
    { id: "all", label: "All Items" },
    { id: "birthday", label: "Birthday", keywords: "birthday" },
    { id: "anniversary", label: "Anniversary", keywords: "anniversary, wedding, romance" },
    { id: "flowers-in-boxes", label: "Flowers in Boxes", keywords: "box, boxes" },
    { id: "handcrafted-baskets", label: "Handcrafted Baskets", keywords: "basket, handcrafted" },
  ],
  "table-decor": [
    { id: "all", label: "All Items" },
    { id: "centerpieces", label: "Dining Centerpieces", keywords: "centerpiece, dining, table" },
    { id: "banquet", label: "Stage & Banquet", keywords: "banquet, stage, runner" },
    { id: "fresh", label: "Fresh Blooms", keywords: "fresh, bloom, rose, orchid" },
  ],
  wreaths: [
    { id: "all", label: "All Items" },
    { id: "sympathy", label: "Sympathy Tributes", keywords: "sympathy, condolence, funeral, rip" },
    { id: "round", label: "Round Wreaths", keywords: "round, circular, ring" },
    { id: "blooms", label: "Fresh Blooms", keywords: "fresh, bloom, lily, white" },
  ],
};

function normalizeCategorySlug(rawSlug: string): string {
  const s = (rawSlug || "").toLowerCase().replace(/^cat-/, "");
  if (s === "cake" || s === "cakes") return "cakes";
  if (s.includes("bouquet")) return "flower-bouquets";
  if (s.includes("basket")) return "flower-baskets";
  if (s.includes("table")) return "table-decor";
  if (s.includes("wreath")) return "wreaths";
  return s;
}

/**
 * Server-side helper to fetch active category filter tabs with fallback
 */
export async function getCategoryFilterTabs(rawSlug: string) {
  const cleanSlug = normalizeCategorySlug(rawSlug);
  const singularSlug = cleanSlug.replace(/s$/, "");
  const pluralSlug = cleanSlug.endsWith("s") ? cleanSlug : `${cleanSlug}s`;
  const catId = `cat-${cleanSlug}`;
  const catIdSingular = `cat-${singularSlug}`;
  const catIdPlural = `cat-${pluralSlug}`;

  try {
    const rows = await sql`
      SELECT id, tab_id, label, description, keywords, display_order, active 
      FROM category_filter_tabs 
      WHERE (
        category_slug = ${cleanSlug} OR
        category_slug = ${singularSlug} OR
        category_slug = ${pluralSlug} OR
        category_slug = ${rawSlug} OR
        category_id = ${cleanSlug} OR
        category_id = ${catId} OR
        category_id = ${catIdSingular} OR
        category_id = ${catIdPlural} OR
        category_id = ${rawSlug}
      )
        AND active = 1
      ORDER BY display_order ASC, created_at ASC
    `;

    if (rows && rows.length > 0) {
      return rows
        .filter((r: any) => !(cleanSlug === "flower-bouquets" && String(r.tab_id || "").toLowerCase() === "birthday"))
        .map((r: any) => ({
          id: r.tab_id || r.id,
          label: r.label,
          description: r.description || undefined,
          keywords: r.keywords || undefined,
        }));
    }
  } catch (error) {
    console.error(`Error fetching category filter tabs for ${cleanSlug}:`, error);
  }

  // Return fallback defaults
  return DEFAULT_FALLBACK_TABS[cleanSlug] || [{ id: "all", label: "All Items" }];
}
