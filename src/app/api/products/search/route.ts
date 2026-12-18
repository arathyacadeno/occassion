import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";
import { mapDbToProduct } from "@/lib/getProduct";

export const dynamic = "force-dynamic";

function matchesToken(haystack: string, token: string): boolean {
  if (haystack.includes(token)) return true;
  if (token.endsWith("s") && token.length > 3 && haystack.includes(token.slice(0, -1))) {
    return true;
  }
  return false;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const rawQ = (searchParams.get("q") || searchParams.get("search") || "").trim();
    const limit = Math.min(60, Math.max(1, Number(searchParams.get("limit")) || 40));

    if (!rawQ) {
      return NextResponse.json({ success: true, products: [], total: 0 });
    }

    const normalizedQ = rawQ.toLowerCase().replace(/\s+/g, " ");
    const tokens = normalizedQ.split(" ").filter(Boolean);
    if (tokens.length === 0) {
      return NextResponse.json({ success: true, products: [], total: 0 });
    }

    // Fetch strictly live published non-addon products from MariaDB
    const rows = await query<RowDataPacket[]>(
      `SELECT
         p.id, p.name, p.slug, p.description, p.instructions, p.short_description, p.images, p.price, p.discount_price,
         p.stock, p.low_stock_threshold, p.sku, p.featured, p.active, p.rating, p.reviews_count,
         p.delivery_info, p.offers, p.includes, p.badge, p.created_at, p.updated_at,
         p.type, p.status, p.tags, p.attributes, p.addon_category,
         p.category_id, p.flower_type_id, p.occasion_id,
         p.display_order,
         c.name AS category_name, c.slug AS category_slug,
         ft.name AS flower_type_name, ft.slug AS flower_type_slug,
         o.name AS occasion_name, o.slug AS occasion_slug
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN flower_types ft ON p.flower_type_id = ft.id
       LEFT JOIN occasions o ON p.occasion_id = o.id
       WHERE p.active = 1
         AND (p.status = 'published' OR p.status IS NULL OR p.status = '')
         AND p.id NOT LIKE 'addon-%'
         AND (p.slug IS NULL OR p.slug NOT LIKE 'addon-%')
         AND (p.category_id IS NULL OR p.category_id != 'cat-addons')
       ORDER BY p.featured DESC, (CASE WHEN p.display_order > 0 THEN p.display_order ELSE 999999 END) ASC, p.created_at DESC`
    );

    const scored: Array<{ rank: number; row: any }> = [];

    for (const row of rows || []) {
      const nameStr = String(row.name || "").toLowerCase();
      const extraStr = `${row.short_description || ""} ${row.description || ""} ${row.category_name || ""} ${row.flower_type_name || ""} ${row.occasion_name || ""} ${row.badge || ""}`.toLowerCase();
      const fullHaystack = `${nameStr} ${extraStr}`;

      const allMatch = tokens.every((tk) => matchesToken(fullHaystack, tk));
      if (!allMatch) continue;

      let rank = 2;
      if (nameStr.includes(normalizedQ)) {
        rank = nameStr.startsWith(normalizedQ) ? 0 : 1;
      } else if (tokens.every((tk) => matchesToken(nameStr, tk))) {
        rank = 1;
      }

      scored.push({ rank, row });
    }

    scored.sort((a, b) => a.rank - b.rank);

    // Strict deduplication by id, slug, and normalized name
    const seenIds = new Set<string>();
    const seenSlugs = new Set<string>();
    const seenNames = new Set<string>();
    const products = [];

    for (const { row } of scored) {
      const idKey = String(row.id || "").toLowerCase().trim();
      const slugKey = String(row.slug || "").toLowerCase().trim();
      const nameKey = String(row.name || "").toLowerCase().trim();

      if (!idKey || seenIds.has(idKey) || (slugKey && seenSlugs.has(slugKey)) || (nameKey && seenNames.has(nameKey))) {
        continue;
      }

      seenIds.add(idKey);
      if (slugKey) seenSlugs.add(slugKey);
      if (nameKey) seenNames.add(nameKey);

      products.push(mapDbToProduct(row));
      if (products.length >= limit) break;
    }

    return NextResponse.json(
      {
        success: true,
        products,
        total: products.length,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error: any) {
    console.error("GET /api/products/search error:", error);
    return NextResponse.json(
      { success: false, products: [], error: "Search failed" },
      { status: 500 }
    );
  }
}
