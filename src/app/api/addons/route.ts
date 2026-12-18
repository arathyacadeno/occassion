import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2/promise";
import { query } from "@/lib/db/mysql";
import { ADDON_PRODUCTS, AddonProduct } from "@/data/addons";

export const dynamic = "force-dynamic";
export const revalidate = 0;
export const fetchCache = "force-no-store";

const PREFERRED_CATEGORY_ORDER = [
  "All",
  "Flower Bouquets",
  "Flower Baskets",
  "Cakes",
  "Chocolates",
  "Soft Toys",
];

function fallbackDetermineCategory(row: any): "Cakes" | "Flower Bouquets" | "Flower Baskets" | "Chocolates" | "Soft Toys" {
  const nameLower = (row.name || "").toLowerCase();
  const typeLower = (row.type || "").toLowerCase();
  const idLower = (row.id || "").toLowerCase();

  // 1. Cakes (MUST be checked before chocolates, because chocolate cakes are cakes!)
  if (typeLower === "cake" || nameLower.includes("cake") || nameLower.includes("pastry") || idLower.includes("cake")) {
    return "Cakes";
  }

  // 2. Soft Toys
  if (
    nameLower.includes("teddy") ||
    nameLower.includes("bear") ||
    nameLower.includes("plush") ||
    nameLower.includes("toy")
  ) {
    return "Soft Toys";
  }

  // 3. Chocolates & Treats (Snickers, Dairy Milk, 5 Star, Kitkat, Ferrero, etc.)
  if (
    nameLower.includes("chocolate") ||
    nameLower.includes("snickers") ||
    nameLower.includes("snikcers") ||
    nameLower.includes("kitkat") ||
    nameLower.includes("ferrero") ||
    nameLower.includes("cadbury") ||
    nameLower.includes("dairy milk") ||
    nameLower.includes("diary milk") ||
    nameLower.includes("silk") ||
    nameLower.includes("5 star") ||
    nameLower.includes("5star") ||
    nameLower.includes("kisses") ||
    nameLower.includes("hershey") ||
    nameLower.includes("toblerone") ||
    nameLower.includes("bournville") ||
    nameLower.includes("temptations") ||
    nameLower.includes("roast almond") ||
    nameLower.includes("fruit & nut") ||
    nameLower.includes("fruit and nut") ||
    nameLower.includes("fruit n nut") ||
    nameLower.includes("galaxy")
  ) {
    return "Chocolates";
  }

  // Flower Bouquets
  if (
    typeLower === "flower" ||
    nameLower.includes("bouquet") ||
    nameLower.includes("roses") ||
    nameLower.includes("carnation") ||
    nameLower.includes("lily") ||
    nameLower.includes("sunflower")
  ) {
    return "Flower Bouquets";
  }

  // Flower Baskets
  if (typeLower === "basket" || nameLower.includes("basket") || nameLower.includes("cane")) {
    return "Flower Baskets";
  }

  // Default for gifts/snacks is Chocolates
  return "Chocolates";
}

function extractFirstImage(rawImages: any, fallback: string): string {
  if (!rawImages) return fallback;
  try {
    const parsed = typeof rawImages === "string" ? JSON.parse(rawImages) : rawImages;
    if (Array.isArray(parsed) && parsed.length > 0 && parsed[0]) {
      return parsed[0];
    }
  } catch {
    if (typeof rawImages === "string" && rawImages.trim()) {
      return rawImages.trim();
    }
  }
  return fallback;
}

