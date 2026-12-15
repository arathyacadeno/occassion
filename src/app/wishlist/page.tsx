"use client";

import React from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useWishlist } from "@/context/WishlistContext";
import { ArrowRight, Heart } from "lucide-react";
import ProductCard from "@/components/ProductCard";
import styles from "./wishlist.module.css";

export default function WishlistPage() {
  const { items, clearWishlist, wishlistCount, removeItem } = useWishlist();

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={styles.mainContainer}>
        {/* Header Banner */}
        <div className={styles.headerRow}>
          <div className={styles.headerTextContainer}>
            <h1 className={styles.pageTitle}>My Wishlist</h1>
            <p className={styles.pageSubtitle}>
              Handpicked flowers and gifts you&apos;ve saved for your special moments.
            </p>
          </div>

          {wishlistCount > 0 && (
            <button
              type="button"
              onClick={clearWishlist}
              className={styles.clearBtn}
              aria-label="Clear all wishlist items"
            >
              Clear All
            </button>
          )}
        </div>

        {/* Content */}
        {items.length === 0 ? (
          <div className={styles.emptyState}>
            <div className={styles.emptyImageWrap}>
              <img
                src="/images/empty-wishlist-bag.png"
                alt="Empty Wishlist"
                className={styles.emptyWishlistImg}
              />
            </div>
            <p className={styles.emptyDesc}>
              Save your favorite flowers, cakes, and event decor to view and order
              them anytime.
            </p>
            <div className={styles.emptyActions}>
              <Link href="/#categories" className={styles.exploreBtn}>
                Explore Collections <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        ) : (
          <section className={styles.productsSection}>
            <h2 className={styles.sectionHeading}>
              <Heart
                size={22}
                className={styles.sectionHeartIcon}
                aria-hidden="true"
              />
              <span>My Wishlist ({items.length})</span>
            </h2>
            <div className={styles.gridContainer}>
              {items.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  size="wishlist"
                  showDelete={true}
                  showAddToCart={true}
                  onDelete={() => removeItem(product.id)}
                />
              ))}
            </div>
          </section>
        )}
      </main>

      <Footer />
    </div>
  );
}
