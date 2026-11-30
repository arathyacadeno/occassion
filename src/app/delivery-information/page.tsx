import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import styles from "../privacy-policy/privacy.module.css";
import { SITE_URL, getBreadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Delivery Information | Occasions Premier Florist Calicut",
  description:
    "Delivery coverage, verified distances, and delivery charges for Occasions Calicut. Shop PIN 673001, free delivery up to 5 km, and distance-based delivery up to 50 km.",
  alternates: {
    canonical: `${SITE_URL}/delivery-information`,
  },
  openGraph: {
    title: "Delivery Information | Occasions Florist Calicut",
    description:
      "Delivery coverage and distance-based delivery charge rules for Occasions - Do it with flowers, Calicut.",
    url: `${SITE_URL}/delivery-information`,
    siteName: "Occasions Calicut",
  },
};

export default function DeliveryInformationPage() {
  const breadcrumbJsonLd = getBreadcrumbSchema([
    { name: "Home", url: "/" },
    { name: "Delivery Information", url: "/delivery-information" },
  ]);

  return (
    <div className={styles.pageWrapper}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Navbar />

      <main className={styles.mainContent}>
        {/* ================= PAGE HEADER ================= */}
        <header className={styles.headerSection}>
          <h1 className={styles.pageTitle}>Delivery Information</h1>
        </header>

        {/* ================= CONTENT CONTAINER ================= */}
        <div className={styles.contentContainer}>
          {/* Section 1: Our Delivery Coverage */}
          <section className={styles.policySection} aria-labelledby="section-coverage">
            <h2 id="section-coverage" className={styles.sectionHeading}>
              Our Delivery Coverage
            </h2>
            <p className={styles.paragraph}>
              At Occasions (&ldquo;Occasions - Do it with flowers&rdquo;), we handcraft fresh flower bouquets,
              bamboo and cane floral baskets, custom cakes, and luxury celebration gifts. We provide reliable doorstep
              delivery across Kozhikode (Calicut) and nearby localities calculated from our central store.
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Shop PIN Code:</strong> 673001
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Shop Location:</strong> Near CH Flyover, Kannur Road, Calicut, Kerala
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Coverage Radius:</strong> Up to 50 km from shop PIN 673001
              </li>
            </ul>
          </section>

          {/* Section 2: Delivery Charges */}
          <section className={styles.policySection} aria-labelledby="section-charges">
            <h2 id="section-charges" className={styles.sectionHeading}>
              Delivery Charges
            </h2>
            <p className={styles.paragraph}>
              Our delivery charges are based on the verified road distance from our shop (PIN 673001) to your recipient&apos;s delivery PIN:
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Up to 5 km:</strong> Free
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Above 5 km to 20 km:</strong> ₹150
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Above 20 km to 30 km:</strong> ₹300
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Above 30 km to 40 km:</strong> ₹400
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Above 40 km to 50 km:</strong> ₹500
              </li>
            </ul>
            <p className={styles.paragraph}>
              <strong>Note:</strong> Orders beyond 50 km are not accepted.
            </p>
          </section>

          {/* Section 3: Verification & Checkout */}
          <section className={styles.policySection} aria-labelledby="section-verification">
            <h2 id="section-verification" className={styles.sectionHeading}>
              Delivery Verification at Checkout
            </h2>
            <p className={styles.paragraph}>
              When browsing any bouquet, basket, or cake on our website, you can enter your delivery PIN code to
              verify serviceability and view the exact delivery charge before placing your order.
            </p>
            <ul className={styles.bulletList}>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Automatic PIN Calculation:</strong> Your delivery PIN code entered on the product page carries forward automatically to checkout.
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Recipient Address Updates:</strong> If you change the delivery PIN during checkout, the verified distance and delivery fee update immediately.
              </li>
              <li className={styles.bulletItem}>
                <strong className={styles.bulletLabel}>Fresh Flower Preservation:</strong> All orders are transported with hydration wraps and protective floristry care to ensure freshness.
              </li>
            </ul>
          </section>

          {/* Section 4: Customer Support */}
          <section className={styles.policySection} aria-labelledby="section-support">
            <h2 id="section-support" className={styles.sectionHeading}>
              Need Assistance?
            </h2>
            <p className={styles.paragraph}>
              For custom deliveries, corporate event arrangements, or special time slots, please reach out to our team:
            </p>
            <div className={styles.contactRow}>
              <a href="tel:+918606464700" className={styles.contactLink}>
                Call / WhatsApp: +91 8606 464 700
              </a>
              <Link href="/contact" className={styles.contactLink}>
                Contact Us Online
              </Link>
            </div>
          </section>
        </div>
      </main>

      <Footer />
    </div>
  );
}
