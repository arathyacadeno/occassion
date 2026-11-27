"use client";

import React, { useState, useEffect, useMemo } from "react";
import styles from "./Testimonials.module.css";
import { Star, ChevronLeft, ChevronRight } from "lucide-react";
import type { GoogleReviewsApiResponse } from "@/app/api/google-reviews/route";

const GOOGLE_REVIEW_URL =
  "https://www.google.com/search?q=occasions+calicut#lrd=0x3ba65930d81cc1ef:0xc1726494649efc9d,1";

interface DisplayReview {
  author_name: string;
  rating: number;
  text: string;
  profile_photo_url?: string | null;
  relative_time_description?: string | null;
}

const ADDITIONAL_REVIEWS: DisplayReview[] = [
  {
    author_name: "MOHAMMED JINSIL VP",
    rating: 5,
    text: "Beautiful flowers and excellent service! They made a custom peach colour arrangement for me and it turned out absolutely perfect. The flowers were fresh, elegant, and exactly how we wanted. Highly recommended for anyone looking for unique and beautiful flower arrangements.",
  },
  {
    author_name: "Rajesh Ram",
    rating: 5,
    text: "Professional, timely and the arrangement was beautiful and fresh. Second time I am using them. Highly recommended.",
  },
  {
    author_name: "Google User",
    rating: 5,
    text: "I want to express my sincere gratitude for the timely delivery of the wreath. The wreath was beautifully arranged. I am truly grateful for your efforts. Thank you once again for your excellent service.",
  },
  {
    author_name: "Rohini Krishnan",
    rating: 5,
    text: "In a very short notice did a perfect job delivering flowers with idol on my mother's 80th birthday. Thank you.",
  },
  {
    author_name: "Ranjith",
    rating: 5,
    text: "For our son's first birthday, we asked Sreejesh and team to help with the flower decorations. He was extremely professional, courteous and helpful in staging our home exactly as planned. We are extremely happy with the work he did and it made our son's day as special as we hoped it would be. Thank you very much and we wish you the best.",
  },
];

const reviewKey = (r: { author_name: string; text: string }) =>
  `${r.author_name.trim().toLowerCase()}|${r.text.trim().toLowerCase().slice(0, 40)}`;

function GoogleIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" style={{ flexShrink: 0 }}>
      <path
        fill="#4285F4"
        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.66-5.17 3.66-9.17z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.25v3.15C3.27 21.43 7.33 24 12 24z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.25C.45 8.18 0 9.98 0 12s.45 3.82 1.25 5.42l4.03-3.15z"
      />
      <path
        fill="#EA4335"
        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.27 2.57 1.25 6.58l4.03 3.15c.95-2.83 3.6-4.98 6.72-4.98z"
      />
    </svg>
  );
}

function Stars({ rating }: { rating: number }) {
  return (
    <div className={styles.starsRow} aria-label={`${rating} out of 5 stars`}>
      {[...Array(5)].map((_, i) => (
        <Star
          key={i}
          size={20}
          className={i < rating ? styles.starFilled : styles.starEmpty}
        />
      ))}
    </div>
  );
}

interface ReviewCardProps {
  review: DisplayReview;
  variant: "center" | "side";
  quote: "open" | "close";
  onClick?: () => void;
}

function ReviewCard({ review, variant, quote, onClick }: ReviewCardProps) {
  const isCenter = variant === "center";
  return (
    <div
      className={`${styles.reviewCard} ${isCenter ? styles.centerCard : styles.sideCard}`}
      onClick={onClick}
      role={onClick ? "button" : undefined}
      aria-hidden={isCenter ? undefined : true}
    >
      <Stars rating={review.rating} />
      <p className={styles.reviewText}>
        {isCenter ? `\u201C${review.text}\u201D` : review.text}
      </p>
      <span className={styles.authorName}>{review.author_name}</span>
      <span
        className={`${styles.quoteMark} ${quote === "open" ? styles.quoteOpen : styles.quoteClose}`}
        aria-hidden="true"
      >
        {quote === "open" ? "\u201C" : "\u201D"}
      </span>
    </div>
  );
}

