import type { Metadata } from "next";
import LegalPageView from "@/components/LegalPageView";
import { getLegalPageContent } from "@/lib/legalPageContent.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Terms of Service | Occasions Premier Florist & Event Decor, Calicut",
  description:
    "Review the Terms of Service for Occasions - Do it with flowers, Calicut. Ordering, fresh flower availability, delivery timelines, payment, and refund policies.",
  openGraph: {
    title: "Terms of Service | Occasions Florist, Calicut",
    description:
      "Terms of Service governing online purchases, fresh flower bouquets, delivery, and services in Calicut.",
  },
};

export default async function TermsOfServicePage() {
  const content = await getLegalPageContent("terms-of-service");
  return <LegalPageView content={content} />;
}
