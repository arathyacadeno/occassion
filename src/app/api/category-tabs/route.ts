import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");

    if (!category) {
      return NextResponse.json(
        { success: false, error: "Missing category parameter" },
        { status: 400 }
      );
    }

    const cleanSlug = category.toLowerCase().replace(/^cat-/, "");
    const rows = await sql`
      SELECT id, tab_id, label, keywords, display_order, active 
      FROM category_filter_tabs 
      WHERE (category_slug = ${cleanSlug} OR category_slug = ${category} OR category_id = ${category})
        AND active = 1
      ORDER BY display_order ASC, created_at ASC
    `;

    return NextResponse.json({
      success: true,
      tabs: (rows || []).map((r: any) => ({
        id: r.tab_id || r.id,
        label: r.label,
        keywords: r.keywords || "",
        display_order: r.display_order,
      })),
    });
  } catch (error: any) {
    console.error("GET /api/category-tabs error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch filter tabs" },
      { status: 500 }
    );
  }
}