export default function Testimonials() {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<GoogleReviewsApiResponse | null>(null);
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  useEffect(() => {
    let isMounted = true;

    async function loadGoogleReviews() {
      try {
        setLoading(true);
        const res = await fetch("/api/google-reviews", {
          headers: { Accept: "application/json" },
        });
        if (!res.ok) {
          throw new Error(`HTTP error ${res.status}`);
        }
        const json: GoogleReviewsApiResponse = await res.json();
        if (isMounted) {
          setData(json);
        }
      } catch (err) {
        console.warn("Failed to load Google reviews:", err);
        if (isMounted) {
          setData({
            success: false,
            available: false,
            businessName: "Occasions Calicut",
            placeId: "ChIJ78EY0zBZozsRz85plGQpYsE",
            rating: null,
            userRatingsTotal: null,
            googleReviewUrl: GOOGLE_REVIEW_URL,
            reviews: [],
            error: "Google reviews are temporarily unavailable.",
          });
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    loadGoogleReviews();

    return () => {
      isMounted = false;
    };
  }, []);

  /* API reviews first, then the added reviews (de-duplicated).
     The added reviews always show, even if the API returns nothing. */
  const reviews: DisplayReview[] = useMemo(() => {
    const apiReviews: DisplayReview[] = data?.reviews || [];
    const seen = new Set(apiReviews.map(reviewKey));
    const extras = ADDITIONAL_REVIEWS.filter((r) => {
      const key = reviewKey(r);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    return [...apiReviews, ...extras];
  }, [data]);

  const hasReviews = reviews.length > 0;
  const reviewUrl = data?.googleReviewUrl || GOOGLE_REVIEW_URL;
  const total = reviews.length;
  const showSides = total >= 3;

  const handlePrev = () => {
    if (total === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? total - 1 : prev - 1));
  };

  const handleNext = () => {
    if (total === 0) return;
    setCurrentIndex((prev) => (prev === total - 1 ? 0 : prev + 1));
  };

  const prevReview = hasReviews ? reviews[(currentIndex - 1 + total) % total] : null;
  const nextReview = hasReviews ? reviews[(currentIndex + 1) % total] : null;

  return (
    <section className={styles.sectionWrapper} id="testimonials" aria-label="Google Customer Reviews">
      <div className={styles.container}>
        {/* Section Header */}
        <div className={styles.sectionHeader}>
          <h2 className={styles.mainTitle}>Loved in Every Bloom</h2>
          <p className={styles.subtitle}>
            Real words from the people who received a little more happiness through our flowers.
          </p>
        </div>

        {/* Reviews Container Card */}
        <div className={styles.whiteCardWrapper}>
          {loading ? (
            <div className={styles.loadingContainer}>
              <div className={styles.spinner} />
              <p className={styles.loadingText}>Loading genuine Google reviews...</p>
            </div>
          ) : hasReviews ? (
            <div className={styles.reviewsDisplay}>
              <div className={styles.carouselArea}>
                {total > 1 && (
                  <button
                    type="button"
                    onClick={handlePrev}
                    className={`${styles.navBtn} ${styles.navPrev}`}
                    aria-label="Previous review"
                  >
                    <ChevronLeft size={18} />
                  </button>
                )}

                <div className={`${styles.cardsRow} ${showSides ? "" : styles.cardsRowSingle}`}>
                  {showSides && prevReview && (
                    <ReviewCard review={prevReview} variant="side" quote="open" onClick={handlePrev} />
                  )}
                  <ReviewCard review={reviews[currentIndex]} variant="center" quote="close" />
                  {showSides && nextReview && (
                    <ReviewCard review={nextReview} variant="side" quote="close" onClick={handleNext} />
                  )}
                </div>

                {total > 1 && (
                  <button
                    type="button"
                    onClick={handleNext}
                    className={`${styles.navBtn} ${styles.navNext}`}
                    aria-label="Next review"
                  >
                    <ChevronRight size={18} />
                  </button>
                )}
              </div>

              {total > 1 && (
                <div className={styles.dotsRow}>
                  {reviews.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`${styles.dot} ${idx === currentIndex ? styles.activeDot : ""}`}
                      aria-label={`Go to review ${idx + 1}`}
                    />
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div className={styles.unavailableContainer}>
              <div className={styles.unavailableIconCircle}>
                <GoogleIcon size={32} />
              </div>
              <h3 className={styles.unavailableTitle}>
                Google reviews are temporarily unavailable.
              </h3>
              <p className={styles.unavailableSubtitle}>
                Read genuine customer ratings and reviews directly on our{" "}
                <a href={reviewUrl} target="_blank" rel="noopener noreferrer">
                  Google Business Profile
                </a>
                .
              </p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}