import { revalidatePath } from "next/cache";
import type { RowDataPacket } from "mysql2/promise";
import { query, execute } from "@/lib/db/mysql";

export function normalizeCategorySlugForTabs(rawSlug: string): string {
  const s = (rawSlug || "").toLowerCase().trim().replace(/^cat-/, "");
  if (s === "cake" || s === "cakes") return "cakes";
  if (s === "flower-bouquet" || s === "flower-bouquets" || s === "bouquet" || s === "bouquets") {
    return "flower-bouquets";
  }
  if (s === "flower-basket" || s === "flower-baskets" || s === "basket" || s === "baskets") {
    return "flower-baskets";
  }
  if (s === "table-decor" || s === "table-decorations" || s === "decor") {
    return "table-decor";
  }
  if (s === "wreath" || s === "wreaths") {
    return "wreaths";
  }
  return s;
}

export function getCategorySlugVariants(rawSlug?: string | null, rawCategoryId?: string | null) {
  const base = (rawSlug || rawCategoryId || "").toLowerCase().trim().replace(/^cat-/, "");
  const canonical = normalizeCategorySlugForTabs(base);
  const singular = canonical.replace(/s$/, "");
  const plural = canonical.endsWith("s") ? canonical : `${canonical}s`;

  const slugs = Array.from(
    new Set([base, canonical, singular, plural].filter(Boolean))
  );
  const ids = Array.from(
    new Set(
      [
        rawCategoryId || "",
        ...slugs,
        ...slugs.map((s) => `cat-${s}`),
      ].filter(Boolean)
    )
  );

  return { canonical, slugs, ids };
}

export function revalidateStorefrontCategoryPaths(extraSlugs: string[] = []) {
  try {
    const basePaths = [
      "/",
      "/cakes",
      "/flower-bouquets",
      "/flower-baskets",
      "/table-decor",
      "/wreaths",
      "/special-occasions",
    ];
    for (const p of basePaths) {
      revalidatePath(p);
    }
    for (const raw of extraSlugs) {
      const clean = (raw || "").toLowerCase().trim().replace(/^cat-/, "");
      if (!clean) continue;
      revalidatePath(`/category/${clean}`);
      revalidatePath(`/${clean}`);
    }
    revalidatePath("/(storefront)", "layout");
  } catch {
    // Non-blocking outside Next request lifecycle
  }
}

export async function ensureCategoryRecord(params: {
  categoryId?: string | null;
  categoryName?: string | null;
  image?: string | null;
}): Promise<string | null> {
  const rawId = (params.categoryId || "").trim();
  const rawName = (params.categoryName || "").trim();
  if (!rawId && !rawName) return null;

  const cleanSlugFromName = rawName
    ? rawName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "")
    : "";
  const cleanSlug = (rawId ? rawId.replace(/^cat-/, "") : cleanSlugFromName)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (!cleanSlug) return rawId || null;

  const targetId = rawId && rawId.startsWith("cat-") ? rawId : `cat-${cleanSlug}`;
  const displayName =
    rawName ||
    cleanSlug
      .split("-")
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");

  const existing = await query<(RowDataPacket & { id: string })[]>(
    `SELECT id FROM categories
     WHERE id = ?
        OR slug = ?
        OR LOWER(TRIM(name)) = LOWER(TRIM(?))
     LIMIT 1`,
    [targetId, cleanSlug, displayName]
  );

  if (existing && existing.length > 0) {
    return existing[0].id;
  }

  const fallbackImg =
    params.image ||
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg";

  await execute(
    `INSERT IGNORE INTO categories (id, name, slug, description, image, display_order, active)
     VALUES (?, ?, ?, ?, ?, 99, 1)`,
    [targetId, displayName, cleanSlug, `${displayName} collection`, fallbackImg]
  );

  return targetId;
}
