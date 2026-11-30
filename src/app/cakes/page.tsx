import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";
import { getStorefrontCategoryProducts } from "@/lib/getProduct";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { getCategoryFilterTabs } from "@/lib/categoryTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Cakes for Birthdays & Celebrations | Occasions Calicut",
  description:
    "Explore carefully selected cakes for birthdays, anniversaries and celebrations with convenient cake delivery in Calicut. Beautifully arranged cakes delivered to your doorstep.",
  keywords: [
    "cake delivery in Calicut",
    "birthday cake delivery in Calicut",
    "cake arrangement for special occasions",
    "carefully selected cakes",
    "convenient cake delivery",
    "anniversary cakes Kozhikode",
    "Occasions Calicut",
  ],
  alternates: {
    canonical: `${SITE_URL}/cakes`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/cakes`,
    siteName: "Occasions Calicut",
    title: "Cakes for Birthdays & Celebrations | Occasions Calicut",
    description:
      "Explore carefully selected cakes for birthdays, anniversaries and celebrations with convenient cake delivery in Calicut. Beautifully arranged cakes delivered to your doorstep.",
    images: [
      {
        url: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/cakes/cake-belgian-chocolate-truffle.png",
        width: 1200,
        height: 630,
        alt: "Cake arrangement and convenient delivery in Calicut - Occasions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Cakes for Birthdays & Celebrations | Occasions Calicut",
    description:
      "Carefully selected cakes for birthdays, anniversaries and celebrations with convenient cake delivery in Calicut.",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647382/occasions/products/cakes/cake-belgian-chocolate-truffle.png",
    ],
  },
};

const CAKE_TABS = [
  { id: "all", label: "All Items" },
  { id: "birthday", label: "Birthday" },
  { id: "anniversary", label: "Anniversary" },
  { id: "chocolate", label: "Chocolate Cakes" },
];

export default async function CakesCategoryPage() {
  const cakeProducts = await getStorefrontCategoryProducts("cakes");
  const cakeTabs = await getCategoryFilterTabs("cakes");
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Cakes", url: "/cakes" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryPage
        title="Cakes for Birthdays & Celebrations"
        description="Explore our carefully selected cakes for birthdays, anniversaries, and celebrations with convenient cake delivery in Calicut. We arrange beautiful celebration cakes from trusted confectionery partners for your special occasions, ensuring beautifully arranged cakes delivered to your doorstep."
        products={cakeProducts}
        filterTabs={cakeTabs}
        categorySlug="cakes"
      />
    </>
  );
}
