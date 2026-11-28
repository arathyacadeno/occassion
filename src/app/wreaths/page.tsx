import type { Metadata } from "next";
import CategoryPage from "@/components/CategoryPage";
import { getStorefrontCategoryProducts } from "@/lib/getProduct";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";
import { getCategoryFilterTabs } from "@/lib/categoryTabs";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export const metadata: Metadata = {
  title: "Funeral Wreath in Calicut | Occasions Florist",
  description:
    "Order a dignified funeral wreath in Calicut. Respectful condolence wreath Kozhikode, sacred funeral flowers Calicut & RIP wreath Calicut delivery across Kerala.",
  keywords: [
    "funeral wreath in Calicut",
    "condolence wreath Kozhikode",
    "funeral flowers Calicut",
    "wreath online Kerala",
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
    title: "Funeral Wreath in Calicut | Occasions Florist",
    description:
      "Order a dignified funeral wreath in Calicut. Respectful condolence wreath Kozhikode, sacred funeral flowers Calicut & RIP wreath Calicut delivery across Kerala.",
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
    title: "Funeral Wreath in Calicut | Occasions Florist",
    description:
      "Funeral wreath in Calicut. Condolence wreath in Kozhikode, funeral flowers in Calicut & RIP wreaths across Kerala.",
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
        title="Funeral Wreath in Calicut"
        description="Express your deepest condolences with a gracefully handcrafted funeral wreath in Calicut by Occasions. We arrange peaceful condolence wreath Kozhikode tributes, standing easels, and dignified funeral flowers Calicut. Order your RIP wreath Calicut or wreath online Kerala with prompt, compassionate delivery."
        products={wreathProducts}
        filterTabs={wreathTabs}
        categorySlug="wreaths"
      />
    </>
  );
}
