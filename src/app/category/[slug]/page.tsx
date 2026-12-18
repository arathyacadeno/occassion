import React from "react";
import { redirect, notFound } from "next/navigation";
import { Metadata } from "next";
import type { RowDataPacket } from "mysql2/promise";
import CategoryPage from "@/components/CategoryPage";
import { query } from "@/lib/db/mysql";
import { Product } from "@/data/catalog";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { getCategoryFilterTabs } from "@/lib/categoryTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const canonicalUrl = `${SITE_URL}/category/${encodeURIComponent(slug)}`;

  try {
    const cats = await query<RowDataPacket[]>(
      "SELECT * FROM categories WHERE slug = ? OR id = ? OR id = ? LIMIT 1",
      [slug, slug, `cat-${slug}`]
    );
    const category = cats[0];

    if (!category) {
      const formatted = slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
      const title = `${formatted} | Occasions Calicut`;
      const desc = `Explore our exclusive ${formatted} collection handcrafted for your special celebrations with same-day delivery across Calicut and Kozhikode.`;
      return {
        title: title.slice(0, 60),
        description: desc.slice(0, 160),
        alternates: { canonical: canonicalUrl },
        openGraph: { title: title.slice(0, 60), description: desc.slice(0, 160), url: canonicalUrl },
      };
    }

    const title = `${category.name} in Calicut | Occasions`;
    const desc = category.description && category.description.length >= 80
      ? category.description.slice(0, 160)
      : `Explore our handcrafted ${category.name} collection at Occasions Calicut. Fresh blooms and custom gifts delivered same-day in Kozhikode.`;

    return {
      title: title.slice(0, 60),
      description: desc.slice(0, 160),
      alternates: { canonical: canonicalUrl },
      openGraph: { title: title.slice(0, 60), description: desc.slice(0, 160), url: canonicalUrl },
    };
  } catch {
    const formatted = slug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
    const title = `${formatted} | Occasions Calicut`;
    const desc = `Explore our exclusive ${formatted} collection handcrafted for your special celebrations with same-day delivery across Calicut.`;
    return {
      title: title.slice(0, 60),
      description: desc.slice(0, 160),
      alternates: { canonical: canonicalUrl },
      openGraph: { title: title.slice(0, 60), description: desc.slice(0, 160), url: canonicalUrl },
    };
  }
}

