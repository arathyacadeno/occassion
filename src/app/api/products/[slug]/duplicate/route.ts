import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { query, execute } from "@/lib/db/mysql";
import { requireAdminAuth } from "@/lib/auth/jwt";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ slug: string }> }
) {
  try {
    const authResult = await requireAdminAuth(request);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const { slug } = await params;
    let existing = await query<RowDataPacket[]>(
      "SELECT * FROM products WHERE id = ? LIMIT 1",
      [slug]
    );
    if (!existing || existing.length === 0) {
      existing = await query<RowDataPacket[]>(
        "SELECT * FROM products WHERE slug = ? LIMIT 1",
        [slug]
      );
    }
    if (!existing || existing.length === 0) {
      return NextResponse.json({ success: false, error: "Product not found" }, { status: 404 });
    }
    const product = existing[0];

    const now = new Date().toISOString().slice(0, 23).replace("T", " ");

    // Generate unique slug in MariaDB
    let baseSlug = `${product.slug}-copy`;
    let newSlug = baseSlug;
    let counter = 1;
    while (true) {
      const slugCheck = await query<RowDataPacket[]>(
        "SELECT id FROM products WHERE slug = ? LIMIT 1",
        [newSlug]
      );
      if (!slugCheck || slugCheck.length === 0) break;
      counter++;
      newSlug = `${baseSlug}-${counter}`;
    }

    const newId = `prod_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`;
    const newName = `${product.name} (Copy)`;
    const newSku = product.sku ? `${product.sku}-COPY-${Date.now().toString().slice(-4)}` : `SKU-${Date.now().toString().slice(-6)}`;

    await execute(
      `INSERT INTO products (
         id, name, slug, description, short_description, images, price, discount_price,
         stock, low_stock_threshold, sku, category_id, flower_type_id, occasion_id,
         featured, active, rating, reviews_count, delivery_info,
         offers, includes, badge, type, status, tags, seo_title, seo_description,
         attributes, created_at, updated_at
       ) VALUES (
         ?, ?, ?, ?, ?,
         ?, ?, ?,
         ?, ?, ?, ?,
         ?, ?, 0, 1, ?,
         ?, ?, ?,
         ?, ?, ?,
         'draft', ?, ?, ?,
         ?, ?, ?
       )`,
      [
        newId,
        newName,
        newSlug,
        product.description || "",
        product.short_description || "",
        product.images || "[]",
        product.price,
        product.discount_price,
        product.stock,
        product.low_stock_threshold ?? 5,
        newSku,
        product.category_id,
        product.flower_type_id,
        product.occasion_id,
        product.rating ?? 5.0,
        product.reviews_count ?? 0,
        product.delivery_info || "",
        product.offers || "[]",
        product.includes || "[]",
        product.badge || null,
        product.type || "flower",
        product.tags || "[]",
        product.seo_title || "",
        product.seo_description || "",
        product.attributes || "{}",
        now,
        now,
      ]
    );

    return NextResponse.json({
      success: true,
      message: "Product duplicated successfully as draft",
      product: {
        id: newId,
        slug: newSlug,
        name: newName,
        sku: newSku,
        status: "draft",
      },
    });
  } catch (error: any) {
    console.error("Product duplicate error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to duplicate product" },
      { status: 500 }
    );
  }
}
