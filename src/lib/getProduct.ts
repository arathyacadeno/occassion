import {
  getProductBySlug,
  getFlowerBouquets,
  getFlowerBaskets,
  getProductsByCategory,
  getAllProducts,
  Product,
} from "@/data/catalog";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";
import {
  calculateTableDecorHeightPrice,
  resolveTableDecorHeightConfig,
} from "@/lib/customOptions";

export function mapDbToProduct(dbProduct: any): Product {
  let images: string[] = [];
  try {
    images = JSON.parse(dbProduct.images || "[]");
  } catch {
    images = dbProduct.images ? [dbProduct.images] : [];
  }
  if (!images.length) {
    images = [];
  }

  let attrs: Record<string, any> = {};
  try {
    attrs = typeof dbProduct.attributes === "string" ? JSON.parse(dbProduct.attributes || "{}") : (dbProduct.attributes || {});
  } catch {
    attrs = {};
  }

  let offers: string[] = [];
  try {
    offers = JSON.parse(dbProduct.offers || "[]");
  } catch {
    offers = [];
  }
  if (!offers.length) {
    offers = ["10% off on your first order with code WELCOME10"];
  }

  let includes: string[] = [];
  try {
    includes = JSON.parse(dbProduct.includes || "[]");
  } catch {
    includes = [];
  }
  if (!includes.length) {
    includes = ["Fresh Flowers", "Eco-friendly hydration wrap", "Greeting card"];
  }

  let category: Product["category"] = "flower";
  const catSlug = (dbProduct.category_slug || dbProduct.category_id || "").toLowerCase();
  if (catSlug.includes("cake")) category = "cakes";
  else if (catSlug.includes("table")) category = "table-decor";
  else if (catSlug.includes("wreath")) category = "wreaths";
  else if (catSlug.includes("special") || catSlug.includes("occ")) category = "special-occasions";

  let basketType: Product["basketType"] = undefined;
  const nameAndDesc = `${dbProduct.name || ""} ${dbProduct.description || ""}`.toLowerCase();
  if (nameAndDesc.includes("cane") || nameAndDesc.includes("wicker")) basketType = "cane";
  else if (nameAndDesc.includes("bamboo")) basketType = "bamboo";
  else if (nameAndDesc.includes("container") || nameAndDesc.includes("conatiner")) basketType = "container";

  const additionalCategoryIds = Array.isArray(attrs?.additionalCategoryIds)
    ? attrs.additionalCategoryIds.map((c: any) => String(c).trim()).filter(Boolean)
    : [];
  const filterCategories = Array.isArray(attrs?.filterCategories)
    ? attrs.filterCategories.map((c: any) => String(c).trim()).filter(Boolean)
    : [];

  // When a product has 5 images (1 main display + 4 side angle views):
  // images[0] is the primary storefront card image.
  // images.slice(1) are the 4 side-angle views for the product gallery.
  const mainImage = images[0] || "";
  const galleryImages = images.length === 5 ? images.slice(1) : images;

  const basePrice = Number(dbProduct.price) || 999;
  const tdHeightCfg =
    category === "table-decor"
      ? resolveTableDecorHeightConfig({ customOptions: attrs?.customOptions })
      : null;
  const effectivePrice =
    tdHeightCfg && tdHeightCfg.enabled
      ? calculateTableDecorHeightPrice(tdHeightCfg.defaultHeight, tdHeightCfg.pricePerFoot)
      : basePrice;

  return {
    id: dbProduct.id,
    slug: dbProduct.slug || dbProduct.id,
    name: dbProduct.name,
    price: effectivePrice,
    originalPrice: dbProduct.discount_price ? Number(dbProduct.discount_price) : undefined,
    category,
    categoryLabel: dbProduct.category_name || "Flower Bouquet",
    image: mainImage,
    images: galleryImages,
    rating: Number(dbProduct.rating) || 4.9,
    reviewsCount: Number(dbProduct.reviews_count) || 18,
    description: dbProduct.description || "Freshly handpicked flowers arranged with care by Occasions artisans.",
    instructions: dbProduct.instructions ?? "",
    careQuality: attrs?.careQuality ?? dbProduct.care_quality ?? "",
    deliveryInfo: dbProduct.delivery_info ?? dbProduct.deliveryInfo ?? "",
    offers,
    includes,
    badge: dbProduct.badge || undefined,
    shortDescription: dbProduct.short_description || undefined,
    display_order: dbProduct.display_order != null ? Number(dbProduct.display_order) : undefined,
    basketType: dbProduct.basket_type || basketType,
    stock: dbProduct.stock != null ? Number(dbProduct.stock) : undefined,
    additionalCategoryIds,
    filterCategories,
    customOptions: attrs?.customOptions,
    flowerTypeSlug: dbProduct.flower_type_slug || undefined,
    flowerTypeName: dbProduct.flower_type_name || undefined,
  };
}

