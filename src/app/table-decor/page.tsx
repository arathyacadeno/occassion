import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";
import { getStorefrontCategoryProducts } from "@/lib/getProduct";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { getCategoryFilterTabs } from "@/lib/categoryTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Table Decoration in Calicut | Occasions Event Florals",
  description:
    "Exquisite table decoration in Calicut. Wedding table decoration Kozhikode, birthday table decoration Calicut, flower table centrepiece Calicut & party table decor.",
  keywords: [
    "table decoration in Calicut",
    "birthday table decoration Calicut",
    "wedding table decoration Kozhikode",
    "flower table centrepiece Calicut",
    "reception table decor Kozhikode",
    "party table decoration",
    "Occasions Calicut",
  ],
  alternates: {
    canonical: `${SITE_URL}/table-decor`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/table-decor`,
    siteName: "Occasions Calicut",
    title: "Table Decoration in Calicut | Occasions Event Florals",
    description:
      "Exquisite table decoration in Calicut. Wedding table decoration Kozhikode, birthday table decoration Calicut, flower table centrepiece Calicut & party table decor.",
    images: [
      {
        url: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/table-decor/table-decor-crystal-grandeur.png",
        width: 1200,
        height: 630,
        alt: "Table decoration in Calicut - Luxury wedding table centerpieces by Occasions Calicut",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Table Decoration in Calicut | Occasions Event Florals",
    description:
      "Exquisite table decoration in Calicut. Wedding table decoration Kozhikode, flower table centrepiece Calicut & party table decor.",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/table-decor/table-decor-crystal-grandeur.png",
    ],
  },
};

const TABLE_DECOR_TABS = [
  { id: "all", label: "All Items" },
  { id: "centerpiece", label: "Centerpieces" },
  { id: "runner", label: "Runners & Banquets" },
  { id: "heart", label: "Heart Arrangements" },
  { id: "wedding", label: "Wedding & Ceremonies" },
];

export default async function TableDecorCategoryPage() {
  const tableProducts = await getStorefrontCategoryProducts("table-decor");
  const tableTabs = await getCategoryFilterTabs("table-decor");
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Table Decoration", url: "/table-decor" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryPage
        title="Table Decoration in Calicut"
        description="Create beautiful table settings for weddings, receptions, birthdays, and special celebrations with custom floral décor by Occasions. From elegant dining centrepieces to stunning stage and banquet arrangements, each design is thoughtfully styled to make your event memorable. Explore our table decoration services in Kozhikode and find the perfect arrangement for your occasion."
        products={tableProducts}
        filterTabs={tableTabs}
        categorySlug="table-decor"
      />
    </>
  );
}
