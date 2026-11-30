import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";
import { getStorefrontCategoryProducts } from "@/lib/getProduct";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { getCategoryFilterTabs } from "@/lib/categoryTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Funeral Wreaths – Flowers in and around Calicut | Occasions",
  description:
    "Order a dignified funeral wreath from Occasions – Flowers in and around Calicut. Handcrafted condolence wreath tributes, standing easels, and funeral flowers delivered in Calicut and surrounding areas.",
  keywords: [
    "funeral wreath in Calicut",
    "Flowers in and around Calicut",
    "condolence wreath Kozhikode",
    "funeral flowers Calicut",
    "funeral wreath delivery Calicut",
    "wreaths Calicut and surrounding areas",
    "RIP wreath Calicut",
    "Occasions Calicut",
  ],
  alternates: {
    canonical: `${SITE_URL}/wreaths`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/wreaths`,
    siteName: "Occasions Calicut",
    title: "Funeral Wreaths – Flowers in and around Calicut | Occasions",
    description:
      "Order a dignified funeral wreath from Occasions – Flowers in and around Calicut. Handcrafted condolence wreath tributes, standing easels, and funeral flowers delivered in Calicut and surrounding areas.",
    images: [
      {
        url: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/wreaths/wreath-sacred-cross-peace.png",
        width: 1200,
        height: 630,
        alt: "Funeral wreath in Calicut - Handcrafted tribute wreaths and condolence flowers by Occasions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Funeral Wreaths – Flowers in and around Calicut | Occasions",
    description:
      "Funeral wreaths and sympathy flowers in and around Calicut. Respectful condolence tributes and funeral flowers delivered across Calicut and surrounding areas.",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647385/occasions/products/wreaths/wreath-sacred-cross-peace.png",
    ],
  },
};

const WREATH_TABS = [
  { id: "all", label: "All Items" },
  { id: "cross", label: "Cross Wreaths" },
  { id: "circular", label: "Circular Rings" },
  { id: "easel", label: "Standing Easels" },
];

export default async function WreathsPage() {
  const wreathProducts = await getStorefrontCategoryProducts("wreaths");
  const wreathTabs = await getCategoryFilterTabs("wreaths");
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Funeral Wreaths", url: "/wreaths" },
  ]);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <CategoryPage
        title="Funeral Wreaths – Flowers in and around Calicut"
        description="Express your deepest condolences with a gracefully handcrafted funeral wreath by Occasions – Flowers in and around Calicut. We arrange dignified condolence tributes, standing easels, and respectful funeral flower arrangements with prompt, compassionate delivery in Calicut and surrounding areas."
        products={wreathProducts}
        filterTabs={wreathTabs}
        categorySlug="wreaths"
      />
    </>
  );
}