export async function getProduct(category: string, slug: string): Promise<Product | null> {
  const decodedSlug = decodeURIComponent(slug).trim();

  // 1. Query MariaDB as single source of truth
  try {
    const rows = await query<RowDataPacket[]>(
      `SELECT p.*, c.name AS category_name, c.slug AS category_slug, ft.slug AS flower_type_slug, ft.name AS flower_type_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN flower_types ft ON p.flower_type_id = ft.id
       WHERE p.slug = ? OR p.id = ?
       ORDER BY
         CASE
           WHEN p.id = ? THEN 0
           WHEN p.slug = ? AND p.id NOT LIKE 'addon-%' THEN 1
           WHEN p.id NOT LIKE 'addon-%' THEN 2
           ELSE 3
         END ASC,
         p.id ASC
       LIMIT 1`,
      [decodedSlug, decodedSlug, decodedSlug, decodedSlug]
    );
    if (rows && rows.length > 0) {
      return mapDbToProduct(rows[0]);
    }
  } catch (e) {
    console.error("MariaDB product lookup error:", e);
  }

  // 2. Fall back to static catalog
  const catalogProduct =
    getProductBySlug(category, decodedSlug) ||
    getProductBySlug("flower", decodedSlug) ||
    getProductBySlug("special-occasions", decodedSlug) ||
    getProductBySlug("cakes", decodedSlug) ||
    getProductBySlug("table-decor", decodedSlug) ||
    getProductBySlug("wreaths", decodedSlug);

  if (catalogProduct) return catalogProduct;

  return null;
}

function singleCategoryMatchesType(rawCategoryId: string, categoryType: string): boolean {
  const cat = (rawCategoryId || "").toLowerCase().trim().replace(/^cat-/, "");
  if (!cat) return false;

  if (categoryType === "flower-bouquets" || categoryType === "bouquets") {
    return cat === "flower-bouquet" || cat === "flower-bouquets" || cat === "bouquet" || cat === "bouquets";
  }
  if (categoryType === "flower-baskets" || categoryType === "baskets") {
    return cat === "flower-basket" || cat === "flower-baskets" || cat === "basket" || cat === "baskets";
  }
  if (categoryType === "cakes") {
    return cat === "cakes" || cat === "cake";
  }
  if (categoryType === "table-decor") {
    return cat === "table-decor" || cat === "decor" || cat === "table-decorations";
  }
  if (categoryType === "wreaths") {
    return cat === "wreath" || cat === "wreaths";
  }
  if (categoryType === "special-occasions") {
    return cat.includes("occ") || cat === "special-occasions";
  }
  const cleanType = categoryType.toLowerCase().trim().replace(/^cat-/, "");
  return cat === cleanType;
}

function rowMatchesCategoryType(row: any, categoryType: string): boolean {
  if (singleCategoryMatchesType(row.category_id, categoryType)) return true;

  let attrs: Record<string, any> = {};
  try {
    attrs = typeof row.attributes === "string" ? JSON.parse(row.attributes || "{}") : (row.attributes || {});
  } catch {
    attrs = {};
  }

  if (Array.isArray(attrs?.additionalCategoryIds)) {
    return attrs.additionalCategoryIds.some((cid: any) =>
      singleCategoryMatchesType(String(cid || ""), categoryType)
    );
  }
  return false;
}

