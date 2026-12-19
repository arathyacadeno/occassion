import { NextRequest, NextResponse } from "next/server";
import { query, execute, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { requireAdminAuth } from "@/lib/auth/jwt";
import {
  getCategorySlugVariants,
  normalizeCategorySlugForTabs,
  revalidateStorefrontCategoryPaths,
} from "@/lib/categories/server";

export const dynamic = "force-dynamic";

function revalidateCategoryPages(catSlug?: string) {
  revalidateStorefrontCategoryPaths(catSlug ? [catSlug] : []);
}

function buildCategoryVariantsFilter(
  slugs: string[],
  ids: string[]
): { clause: string; params: string[] } {
  const parts: string[] = [];
  const params: string[] = [];
  if (slugs.length > 0) {
    parts.push(`category_slug IN (${slugs.map(() => "?").join(", ")})`);
    params.push(...slugs);
  }
  if (ids.length > 0) {
    parts.push(`category_id IN (${ids.map(() => "?").join(", ")})`);
    params.push(...ids);
  }
  if (parts.length === 0) {
    return { clause: "1 = 0", params: [] };
  }
  return { clause: `(${parts.join(" OR ")})`, params };
}

// GET /api/admin/category-tabs?category=cakes
export async function GET(req: NextRequest) {
  try {
    const authResult = await requireAdminAuth(req);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const { searchParams } = new URL(req.url);
    const category = searchParams.get("category");
    const categoryId = searchParams.get("category_id");

    let rows: RowDataPacket[];
    if (category || categoryId) {
      const { slugs, ids } = getCategorySlugVariants(category, categoryId);
      const { clause, params } = buildCategoryVariantsFilter(slugs, ids);

      rows = await query<RowDataPacket[]>(
        `SELECT * FROM category_filter_tabs
         WHERE ${clause}
         ORDER BY display_order ASC, created_at ASC`,
        params
      );
    } else {
      rows = await query<RowDataPacket[]>(
        `SELECT * FROM category_filter_tabs
         ORDER BY category_slug ASC, display_order ASC, created_at ASC`
      );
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
    const authResult = await requireAdminAuth(req);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const body = await req.json();
    const { category_id, category_slug, label, description, keywords, display_order } = body;

    if (!label || !label.trim()) {
      return NextResponse.json({ success: false, error: "Subcategory name is required" }, { status: 400 });
    }

    const { canonical, slugs, ids } = getCategorySlugVariants(category_slug, category_id);
    const catSlug = canonical || normalizeCategorySlugForTabs(category_id || "cakes");
    const catId = category_id || `cat-${catSlug}`;
    const cleanLabel = label.trim();
    const cleanDescription = description ? String(description).trim() : null;
    const tabId = cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

    if (!tabId) {
      return NextResponse.json({ success: false, error: "Subcategory name must contain letters or numbers" }, { status: 400 });
    }

    // Prevent duplicate category/tab names within the same category
    const { clause: variantsClause, params: variantsParams } = buildCategoryVariantsFilter(slugs, ids);
    const duplicateCheck = await query<RowDataPacket[]>(
      `SELECT id, label FROM category_filter_tabs
       WHERE ${variantsClause}
         AND (LOWER(TRIM(label)) = LOWER(TRIM(?)) OR LOWER(TRIM(tab_id)) = LOWER(TRIM(?)))
       LIMIT 1`,
      [...variantsParams, cleanLabel, tabId]
    );
    if (duplicateCheck && duplicateCheck.length > 0) {
      return NextResponse.json(
        { success: false, error: `Subcategory "${cleanLabel}" already exists.` },
        { status: 409 }
      );
    }

    const id = `tab-${catSlug}-${tabId}-${Date.now().toString().slice(-4)}`;

    // Determine display order
    let order = Number(display_order);
    if (isNaN(order) || order < 1) {
      const existing = await query<RowDataPacket[]>(
        `SELECT MAX(display_order) as max_order
         FROM category_filter_tabs
         WHERE ${variantsClause}`,
        variantsParams
      );
      order = (Number(existing[0]?.max_order) || 0) + 1;
    }

    await execute(
      `INSERT INTO category_filter_tabs (
        id, category_id, category_slug, label, tab_id, description, keywords, display_order, active
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, 1
      )`,
      [
        id,
        catId,
        catSlug,
        cleanLabel,
        tabId,
        cleanDescription,
        keywords ? keywords.trim() : cleanLabel.toLowerCase(),
        order,
      ]
    );

    const inserted = await query<RowDataPacket[]>(
      `SELECT * FROM category_filter_tabs WHERE id = ? LIMIT 1`,
      [id]
    );

    revalidateCategoryPages(catSlug);

    return NextResponse.json({
      success: true,
      message: `Subcategory "${cleanLabel}" added successfully!`,
      tab: inserted[0],
    });
  } catch (error: any) {
    console.error("POST /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to create category" }, { status: 500 });
  }
}

// PUT /api/admin/category-tabs - Update tab or batch reorder
export async function PUT(req: NextRequest) {
  try {
    const authResult = await requireAdminAuth(req);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const body = await req.json();

    // Check for batch reorder
    if (Array.isArray(body.tabs)) {
      const reorderItems = body.tabs.filter(
        (item: any) => item && item.id && typeof item.display_order === "number"
      );
      if (reorderItems.length > 0) {
        await withTransaction(async (conn) => {
          for (const item of reorderItems) {
            await conn.execute(
              `UPDATE category_filter_tabs
               SET display_order = ?, updated_at = NOW(3)
               WHERE id = ?`,
              [item.display_order, item.id]
            );
          }
        });
      }
      revalidateCategoryPages(body.category_slug);
      return NextResponse.json({ success: true, message: "Categories reordered successfully" });
    }

    // Single tab update
    const { id, label, description, keywords, display_order, active } = body;
    if (!id) {
      return NextResponse.json({ success: false, error: "Missing subcategory id" }, { status: 400 });
    }

    const existing = await query<RowDataPacket[]>(
      `SELECT * FROM category_filter_tabs WHERE id = ? LIMIT 1`,
      [id]
    );
    if (!existing || existing.length === 0) {
      return NextResponse.json({ success: false, error: "Subcategory not found" }, { status: 404 });
    }

    const current = existing[0];
    const cleanLabel = label !== undefined && label !== null ? label.trim() : current.label;
    if (!cleanLabel) {
      return NextResponse.json({ success: false, error: "Subcategory name cannot be empty" }, { status: 400 });
    }

    const tabId = current.tab_id === "all"
      ? "all"
      : (label !== undefined ? cleanLabel.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "") : current.tab_id);

    if (!tabId) {
      return NextResponse.json({ success: false, error: "Subcategory name must contain letters or numbers" }, { status: 400 });
    }

    // Prevent duplicate names in the same category
    const { slugs, ids } = getCategorySlugVariants(current.category_slug, current.category_id);
    const { clause: variantsClause, params: variantsParams } = buildCategoryVariantsFilter(slugs, ids);
    const duplicateCheck = await query<RowDataPacket[]>(
      `SELECT id FROM category_filter_tabs
       WHERE id != ?
         AND ${variantsClause}
         AND (LOWER(TRIM(label)) = LOWER(TRIM(?)) OR LOWER(TRIM(tab_id)) = LOWER(TRIM(?)))
       LIMIT 1`,
      [id, ...variantsParams, cleanLabel, tabId]
    );
    if (duplicateCheck && duplicateCheck.length > 0) {
      return NextResponse.json(
        { success: false, error: `Subcategory "${cleanLabel}" already exists.` },
        { status: 409 }
      );
    }

    const cleanDescription =
      description !== undefined
        ? (description ? String(description).trim() : null)
        : (current.description ?? null);
    const cleanKeywords = keywords !== undefined ? (keywords ? keywords.trim() : null) : current.keywords;
    const finalOrder = display_order !== undefined && !isNaN(Number(display_order))
      ? Number(display_order)
      : current.display_order;
    const finalActive = active !== undefined
      ? (active ? 1 : 0)
      : current.active;

    await execute(
      `UPDATE category_filter_tabs
       SET
         label = ?,
         tab_id = ?,
         description = ?,
         keywords = ?,
         display_order = ?,
         active = ?,
         updated_at = NOW(3)
       WHERE id = ?`,
      [cleanLabel, tabId, cleanDescription, cleanKeywords, finalOrder, finalActive, id]
    );

    const updated = await query<RowDataPacket[]>(
      `SELECT * FROM category_filter_tabs WHERE id = ? LIMIT 1`,
      [id]
    );

    // Sync renamed tab_id inside products.attributes.filterCategories so existing assignments remain valid
    if (current.tab_id && tabId !== current.tab_id) {
      try {
        const candidateProducts = await query<RowDataPacket[]>(
          `SELECT id, attributes FROM products
           WHERE attributes IS NOT NULL AND attributes LIKE ?`,
          [`%${current.tab_id}%`]
        );
        for (const prod of candidateProducts || []) {
          try {
            const attrs = JSON.parse(prod.attributes || "{}");
            if (Array.isArray(attrs.filterCategories) && attrs.filterCategories.includes(current.tab_id)) {
              attrs.filterCategories = Array.from(
                new Set(attrs.filterCategories.map((c: string) => (c === current.tab_id ? tabId : c)))
              );
              await execute(
                `UPDATE products
                 SET attributes = ?, updated_at = NOW(3)
                 WHERE id = ?`,
                [JSON.stringify(attrs), prod.id]
              );
            }
          } catch {
            // Skip malformed product attributes JSON
          }
        }
      } catch (syncErr) {
        console.warn("Failed to sync renamed tab ID in product attributes:", syncErr);
      }
    }

    revalidateCategoryPages(current.category_slug);

    return NextResponse.json({
      success: true,
      message: "Category updated successfully",
      tab: updated[0],
    });
  } catch (error: any) {
    console.error("PUT /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to update category" }, { status: 500 });
  }
}

