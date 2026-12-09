"use client";

import React, { useState } from "react";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import type { FaqItem } from "@/lib/faqContent";
import styles from "./faq.module.css";

export default function FaqClient({ faqs }: { faqs: FaqItem[] }) {
  // Cards 0, 2, and 3 open initially matching the reference design
  const [openItems, setOpenItems] = useState<number[]>([0, 2, 3]);

  const toggleItem = (index: number) => {
    setOpenItems((prev) =>
      prev.includes(index) ? prev.filter((i) => i !== index) : [...prev, index]
    );
  };

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={styles.mainContent}>
        <div className={styles.container}>
          {/* Header Title */}
          <h1 className={styles.pageTitle}>Same Day Gift Delivery in Calicut – FAQs</h1>
          <p style={{ textAlign: "center", color: "#6B7280", maxWidth: 680, margin: "0 auto 32px", fontSize: 15, lineHeight: 1.6 }}>
            Got questions about same day gift delivery in Calicut? Find clear answers on flower and cake delivery Calicut, express gift delivery Kozhikode, and order assistance in our online florist FAQ Calicut.
          </p>

          {/* FAQ Accordion List */}
          <div className={styles.faqList} role="region" aria-label="FAQ Accordion">
            {faqs.map((item, index) => {
              const isOpen = openItems.includes(index);
              return (
                <div
                  key={item.id}
                  className={`${styles.faqCard} ${isOpen ? styles.faqCardOpen : ""}`}
                >
                  <button
                    type="button"
                    className={styles.faqQuestionBtn}
                    onClick={() => toggleItem(index)}
                    aria-expanded={isOpen}
                    aria-controls={`faq-answer-${item.id}`}
                  >
                    <span className={styles.questionText}>{item.question}</span>
                    <span
                      className={`${styles.iconPill} ${isOpen ? styles.iconPillOpen : ""}`}
                      aria-hidden="true"
                    >
                      {isOpen ? (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        >
                          <line x1="2" y1="6" x2="10" y2="6" />
                        </svg>
                      ) : (
                        <svg
                          width="12"
                          height="12"
                          viewBox="0 0 12 12"
                          fill="none"
                          stroke="#ffffff"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                        >
                          <line x1="6" y1="2" x2="6" y2="10" />
                          <line x1="2" y1="6" x2="10" y2="6" />
                        </svg>
                      )}
                    </span>
                  </button>

                  {isOpen && (
                    <>
                      <div className={styles.divider} aria-hidden="true" />
                      <div
                        id={`faq-answer-${item.id}`}
                        className={styles.answerWrapper}
                        role="region"
                      >
                        <p className={styles.answerText}>{item.answer}</p>
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
