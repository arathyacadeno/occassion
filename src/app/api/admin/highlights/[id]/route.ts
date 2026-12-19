import { NextRequest, NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

// GET /api/admin/highlights/[id]: Get full highlight details with gallery
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(req);
    const isProd = process.env.NODE_ENV === "production";
    if ((!auth || auth.role !== "admin") && isProd) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403, headers: NO_CACHE_HEADERS }
      );
    }

    const { id } = await params;
    const cleanId = (id || "").trim();

    const rows = await query<RowDataPacket[]>(
      `SELECT * FROM highlights
       WHERE id = ? OR slug = ?
       LIMIT 1`,
      [cleanId, cleanId]
    );

    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, error: "Highlight not found" },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    const h = rows[0];
    const gallery = await query<RowDataPacket[]>(
      `SELECT * FROM highlight_gallery_images
       WHERE highlight_id = ?
       ORDER BY display_order ASC, created_at ASC`,
      [h.id]
    );

    let parsedFeatures = [];
    try {
      parsedFeatures = typeof h.features === "string" ? JSON.parse(h.features) : (h.features || []);
    } catch {
      parsedFeatures = [];
    }

    const formattedGallery = (gallery || []).map((g: any) => ({
      ...g,
      price: Number(g.price) || 0,
      display_order: Number(g.display_order) || 1,
    }));

    return NextResponse.json(
      {
        success: true,
        highlight: {
          ...h,
          starting_price: Number(h.starting_price) || 0,
          features: parsedFeatures,
          gallery_count: formattedGallery.length,
          gallery: formattedGallery,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("GET /api/admin/highlights/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to fetch highlight" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

// PUT /api/admin/highlights/[id]: Update highlight and sync gallery images
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(req);
    const isProd = process.env.NODE_ENV === "production";
    if ((!auth || auth.role !== "admin") && isProd) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403, headers: NO_CACHE_HEADERS }
      );
    }

    const { id } = await params;
    const cleanId = (id || "").trim();

    // Verify highlight exists by ID or Slug
    const rows = await query<RowDataPacket[]>(
      `SELECT id FROM highlights WHERE id = ? OR slug = ? LIMIT 1`,
      [cleanId, cleanId]
    );
    if (!rows || rows.length === 0) {
      return NextResponse.json(
        { success: false, error: `Highlight '${cleanId}' not found` },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }
    const highlightId = rows[0].id;

    const body = await req.json();
    const {
      title,
      slug,
      subtitle,
      tag,
      description,
      cover_image,
      starting_price,
      price_display,
      whatsapp_number,
      whatsapp_text,
      call_number,
      call_text,
      guarantee_text,
      features,
      active,
      display_order,
      gallery,
    } = body;

    const numPrice = Number(starting_price);
    const formattedPriceDisplay =
      price_display ||
      (!isNaN(numPrice) && numPrice > 0 ? `₹ ${numPrice.toLocaleString("en-IN")}` : undefined);
    const featuresJson =
      features !== undefined
        ? typeof features === "string"
          ? features
          : JSON.stringify(features || [])
        : undefined;

    const { updatedHighlight, updatedGallery } = await withTransaction(async (conn) => {
      // 1. Update highlight attributes
      await conn.execute(
        `UPDATE highlights SET
           title = COALESCE(?, title),
           slug = COALESCE(?, slug),
           subtitle = COALESCE(?, subtitle),
           tag = COALESCE(?, tag),
           description = COALESCE(?, description),
           cover_image = COALESCE(?, cover_image),
           starting_price = COALESCE(?, starting_price),
           price_display = COALESCE(?, price_display),
           whatsapp_number = COALESCE(?, whatsapp_number),
           whatsapp_text = COALESCE(?, whatsapp_text),
           call_number = COALESCE(?, call_number),
           call_text = COALESCE(?, call_text),
           guarantee_text = COALESCE(?, guarantee_text),
           features = COALESCE(?, features),
           active = COALESCE(?, active),
           display_order = COALESCE(?, display_order),
           updated_at = CURRENT_TIMESTAMP(3)
         WHERE id = ?`,
        [
          title ? title.trim() : null,
          slug ? slug.trim() : null,
          subtitle !== undefined ? subtitle : null,
          tag !== undefined ? tag : null,
          description !== undefined ? description : null,
          cover_image ? cover_image.trim() : null,
          !isNaN(numPrice) ? numPrice : null,
          formattedPriceDisplay || null,
          whatsapp_number !== undefined ? whatsapp_number : null,
          whatsapp_text !== undefined ? whatsapp_text : null,
          call_number !== undefined ? call_number : null,
          call_text !== undefined ? call_text : null,
          guarantee_text !== undefined ? guarantee_text : null,
          featuresJson !== undefined ? featuresJson : null,
          active !== undefined ? (active ? 1 : 0) : null,
          display_order !== undefined ? Number(display_order) : null,
          highlightId,
        ]
      );

      // 2. Sync gallery images if provided
      if (Array.isArray(gallery)) {
        // Delete all existing gallery items for this specific highlight
        await conn.execute(
          `DELETE FROM highlight_gallery_images WHERE highlight_id = ?`,
          [highlightId]
        );

        // Insert updated gallery items with strict sequential ordering
        let order = 1;
        for (const item of gallery) {
          const imgUrl = (item.image_url || item.src || "").trim();
          if (!imgUrl) continue;

          // Generate guaranteed unique persistent ID
          const imgId = `${highlightId}-img-${order}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
          const imgPrice = Number(item.price);
          const itemPrice =
            !isNaN(imgPrice) && imgPrice >= 0 ? imgPrice : !isNaN(numPrice) ? numPrice : 0;

          await conn.execute(
            `INSERT INTO highlight_gallery_images (
              id, highlight_id, image_url, title, alt_text, description, price, display_order, created_at
            ) VALUES (
              ?, ?, ?, ?, ?, ?, ?, ?, CURRENT_TIMESTAMP(3)
            )
            ON DUPLICATE KEY UPDATE
              image_url = VALUES(image_url),
              title = VALUES(title),
              alt_text = VALUES(alt_text),
              description = VALUES(description),
              price = VALUES(price),
              display_order = VALUES(display_order)`,
            [
              imgId,
              highlightId,
              imgUrl,
              item.title || title || "Highlight Image",
              item.alt_text || item.title || title || "Highlight Image",
              item.description || "",
              itemPrice,
              order,
            ]
          );
          order++;
        }
      }

      // 3. Immediately query and return the freshly saved highlight and full gallery from database
      const [uRows] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM highlights WHERE id = ? LIMIT 1`,
        [highlightId]
      );
      const [uGallery] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM highlight_gallery_images
         WHERE highlight_id = ?
         ORDER BY display_order ASC, created_at ASC`,
        [highlightId]
      );

      return {
        updatedHighlight: uRows[0],
        updatedGallery: uGallery,
      };
    });
    const formattedGallery = (updatedGallery || []).map((g: any) => ({
      ...g,
      price: Number(g.price) || 0,
      display_order: Number(g.display_order) || 1,
    }));

    let parsedFeatures = [];
    try {
      parsedFeatures =
        typeof updatedHighlight.features === "string"
          ? JSON.parse(updatedHighlight.features)
          : updatedHighlight.features || [];
    } catch {
      parsedFeatures = [];
    }

    return NextResponse.json(
      {
        success: true,
        message: "Highlight and gallery updated successfully",
        id: highlightId,
        highlight: {
          ...updatedHighlight,
          starting_price: Number(updatedHighlight.starting_price) || 0,
          features: parsedFeatures,
          gallery_count: formattedGallery.length,
          gallery: formattedGallery,
        },
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("PUT /api/admin/highlights/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to update highlight" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}

// DELETE /api/admin/highlights/[id]: Delete highlight and associated gallery
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(req);
    const isProd = process.env.NODE_ENV === "production";
    if ((!auth || auth.role !== "admin") && isProd) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403, headers: NO_CACHE_HEADERS }
      );
    }

    const { id } = await params;
    const cleanId = (id || "").trim();

    const deletedTitle = await withTransaction(async (conn) => {
      const [existing] = await conn.query<RowDataPacket[]>(
        `SELECT id, title FROM highlights
         WHERE id = ? OR slug = ?
         LIMIT 1`,
        [cleanId, cleanId]
      );
      if (!existing || existing.length === 0) {
        return null;
      }
      await conn.execute(`DELETE FROM highlights WHERE id = ?`, [existing[0].id]);
      return existing[0].title;
    });

    if (deletedTitle === null) {
      return NextResponse.json(
        { success: false, error: "Highlight not found" },
        { status: 404, headers: NO_CACHE_HEADERS }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: `Highlight '${deletedTitle}' and its gallery were deleted successfully`,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("DELETE /api/admin/highlights/[id] error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to delete highlight" },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