export default async function DynamicCategoryPage({ params }: PageProps) {
  const { slug } = await params;
  const cleanSlug = slug.toLowerCase().trim();

  // Redirect canonical routes if matching standard categories
  if (cleanSlug === "flower-bouquet" || cleanSlug === "flower-bouquets" || cleanSlug === "bouquets") {
    redirect("/flower-bouquets");
  }
  if (cleanSlug === "flower-basket" || cleanSlug === "flower-baskets" || cleanSlug === "baskets") {
    redirect("/flower-baskets");
  }
  if (cleanSlug === "cakes" || cleanSlug === "cake") {
    redirect("/cakes");
  }
  if (cleanSlug === "table-decor" || cleanSlug === "table-decorations") {
    redirect("/table-decor");
  }
  if (cleanSlug === "wreath" || cleanSlug === "wreaths") {
    redirect("/wreaths");
  }

  let category: any = null;
  try {
    const cats = await query<RowDataPacket[]>(
      "SELECT * FROM categories WHERE slug = ? OR id = ? OR id = ? LIMIT 1",
      [cleanSlug, cleanSlug, `cat-${cleanSlug}`]
    );
    category = cats[0];
  } catch (e) {
    console.error("MariaDB category page lookup error:", e);
  }

  const catId = category?.id || `cat-${cleanSlug}`;
  const catName = category?.name || cleanSlug.replace(/-/g, " ").replace(/\b\w/g, (l) => l.toUpperCase());
  const catDesc = category?.description || `Explore handcrafted ${catName} curated with fresh blooms and boutique designs.`;

  // Query products belonging to this category (primary or additionalCategoryIds) from MariaDB
  let rawProducts: any[] = [];
  try {
    const slugPattern = `%${cleanSlug}%`;
    const candidateRows = await query<RowDataPacket[]>(
      `SELECT p.* FROM products p
       WHERE (
         p.category_id = ?
         OR p.category_id = ?
         OR p.category_id = ?
         OR (p.attributes IS NOT NULL AND LOWER(p.attributes) LIKE LOWER(?))
       )
         AND p.active = 1
         AND (p.status = 'published' OR p.status IS NULL OR p.status = '')
       ORDER BY p.featured DESC, p.created_at DESC`,
      [catId, cleanSlug, `cat-${cleanSlug}`, slugPattern]
    );

    const matchKeys = new Set([
      catId.toLowerCase(),
      cleanSlug,
      `cat-${cleanSlug}`,
    ]);
    rawProducts = (candidateRows || []).filter((p: any) => {
      const primary = String(p.category_id || "").toLowerCase().trim();
      if (matchKeys.has(primary)) return true;
      try {
        const attrs = typeof p.attributes === "string" ? JSON.parse(p.attributes || "{}") : (p.attributes || {});
        if (Array.isArray(attrs?.additionalCategoryIds)) {
          return attrs.additionalCategoryIds.some((cid: any) =>
            matchKeys.has(String(cid || "").toLowerCase().trim())
          );
        }
      } catch {}
      return false;
    });
  } catch (e) {
    console.error("MariaDB category products query error:", e);
  }

  if (!category && (!rawProducts || rawProducts.length === 0)) {
    notFound();
  }

  const dynamicTabs = await getCategoryFilterTabs(cleanSlug);

  const products: Product[] = (rawProducts || []).map((p) => {
    let parsedImages: string[] = [];
    if (typeof p.images === "string") {
      try {
        parsedImages = JSON.parse(p.images);
      } catch {
        parsedImages = [p.images];
      }
    } else if (Array.isArray(p.images)) {
      parsedImages = p.images;
    }

    const mainImg = parsedImages[0] || p.image || "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg";

    let parsedOffers: string[] = [];
    if (typeof p.offers === "string") {
      try { parsedOffers = JSON.parse(p.offers); } catch { parsedOffers = []; }
    } else if (Array.isArray(p.offers)) {
      parsedOffers = p.offers;
    }

    let parsedIncludes: string[] = [];
    if (typeof p.includes === "string") {
      try { parsedIncludes = JSON.parse(p.includes); } catch { parsedIncludes = []; }
    } else if (Array.isArray(p.includes)) {
      parsedIncludes = p.includes;
    }

    let parsedAttrs: Record<string, any> = {};
    try {
      parsedAttrs = typeof p.attributes === "string" ? JSON.parse(p.attributes || "{}") : (p.attributes || {});
    } catch {
      parsedAttrs = {};
    }

    const catType: Product["category"] =
      p.type === "cakes" || p.type === "cake" ? "cakes" :
      p.type === "table-decor" || p.type === "decor" ? "table-decor" :
      p.type === "wreaths" || p.type === "wreath" ? "wreaths" : "flower";

    return {
      id: p.id,
      name: p.name,
      slug: p.slug,
      price: Number(p.price) || 0,
      originalPrice: p.discount_price ? Number(p.discount_price) : undefined,
      rating: Number(p.rating) || 5.0,
      reviewsCount: Number(p.reviews_count) || 1,
      description: p.description || "",
      shortDescription: p.short_description || "",
      image: mainImg,
      images: parsedImages.length > 0 ? parsedImages : [mainImg],
      category: catType,
      categoryLabel: catName,
      badge: p.badge || undefined,
      inStock: (p.stock ?? 1) > 0,
      stock: p.stock ?? 1,
      deliveryInfo: p.delivery_info || "Same-day Calicut express delivery available",
      offers: parsedOffers,
      includes: parsedIncludes,
      additionalCategoryIds: Array.isArray(parsedAttrs?.additionalCategoryIds)
        ? parsedAttrs.additionalCategoryIds
        : [],
      filterCategories: Array.isArray(parsedAttrs?.filterCategories)
        ? parsedAttrs.filterCategories
        : [],
    };
  });

  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: catName, url: `/category/${cleanSlug}` },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryPage
        title={catName}
        description={catDesc}
        products={products}
        filterTabs={dynamicTabs}
        categorySlug={cleanSlug}
      />
    </>
  );
}
