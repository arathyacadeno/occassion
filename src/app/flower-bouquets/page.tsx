import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";
import { getStorefrontCategoryProducts } from "@/lib/getProduct";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { getCategoryFilterTabs } from "@/lib/categoryTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Buy Flower Bouquet Online in Calicut | Occasions Florist",
  description:
    "Buy flower bouquet online in Calicut. Handcrafted fresh rose bouquet delivery in Calicut, birthday bouquet Calicut & send flowers to Calicut with flower bouquet delivery Kozhikode.",
  keywords: [
    "buy flower bouquet online in Calicut",
    "Flower bouquet Calicut",
    "flower bouquet delivery Kozhikode",
    "birthday bouquet Calicut",
    "send flowers to Calicut",
    "Valentines day flowers Kozhikode",
    "fresh rose bouquet delivery in Calicut",
    "Occasions Calicut",
  ],
  alternates: {
    canonical: `${SITE_URL}/flower-bouquets`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/flower-bouquets`,
    siteName: "Occasions Calicut",
    title: "Buy Flower Bouquet Online in Calicut | Occasions Florist",
    description:
      "Buy flower bouquet online in Calicut from Occasions. Handcrafted fresh rose bouquet delivery in Calicut, birthday bouquet Calicut & send flowers to Calicut with flower bouquet delivery Kozhikode.",
    images: [
      {
        url: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
        width: 1200,
        height: 630,
        alt: "Buy flower bouquet online in Calicut - Occasions fresh rose and orchid bouquets",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Buy Flower Bouquet Online in Calicut | Occasions Florist",
    description:
      "Buy flower bouquet online in Calicut. Handcrafted fresh rose bouquet delivery in Calicut, birthday bouquet Calicut & send flowers to Calicut.",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    ],
  },
};

const BOUQUET_TABS = [
  { id: "all", label: "All Items" },
  { id: "roses", label: "Roses" },
  { id: "orchids", label: "Orchids" },
  { id: "carnations", label: "Carnations" },
  { id: "sunflowers", label: "Sunflowers" },
  { id: "birthday", label: "Birthday" },
];

export default async function FlowerBouquetsPage() {
  const bouquetProducts = await getStorefrontCategoryProducts("flower-bouquets");
  const bouquetTabs = await getCategoryFilterTabs("flower-bouquets");
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Flower Bouquets", url: "/flower-bouquets" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryPage
        title="Buy Flower Bouquet Online in Calicut"
        description="Looking to buy flower bouquet online in Calicut? Occasions brings you handcrafted fresh rose bouquet delivery in Calicut, luxury orchids, and lilies. Whether choosing a radiant birthday bouquet Calicut, planning to send flowers to Calicut for an anniversary, or looking for Valentines day flowers Kozhikode, enjoy express flower bouquet delivery Kozhikode."
        products={bouquetProducts}
        filterTabs={bouquetTabs}
        categorySlug="flower-bouquets"
      />
    </>
  );
}