export async function getStorefrontCategoryProducts(categoryType: string): Promise<Product[]> {
  // 1. Get base curated products (identical to original verified catalog)
  let baseProducts: Product[] = [];
  if (categoryType === "flower-bouquets" || categoryType === "bouquets") {
    baseProducts = getFlowerBouquets();
  } else if (categoryType === "flower-baskets" || categoryType === "baskets") {
    baseProducts = getFlowerBaskets();
  } else if (categoryType === "cakes") {
    baseProducts = getProductsByCategory("cakes").filter(
      (p) => !p.id.startsWith("addon-") && !p.slug.startsWith("addon-")
    );
  } else if (categoryType === "table-decor") {
    baseProducts = getProductsByCategory("table-decor");
  } else if (categoryType === "wreaths") {
    baseProducts = getProductsByCategory("wreaths");
  } else if (categoryType === "special-occasions") {
    baseProducts = getProductsByCategory("special-occasions");
  } else {
    baseProducts = getAllProducts();
  }

  // 2. Fetch live published products from MariaDB
  let dbRows: any[] = [];
  let allProductMeta: any[] = [];
  try {
    const [publishedRows, metaRows] = await Promise.all([
      query<RowDataPacket[]>(
        `SELECT p.*, c.name AS category_name, c.slug AS category_slug,
                ft.slug AS flower_type_slug, ft.name AS flower_type_name
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         LEFT JOIN flower_types ft ON p.flower_type_id = ft.id
         WHERE p.active = 1 AND (p.status = 'published' OR p.status IS NULL OR p.status = '')
         ORDER BY p.created_at DESC`
      ),
      query<RowDataPacket[]>("SELECT id, slug, active, status FROM products"),
    ]);
    dbRows = publishedRows;
    allProductMeta = metaRows;
  } catch (e) {
    console.error("MariaDB category products fetch error:", e);
  }

  if (!dbRows || dbRows.length === 0) {
    return baseProducts;
  }

  // Set of all products that exist in database
  const dbExistingIds = new Set<string>();
  const dbExistingSlugs = new Set<string>();
  // Set of products that are inactive or soft-deleted/archived in database
  const dbInactiveIds = new Set<string>();
  const dbInactiveSlugs = new Set<string>();

  for (const m of allProductMeta) {
    if (m.id) {
      dbExistingIds.add(m.id.toLowerCase());
      if (m.active === 0 || m.status === 'archived' || m.status === 'draft') {
        dbInactiveIds.add(m.id.toLowerCase());
      }
    }
    if (m.slug) {
      dbExistingSlugs.add(m.slug.toLowerCase());
      if (m.active === 0 || m.status === 'archived' || m.status === 'draft') {
        dbInactiveSlugs.add(m.slug.toLowerCase());
      }
    }
  }

  // Map of live published DB rows by ID and Slug
  const dbRowById = new Map<string, any>();
  const dbRowBySlug = new Map<string, any>();
  for (const r of dbRows) {
    if (r.id) dbRowById.set(r.id, r);
    if (r.slug) {
      const slugKey = r.slug.toLowerCase();
      // Only set slug map if not already present or if current row is a primary storefront product (not an addon)
      if (!dbRowBySlug.has(slugKey) || (!r.id.startsWith("addon-") && !(r.slug || "").startsWith("addon-"))) {
        dbRowBySlug.set(slugKey, r);
      }
    }
  }

  // 3. Update base products with live edits from database
  const updatedBaseProducts: Product[] = [];
  for (const bp of baseProducts) {
    const idKey = (bp.id || "").toLowerCase();
    const slugKey = (bp.slug || "").toLowerCase();

    // If product is marked inactive/archived/draft in DB, exclude it
    if (dbInactiveIds.has(idKey) || dbInactiveSlugs.has(slugKey)) {
      continue;
    }

    // If product was hard-deleted from database by admin (absent from DB records), exclude it
    if (allProductMeta.length > 0 && !dbExistingIds.has(idKey) && !dbExistingSlugs.has(slugKey)) {
      continue;
    }

    const dbMatch = dbRowById.get(bp.id) || dbRowBySlug.get(slugKey);
    if (dbMatch) {
      if (dbMatch.active === 0 || dbMatch.status === "draft" || dbMatch.status === "archived") {
        continue;
      }
      if (dbMatch.category_id && !rowMatchesCategoryType(dbMatch, categoryType)) {
        continue;
      }
      const mapped = mapDbToProduct(dbMatch);
      updatedBaseProducts.push({
        ...bp,
        ...mapped,
        basketType: mapped.basketType || bp.basketType,
        category: bp.category,
      });
    } else {
      updatedBaseProducts.push(bp);
    }
  }

  // Deduplication sets based on updated base products
  const seenIds = new Set(updatedBaseProducts.map((p) => p.id));
  const seenSlugs = new Set(updatedBaseProducts.map((p) => p.slug.toLowerCase()));
  const seenNames = new Set(updatedBaseProducts.map((p) => p.name.trim().toLowerCase()));

  // 4. Merge live database products matching the category
  const newlyCreatedAdminProducts: Product[] = [];

  for (const row of dbRows) {
    // Skip all addon items
    if (row.id.startsWith("addon-") || (row.slug || "").startsWith("addon-")) {
      continue;
    }

    // Skip special occasion items from general bouquets page
    if (row.id.startsWith("occ-") && categoryType !== "special-occasions") {
      continue;
    }

    const matchesCategory = rowMatchesCategoryType(row, categoryType);

    if (!matchesCategory) {
      continue;
    }

    const mapped = mapDbToProduct(row);
    const normName = row.name.trim().toLowerCase();
    const normSlug = (row.slug || "").trim().toLowerCase();

    if (
      seenIds.has(row.id) ||
      seenSlugs.has(normSlug) ||
      seenNames.has(normName)
    ) {
      continue;
    }

    seenIds.add(row.id);
    seenSlugs.add(normSlug);
    seenNames.add(normName);
    newlyCreatedAdminProducts.push(mapped);
  }

  // Combined product list with final-pass strict deduplication
  const combined = [...newlyCreatedAdminProducts, ...updatedBaseProducts];
  const finalIds = new Set<string>();
  const finalSlugs = new Set<string>();
  const finalNames = new Set<string>();
  const dedupedProducts: Product[] = [];

  for (const p of combined) {
    const idKey = (p.id || "").toLowerCase();
    const slugKey = (p.slug || "").trim().toLowerCase();
    const nameKey = (p.name || "").trim().toLowerCase();

    if (finalIds.has(idKey) || finalSlugs.has(slugKey) || finalNames.has(nameKey)) {
      continue;
    }

    finalIds.add(idKey);
    finalSlugs.add(slugKey);
    finalNames.add(nameKey);
    dedupedProducts.push(p);
  }

  // Sort storefront products by custom display_order (if set), preserving natural ordering otherwise
  dedupedProducts.sort((a, b) => {
    const orderA = a.display_order != null && a.display_order > 0 ? a.display_order : 999999;
    const orderB = b.display_order != null && b.display_order > 0 ? b.display_order : 999999;
    if (orderA !== orderB) return orderA - orderB;
    return 0;
  });

  if (categoryType === "flower-bouquets" || categoryType === "bouquets") {
    const lastProductIndex = dedupedProducts.findIndex(
      (product) =>
        product.id === "bouquet-pink-roses-purple-orchids" ||
        product.slug === "pink-roses-purple-orchids-bouquet"
    );
    if (lastProductIndex !== -1) {
      dedupedProducts.push(dedupedProducts.splice(lastProductIndex, 1)[0]);
    }
  }

  return dedupedProducts;
}

