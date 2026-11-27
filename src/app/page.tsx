import type { Metadata } from "next";
import HomeClient from "@/components/HomeClient";
import { SITE_URL, getLocalBusinessSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: {
    absolute: "Flower Shop in Calicut | Bouquets, Cakes & Gifts – Occasions",
  },
  description:
    "Looking for a flower shop in Calicut? Explore beautiful flower bouquets, fresh flower baskets, cakes and gifts with Occasions. Order online for special occasions.",
  keywords: [
    "Flower shop in Calicut",
    "flower and cake delivery Calicut",
    "flower shop Kozhikode",
    "buy flower bouquet online in Calicut",
    "flower basket online in Calicut",
    "gift shop Calicut",
    "event decoration Calicut",
    "online flower delivery Kozhikode",
    "Occasions Calicut",
  ],
  alternates: {
    canonical: SITE_URL,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: SITE_URL,
    siteName: "Occasions Calicut",
    title: "Flower Shop in Calicut | Bouquets, Cakes & Gifts – Occasions",
    description:
      "Looking for a flower shop in Calicut? Explore beautiful flower bouquets, fresh flower baskets, cakes and gifts with Occasions. Order online for special occasions.",
    images: [
      {
        url: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
        width: 1200,
        height: 630,
        alt: "Flower shop in Calicut - Occasions flower bouquets, cakes and gifts",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Flower Shop in Calicut | Bouquets, Cakes & Gifts – Occasions",
    description:
      "Looking for a flower shop in Calicut? Explore beautiful flower bouquets, fresh flower baskets, cakes and gifts with Occasions. Order online for special occasions.",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png",
    ],
  },
};

export default function HomePage() {
  const localBusinessJsonLd = getLocalBusinessSchema();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(localBusinessJsonLd) }}
      />
      <HomeClient />
    </>
  );
}
