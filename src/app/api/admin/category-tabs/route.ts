import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export const dynamic = "force-dynamic";

function revalidateCategoryPages(catSlug?: string) {
  try {
    if (catSlug) {
      revalidatePath(`/${catSlug}`);
      const singular = catSlug.replace(/s$/, "");
      const plural = catSlug.endsWith("s") ? catSlug : `${catSlug}s`;
      revalidatePath(`/${singular}`);
      revalidatePath(`/${plural}`);
    }
    revalidatePath("/(storefront)", "layout");
  } catch {}
}

// GET /api/admin/category-tabs?category=cakes
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const categoryId = searchParams.get("category_id");

    let rows;
    if (category || categoryId) {
      const cleanSlug = (category || "").toLowerCase().replace(/^cat-/, "").trim();
      const singularSlug = cleanSlug.replace(/s$/, "");
      const pluralSlug = cleanSlug.endsWith("s") ? cleanSlug : `${cleanSlug}s`;
      const catId = categoryId || `cat-${cleanSlug}`;
      const catIdSingular = `cat-${singularSlug}`;
      const catIdPlural = `cat-${pluralSlug}`;

      rows = await sql`
        SELECT * FROM category_filter_tabs 
        WHERE (
          category_slug = ${cleanSlug} OR
          category_slug = ${singularSlug} OR
          category_slug = ${pluralSlug} OR
          category_id = ${cleanSlug} OR
          category_id = ${catId} OR
          category_id = ${catIdSingular} OR
          category_id = ${catIdPlural} OR
          category_id = ${category || ""} OR
          category_id = ${categoryId || ""}
        )
        ORDER BY display_order ASC, created_at ASC
      `;
    } else {
      rows = await sql`
        SELECT * FROM category_filter_tabs 
        ORDER BY category_slug ASC, display_order ASC, created_at ASC
      `;
    }

    return NextResponse.json({
      success: true,
      tabs: rows || [],
    });
  } catch (error: any) {
    console.error("GET /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to fetch tabs" }, { status: 500 });
  }
}

// POST /api/admin/category-tabs - Add a new tab
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { category_id, category_slug, label, keywords, display_order } = body;

    if (!label || !label.trim()) {
      return NextResponse.json({ success: false, error: "Tab label is required" }, { status: 400 });
    }

    const catSlug = (category_slug || category_id || "").toLowerCase().replace(/^cat-/, "");
    const catId = category_id || `cat-${catSlug}`;
    const cleanLabel = label.trim();
    const tabId = cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
    const id = `tab-${catSlug}-${tabId}-${Date.now().toString().slice(-4)}`;

    // Determine display order
    let order = Number(display_order);
    if (isNaN(order) || order < 1) {
      const existing = await sql`
        SELECT MAX(display_order) as max_order FROM category_filter_tabs WHERE category_slug = ${catSlug}
      `;
      order = (Number(existing[0]?.max_order) || 0) + 1;
    }

    const inserted = await sql`
      INSERT INTO category_filter_tabs (
        id, category_id, category_slug, label, tab_id, keywords, display_order, active
      ) VALUES (
        ${id}, ${catId}, ${catSlug}, ${cleanLabel}, ${tabId}, ${keywords ? keywords.trim() : null}, ${order}, 1
      )
      RETURNING *
    `;

    revalidateCategoryPages(catSlug);

    return NextResponse.json({
      success: true,
      message: `Filter tab "${cleanLabel}" added successfully!`,
      tab: inserted[0],
    });
  } catch (error: any) {
    console.error("POST /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to create tab" }, { status: 500 });
  }
}

// PUT /api/admin/category-tabs - Update tab or batch reorder
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();

    // Check for batch reorder
    if (Array.isArray(body.tabs)) {
      for (const item of body.tabs) {
        if (item.id && typeof item.display_order === "number") {
          await sql`
            UPDATE category_filter_tabs 
            SET display_order = ${item.display_order}, updated_at = NOW() 
            WHERE id = ${item.id}
          `;
        }
      }
      revalidateCategoryPages(body.category_slug);
      return NextResponse.json({ success: true, message: "Filter tabs reordered successfully" });
    }

    // Single tab update
    const { id, label, keywords, display_order, active } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing tab id" }, { status: 400 });
    }

    const existing = await sql`SELECT * FROM category_filter_tabs WHERE id = ${id} LIMIT 1`;
    if (!existing || existing.length === 0) {
      return NextResponse.json({ success: false, error: "Tab not found" }, { status: 404 });
    }

    const cleanLabel = label !== undefined && label !== null ? label.trim() : existing[0].label;
    const tabId = existing[0].tab_id === "all"
      ? "all"
      : (label ? cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : existing[0].tab_id);
    const cleanKeywords = keywords !== undefined ? (keywords ? keywords.trim() : null) : existing[0].keywords;
    const finalOrder = display_order !== undefined && !isNaN(Number(display_order))
      ? Number(display_order)
      : existing[0].display_order;
    const finalActive = active !== undefined
      ? (active ? 1 : 0)
      : existing[0].active;

    const updated = await sql`
      UPDATE category_filter_tabs
      SET 
        label = ${cleanLabel},
        tab_id = ${tabId},
        keywords = ${cleanKeywords},
        display_order = ${finalOrder},
        active = ${finalActive},
        updated_at = NOW()
      WHERE id = ${id}
      RETURNING *
    `;

    revalidateCategoryPages(existing[0]?.category_slug);

    return NextResponse.json({
      success: true,
      message: "Filter tab updated successfully",
      tab: updated[0],
    });
  } catch (error: any) {
    console.error("PUT /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to update tab" }, { status: 500 });
  }
}

// DELETE /api/admin/category-tabs?id=...
export async function DELETE(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing tab id" }, { status: 400 });
    }

    // Prevent deleting the primary 'all' tab
    const target = await sql`SELECT tab_id, label, category_slug FROM category_filter_tabs WHERE id = ${id}`;
    if (target[0]?.tab_id === "all") {
      return NextResponse.json({ success: false, error: 'Cannot delete the default "All Items" tab' }, { status: 400 });
    }

    await sql`DELETE FROM category_filter_tabs WHERE id = ${id}`;

    revalidateCategoryPages(target[0]?.category_slug);

    return NextResponse.json({
      success: true,
      message: "Filter tab deleted successfully",
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to delete tab" }, { status: 500 });
  }
}
