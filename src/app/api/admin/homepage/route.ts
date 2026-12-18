import { NextRequest, NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export const dynamic = "force-dynamic";

// GET /api/admin/homepage: Return all banners, sections, categories, and products for selector
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const banners = await query<RowDataPacket[]>(
      `SELECT * FROM homepage_banners
       ORDER BY display_order ASC, created_at DESC`
    );

    const sections = await query<RowDataPacket[]>(
      `SELECT * FROM homepage_sections
       ORDER BY display_order ASC`
    );

    const categories = await query<RowDataPacket[]>(
      `SELECT id, name, slug, image FROM categories ORDER BY display_order ASC, name ASC`
    );

    const products = await query<RowDataPacket[]>(
      `SELECT id, name, slug, price, images, category_id, active FROM products
       WHERE active = 1
       ORDER BY name ASC`
    );

    return NextResponse.json({
      success: true,
      banners: banners || [],
      sections: sections || [],
      categories: categories || [],
      products: products || [],
    });
  } catch (err: any) {
    console.error("GET /api/admin/homepage error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to load homepage data" },
      { status: 500 }
    );
  }
}

// POST /api/admin/homepage: Create new banner
export async function POST(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const {
      type = "hero",
      title = "",
      subtitle = "",
      button_text = "Shop Now",
      button_link = "/flower-bouquets",
      desktop_image,
      mobile_image,
      badge = "",
      active = 1,
      display_order = 0,
    } = body;

    if (!desktop_image) {
      return NextResponse.json(
        { success: false, error: "Desktop image is required for banner" },
        { status: 400 }
      );
    }

    const id = `banner-${Date.now()}`;
    const now = new Date().toISOString();

    await execute(
      `INSERT INTO homepage_banners (
        id, type, title, subtitle, button_text, button_link, desktop_image, mobile_image, badge, active, display_order, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
      )`,
      [
        id,
        type,
        title,
        subtitle,
        button_text,
        button_link,
        desktop_image,
        mobile_image || desktop_image,
        badge,
        active ? 1 : 0,
        Number(display_order) || 0,
        now,
        now,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Banner created successfully",
      banner: { id, type, title, subtitle, desktop_image, active, display_order },
    });
  } catch (err: any) {
    console.error("POST /api/admin/homepage error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create banner" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/homepage: Update banner or update section
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { action, banner, section } = body;
    const now = new Date().toISOString();

    if (action === "update_banner" && banner) {
      await execute(
        `UPDATE homepage_banners SET
           type = ?,
           title = ?,
           subtitle = ?,
           button_text = ?,
           button_link = ?,
           desktop_image = ?,
           mobile_image = ?,
           badge = ?,
           active = ?,
           display_order = ?,
           updated_at = ?
         WHERE id = ?`,
        [
          banner.type,
          banner.title,
          banner.subtitle,
          banner.button_text,
          banner.button_link,
          banner.desktop_image,
          banner.mobile_image || banner.desktop_image,
          banner.badge || "",
          banner.active ? 1 : 0,
          Number(banner.display_order) || 0,
          now,
          banner.id,
        ]
      );

      return NextResponse.json({ success: true, message: "Banner updated successfully" });
    }

    if (action === "update_section" && section) {
      const productIdsJson = typeof section.product_ids === "string" 
        ? section.product_ids 
        : JSON.stringify(section.product_ids || []);

      await execute(
        `INSERT INTO homepage_sections (\`key\`, title, subtitle, product_ids, active, display_order, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           title = VALUES(title),
           subtitle = VALUES(subtitle),
           product_ids = VALUES(product_ids),
           active = VALUES(active),
           display_order = VALUES(display_order),
           updated_at = VALUES(updated_at)`,
        [
          section.key,
          section.title,
          section.subtitle,
          productIdsJson,
          section.active ? 1 : 0,
          Number(section.display_order) || 0,
          now,
        ]
      );

      return NextResponse.json({ success: true, message: "Homepage section updated successfully" });
    }

    return NextResponse.json(
      { success: false, error: "Invalid action or missing payload" },
      { status: 400 }
    );
  } catch (err: any) {
    console.error("PUT /api/admin/homepage error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update homepage content" },
      { status: 500 }
    );
  }
}

// DELETE /api/admin/homepage?id=...
export async function DELETE(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const id = searchParams.get("id");

    if (!id) {
      return NextResponse.json(
        { success: false, error: "Banner ID is required" },
        { status: 400 }
      );
    }

    await execute(`DELETE FROM homepage_banners WHERE id = ?`, [id]);

    return NextResponse.json({
      success: true,
      message: "Banner deleted successfully",
    });
  } catch (err: any) {
    console.error("DELETE /api/admin/homepage error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to delete banner" },
      { status: 500 }
    );
  }
}
