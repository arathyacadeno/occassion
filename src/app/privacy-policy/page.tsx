import type { Metadata } from "next";
import LegalPageView from "@/components/LegalPageView";
import { getLegalPageContent } from "@/lib/legalPageContent.server";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Privacy Policy | Occasions Premier Florist & Event Decor, Calicut",
  description:
    "Read the Occasions Privacy Policy. Learn how we collect, use, protect, and handle your personal and order information for cakes, flowers, and gifts in Calicut.",
  openGraph: {
    title: "Privacy Policy | Occasions Florist, Calicut",
    description:
      "Information on how Occasions collects, uses, and safeguards customer data for orders and deliveries.",
  },
};

export default async function PrivacyPolicyPage() {
  const content = await getLegalPageContent("privacy-policy");
  return <LegalPageView content={content} />;
}
