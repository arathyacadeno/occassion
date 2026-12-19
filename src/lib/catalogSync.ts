import { CATALOG_PRODUCTS } from "../data/catalog";
import { query, execute } from "./db/mysql";
import type { RowDataPacket } from "mysql2";

let lastSyncTimestamp = 0;
const SYNC_INTERVAL_MS = 5 * 60 * 1000; // 5 minutes

export async function syncMissingCatalogProducts(force = false): Promise<number> {
  const nowMs = Date.now();
  if (!force && nowMs - lastSyncTimestamp < SYNC_INTERVAL_MS) {
    return 0;
  }
  lastSyncTimestamp = nowMs;

  try {
    const existingRows = await query<RowDataPacket[]>(`SELECT id, slug FROM products`);
    const existingIds = new Set(existingRows.map((r: any) => r.id));
    const existingSlugs = new Set(existingRows.map((r: any) => (r.slug || "").toLowerCase()));

    const toInsert = CATALOG_PRODUCTS.filter(
      (p) => !existingIds.has(p.id) && !existingSlugs.has(p.slug.toLowerCase())
    );

    if (toInsert.length === 0) {
      return 0;
    }

    let insertedCount = 0;

    for (const p of toInsert) {
      const lowerName = (p.name || "").toLowerCase();
      const lowerSlug = (p.slug || "").toLowerCase();
      let categoryId = "cat-flower-bouquet";
      let type = "flower";

      if (p.category === "wreaths" || lowerName.includes("wreath") || lowerSlug.includes("wreath")) {
        categoryId = "cat-wreath";
        type = "wreath";
      } else if (
        p.category === "table-decor" ||
        lowerName.includes("centerpiece") ||
        lowerName.includes("candelabra") ||
        lowerName.includes("arch") ||
        lowerName.includes("aisle") ||
        lowerName.includes("garland") ||
        p.id === "hl-2" || p.id === "hl-3" || p.id === "hl-8" || p.id === "occ-3" || p.id === "occ-8"
      ) {
        categoryId = "cat-table-decor";
        type = "decor";
      } else if (p.category === "cakes" || lowerName.includes("cake") || lowerSlug.includes("cake") || p.id === "hl-4" || p.id === "hl-7") {
        categoryId = "cat-cakes";
        type = "cake";
      } else if ((p.category as string) === "flower-basket" || p.basketType !== undefined || lowerName.includes("basket") || lowerSlug.includes("basket") || p.id === "hl-5" || p.id === "occ-5") {
        categoryId = "cat-flower-basket";
        type = "basket";
      } else if (
        p.id.startsWith("addon-") ||
        (p as any).category === "addons" ||
        lowerName.includes("hamper") ||
        lowerName.includes("gift set") ||
        lowerName.includes("gift box") ||
        p.id === "occ-1" || p.id === "occ-2" || p.id === "occ-4" || p.id === "occ-6" || p.id === "occ-7"
      ) {
        categoryId = "cat-addons";
        type = "general";
      }

      // Flower type inference
      let flowerTypeId: string | null = null;
      const lower = (p.name + " " + (p.description || "")).toLowerCase();
      if (lower.includes("chrysanthemum")) flowerTypeId = "ft-chrysanthemums";
      else if (lower.includes("rose")) flowerTypeId = "ft-roses";
      else if (lower.includes("lil")) flowerTypeId = "ft-lilies";
      else if (lower.includes("carnation")) flowerTypeId = "ft-carnations";
      else if (lower.includes("gerbera")) flowerTypeId = "ft-gerberas";
      else if (lower.includes("orchid")) flowerTypeId = "ft-orchids";
      else if (lower.includes("sunflower")) flowerTypeId = "ft-sunflowers";
      else if (lower.includes("gladiolus")) flowerTypeId = "ft-gladiolus";
      else if (lower.includes("heliconia")) flowerTypeId = "ft-heliconia";
      else if (lower.includes("rajnigandha") || lower.includes("tuberose")) flowerTypeId = "ft-rajnigandha";

      const allImages: string[] = [];
      if (p.image) allImages.push(p.image);
      if (Array.isArray(p.images)) {
        for (const img of p.images) {
          if (img && !allImages.includes(img)) allImages.push(img);
        }
      }
      if (allImages.length === 0) {
        allImages.push(
          "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg"
        );
      }

      const sku = (p as any).sku || `SKU-${p.id.toUpperCase().replace(/[^A-Z0-9]+/g, "-")}`;
      const instructions =
        p.instructions ||
        (type === "wreath"
          ? "Keep foliage and floral foam hydrated with fresh water misting daily. Place away from direct sunlight or intense heat."
          : type === "cake"
          ? "Store in a cool and dry place. Keep refrigerated until serving."
          : "Trim stems at a 45-degree angle before placing in fresh water. Change water daily.");

      const deliveryInfo =
        p.deliveryInfo ||
        (type === "wreath"
          ? "Respectful, punctual priority delivery directly to memorial service, chapel, or family home in and around Calicut."
          : "Same-day Calicut express delivery available");

      try {
        const res = await execute(
          `INSERT IGNORE INTO products (
            id, name, slug, description, instructions, images, price, discount_price,
            stock, low_stock_threshold, sku, category_id, flower_type_id, occasion_id,
            featured, active, rating, reviews_count, delivery_info,
            offers, includes, badge, type, status, tags, seo_title, seo_description,
            attributes, addon_category, created_at, updated_at
          ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, 5, ?, ?, ?, ?, ?, 1, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(3), NOW(3)
          )`,
          [
            p.id,
            p.name,
            p.slug,
            p.description || "",
            instructions,
            JSON.stringify(allImages),
            Number(p.price) || 999,
            p.originalPrice ? Number(p.originalPrice) : null,
            p.stock !== undefined ? Number(p.stock) : 45,
            sku,
            categoryId,
            flowerTypeId,
            "occ-birthday",
            p.badge ? 1 : 0,
            Number(p.rating) || 4.9,
            Number(p.reviewsCount) || 20,
            deliveryInfo,
            JSON.stringify(p.offers || []),
            JSON.stringify(p.includes || []),
            p.badge || null,
            type,
            "published",
            JSON.stringify([]),
            p.name,
            p.description || "",
            JSON.stringify({}),
            p.id.startsWith("addon-") ? "Chocolates" : null,
          ]
        );
        if (res.affectedRows > 0) {
          insertedCount++;
        }
      } catch (insertErr) {
        console.error(`Error syncing product ${p.id}:`, insertErr);
      }
    }

    return insertedCount;
  } catch (error) {
    console.error("Failed to sync catalog products with MariaDB:", error);
    return 0;
  }
}