export async function getSimilarStorefrontProducts(product: Product): Promise<Product[]> {
  if (!product) return [];

  const isCake = product.category === "cakes" || product.id.startsWith("cake-");
  const isWreath =
    product.category === "wreaths" ||
    product.id.startsWith("wreath-") ||
    product.slug?.includes("wreath") ||
    product.name.toLowerCase().includes("wreath");
  const isTableDecor =
    product.category === "table-decor" ||
    product.id.startsWith("table-decor-") ||
    product.id.startsWith("table-") ||
    product.slug?.includes("table-decor") ||
    product.name.toLowerCase().includes("table decor") ||
    product.name.toLowerCase().includes("centerpiece");
  const isBasket =
    product.category === "flower" &&
    (product.basketType !== undefined ||
      product.id.startsWith("flower-basket-") ||
      product.id === "flower-9" ||
      product.id === "flower-10" ||
      product.slug?.toLowerCase().includes("basket") ||
      product.name?.toLowerCase().includes("basket") ||
      product.slug?.toLowerCase().includes("container") ||
      product.name?.toLowerCase().includes("container"));

  const categoryType = isCake
    ? "cakes"
    : isWreath
    ? "wreaths"
    : isTableDecor
    ? "table-decor"
    : isBasket
    ? "flower-baskets"
    : product.category === "special-occasions"
    ? "special-occasions"
    : "flower-bouquets";

  const list = await getStorefrontCategoryProducts(categoryType);
  return list
    .filter((p) => p.id !== product.id && p.slug !== product.slug)
    .slice(0, 10);
}
