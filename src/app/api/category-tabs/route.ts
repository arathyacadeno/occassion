import { NextRequest, NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const categoryId = searchParams.get("category_id");

    if (!category && !categoryId) {
      return NextResponse.json(
        { success: false, error: "Missing category parameter" },
        { status: 400 }
      );
    }

    const cleanSlug = (category || "").toLowerCase().replace(/^cat-/, "").trim();
    const singularSlug = cleanSlug.replace(/s$/, "");
    const pluralSlug = cleanSlug.endsWith("s") ? cleanSlug : `${cleanSlug}s`;
    const catId = categoryId || `cat-${cleanSlug}`;
    const catIdSingular = `cat-${singularSlug}`;
    const catIdPlural = `cat-${pluralSlug}`;

    const rows = await query<RowDataPacket[]>(
      `SELECT id, tab_id, label, description, keywords, display_order, active
       FROM category_filter_tabs
       WHERE (
         category_slug = ? OR
         category_slug = ? OR
         category_slug = ? OR
         category_id = ? OR
         category_id = ? OR
         category_id = ? OR
         category_id = ? OR
         category_id = ? OR
         category_id = ?
       )
         AND active = 1
       ORDER BY display_order ASC, created_at ASC`,
      [
        cleanSlug,
        singularSlug,
        pluralSlug,
        cleanSlug,
        catId,
        catIdSingular,
        catIdPlural,
        category || "",
        categoryId || "",
      ]
    );

    const isBouquet = cleanSlug === "flower-bouquet" || cleanSlug === "flower-bouquets";

    return NextResponse.json(
      {
        success: true,
        tabs: (rows || [])
          .filter((r: any) => !(isBouquet && String(r.tab_id || "").toLowerCase() === "birthday"))
          .map((r: any) => ({
            id: r.tab_id || r.id,
            label: r.label,
            description: r.description || "",
            keywords: r.keywords || "",
            display_order: r.display_order,
          })),
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate, max-age=0",
          Pragma: "no-cache",
          Expires: "0",
        },
      }
    );
  } catch (error: any) {
    console.error("GET /api/category-tabs error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch filter tabs" },
      { status: 500 }
    );
  }
}