// DELETE /api/admin/category-tabs?id=...
export async function DELETE(req: NextRequest) {
  try {
    const authResult = await requireAdminAuth(req);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json({ success: false, error: "Missing category tab id" }, { status: 400 });
    }

    // Prevent deleting the primary 'all' tab
    const target = await query<RowDataPacket[]>(
      `SELECT tab_id, label, category_slug, category_id FROM category_filter_tabs WHERE id = ?`,
      [id]
    );
    if (!target || target.length === 0) {
      return NextResponse.json({ success: false, error: "Subcategory not found" }, { status: 404 });
    }
    const tabRecord = target[0];
    if (tabRecord?.tab_id === "all") {
      return NextResponse.json({ success: false, error: 'Cannot delete the default "All Items" tab' }, { status: 400 });
    }

    await execute(`DELETE FROM category_filter_tabs WHERE id = ?`, [id]);

    // Safely unlink the deleted subcategory tag from associated products WITHOUT deleting any products
    let unlinkedProductCount = 0;
    try {
      const targetTabId = String(tabRecord.tab_id || "").toLowerCase().trim();
      const targetLabel = String(tabRecord.label || "").toLowerCase().trim();
      const targetLabelSlug = targetLabel.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
      const keysToRemove = new Set([targetTabId, targetLabel, targetLabelSlug].filter(Boolean));

      if (keysToRemove.size > 0) {
        const candidateProducts = await query<RowDataPacket[]>(
          `SELECT id, attributes FROM products
           WHERE attributes IS NOT NULL
             AND (
               LOWER(attributes) LIKE LOWER(?)
               OR LOWER(attributes) LIKE LOWER(?)
             )`,
          [`%${targetTabId}%`, `%${targetLabel}%`]
        );
        for (const prod of candidateProducts || []) {
          try {
            const attrs = JSON.parse(prod.attributes || "{}");
            if (Array.isArray(attrs.filterCategories)) {
              const filtered = attrs.filterCategories.filter((fc: string) => {
                const norm = String(fc || "").toLowerCase().trim();
                const slugNorm = norm.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
                return !keysToRemove.has(norm) && !keysToRemove.has(slugNorm);
              });
              if (filtered.length !== attrs.filterCategories.length) {
                attrs.filterCategories = filtered;
                await execute(
                  `UPDATE products
                   SET attributes = ?, updated_at = NOW(3)
                   WHERE id = ?`,
                  [JSON.stringify(attrs), prod.id]
                );
                unlinkedProductCount += 1;
              }
            }
          } catch {
            // Skip malformed product attributes JSON
          }
        }
      }
    } catch (unlinkErr) {
      console.warn("Non-blocking cleanup error unlinking deleted subcategory from products:", unlinkErr);
    }

    revalidateCategoryPages(tabRecord?.category_slug);

    return NextResponse.json({
      success: true,
      unlinkedProductCount,
      message: unlinkedProductCount > 0
        ? `Subcategory "${tabRecord.label}" deleted safely (${unlinkedProductCount} associated product(s) kept intact under their main category).`
        : `Subcategory "${tabRecord.label}" deleted successfully.`,
    });
  } catch (error: any) {
    console.error("DELETE /api/admin/category-tabs error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to delete category" }, { status: 500 });
  }
}