export async function GET() {
  try {
    let dbRows: any[] = [];
    let mainRows: any[] = [];
    try {
      const [addonRes, mainRes] = await Promise.all([
        query<RowDataPacket[]>(
          `SELECT p.id, p.name, p.slug, p.price, p.discount_price, p.images, p.type,
                  p.addon_category, p.category_id, p.active, p.status, p.description, p.created_at,
                  c.name AS category_name, c.slug AS category_slug
           FROM products p
           LEFT JOIN categories c ON p.category_id = c.id
           WHERE (
             p.category_id = 'cat-addons'
             OR p.category_id = 'addons'
             OR LOWER(COALESCE(c.slug, '')) = 'addons'
             OR LOWER(COALESCE(c.name, '')) = 'add-ons'
             OR LOWER(COALESCE(c.name, '')) = 'addons'
             OR p.id LIKE 'addon-%'
             OR p.slug LIKE 'addon-%'
           )
           AND p.active = 1
           AND (p.status = 'published' OR p.status IS NULL OR p.status = '')
           ORDER BY p.created_at DESC`
        ),
        query<RowDataPacket[]>(
          `SELECT id, slug, name, price, images, active, status
           FROM products
           WHERE id NOT LIKE 'addon-%'
             AND (slug IS NULL OR slug NOT LIKE 'addon-%')
             AND (category_id IS NULL OR category_id != 'cat-addons')`
        ),
      ]);
      dbRows = addonRes || [];
      mainRows = mainRes || [];
    } catch (dbError) {
      console.error("MariaDB addons query error:", dbError);
    }

    const mainById = new Map<string, any>();
    const mainBySlug = new Map<string, any>();
    for (const m of mainRows) {
      if (m.id) mainById.set(String(m.id).toLowerCase(), m);
      if (m.slug) mainBySlug.set(String(m.slug).toLowerCase(), m);
    }

    // If database returned active items, use database as SINGLE SOURCE OF TRUTH
    // (Never resurrect deleted items by merging with static ADDON_PRODUCTS)
    let addonsList: AddonProduct[] = [];

    if (dbRows && dbRows.length > 0) {
      const defaultFallbackImg = "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647340/occasions/products/addons/addons-bournville.jpg";
      const mappedList: Array<AddonProduct | null> = dbRows.map((row: any) => {
        const strippedId = String(row.id || "").replace(/^addon-/, "").toLowerCase();
        const strippedSlug = String(row.slug || "").replace(/^addon-/, "").toLowerCase();
        const pairedMain =
          mainById.get(strippedId) ||
          mainBySlug.get(strippedSlug) ||
          mainBySlug.get(strippedId);

        // If paired main product was archived/unpublished, exclude the addon mirror too
        if (pairedMain && (pairedMain.active === 0 || pairedMain.status === "archived" || pairedMain.status === "draft")) {
          return null;
        }

        const effectiveName = pairedMain?.name || row.name;
        const effectivePrice = pairedMain ? Number(pairedMain.price) || 0 : Number(row.price) || 0;
        const image = extractFirstImage(
          pairedMain?.images || row.images,
          defaultFallbackImg
        );

        // Determine category (fallback if empty)
        let category =
          row.addon_category && typeof row.addon_category === "string" && row.addon_category.trim()
            ? (row.addon_category.trim() as any)
            : fallbackDetermineCategory({ ...row, name: effectiveName });

        // Strict enforcement: Cakes must NEVER be categorized as Chocolates
        const rowName = (effectiveName || "").toLowerCase();
        const rowType = (row.type || "").toLowerCase();
        const rowId = (row.id || "").toLowerCase();
        if (rowType === "cake" || rowName.includes("cake") || rowName.includes("pastry") || rowId.includes("cake")) {
          category = "Cakes";
        }

        const cleanSlug = (row.slug || row.id || "").replace(/^\//, "");

        return {
          id: row.id,
          name: effectiveName,
          price: effectivePrice,
          image,
          category,
          href: `/special-occasions/${cleanSlug}`,
          sectionHref: "/special-occasions",
        };
      });
      addonsList = mappedList.filter((item): item is AddonProduct => item !== null);
    } else {
      // Fallback only if database connection failed or table is completely empty
      addonsList = ADDON_PRODUCTS;
    }

    // Compute dynamic categories present in the active addons
    const distinctCategories = Array.from(
      new Set(addonsList.map((item) => item.category).filter(Boolean))
    );

    distinctCategories.sort((a, b) => {
      const idxA = PREFERRED_CATEGORY_ORDER.indexOf(a);
      const idxB = PREFERRED_CATEGORY_ORDER.indexOf(b);
      if (idxA !== -1 && idxB !== -1) return idxA - idxB;
      if (idxA !== -1) return -1;
      if (idxB !== -1) return 1;
      return a.localeCompare(b);
    });

    const categories = ["All", ...distinctCategories];

    return NextResponse.json(
      {
        success: true,
        categories,
        addons: addonsList,
        count: addonsList.length,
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
    console.error("GET /api/addons error:", error);
    return NextResponse.json(
      {
        success: true,
        categories: PREFERRED_CATEGORY_ORDER,
        addons: ADDON_PRODUCTS,
        count: ADDON_PRODUCTS.length,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  }
}


