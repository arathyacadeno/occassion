import { Metadata } from "next";
import FaqClient from "./FaqClient";
import { SITE_URL, getBreadcrumbSchema, getFaqSchema } from "@/lib/seo";
import { getFaqItems } from "@/lib/faqContent.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Same Day Gift Delivery in Calicut - FAQs | Occasions",
  description:
    "Questions on same day gift delivery in Calicut? Find answers on flower and cake delivery Calicut, gift delivery Kozhikode & online florist FAQ Calicut.",
  keywords: [
    "same day gift delivery in Calicut",
    "flower and cake delivery Calicut",
    "gift delivery Kozhikode",
    "online florist FAQ Calicut",
    "Occasions Calicut",
  ],
  alternates: {
    canonical: `${SITE_URL}/faq`,
  },
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: `${SITE_URL}/faq`,
    siteName: "Occasions Calicut",
    title: "Same Day Gift Delivery in Calicut - FAQs | Occasions",
    description:
      "Questions on same day gift delivery in Calicut? Find answers on flower and cake delivery Calicut, gift delivery Kozhikode & online florist FAQ Calicut.",
    images: [
      {
        url: "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647444/occasions/branding/uploads-pink-rose-bud-logo-icon.png",
        width: 1200,
        height: 630,
        alt: "Frequently Asked Questions - Occasions same day gift delivery in Calicut",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Same Day Gift Delivery in Calicut - FAQs | Occasions",
    description:
      "Questions on same day gift delivery in Calicut? Answers on flower and cake delivery Calicut & gift delivery Kozhikode.",
    images: [
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647444/occasions/branding/uploads-pink-rose-bud-logo-icon.png",
    ],
  },
};

export default async function FaqPage() {
  const faqs = await getFaqItems();
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "FAQ", url: "/faq" },
  ]);
  const faqJsonLd = getFaqSchema(faqs);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
      />
      <FaqClient faqs={faqs} />
    </>
  );
}
