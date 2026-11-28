"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ChevronLeft, ChevronRight, Heart, X } from "lucide-react";
import { useWishlist } from "@/context/WishlistContext";
import { Product, isFlowerBouquet } from "@/data/catalog";
import styles from "./ProductGallery.module.css";

interface ProductGalleryProps {
  images: string[];
  productName: string;
  product?: Product;
  selectedImageOverride?: string | null;
}

const FALLBACK_IMAGE = "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647361/occasions/categories/categories-flower-bouquet.jpg";
const ZOOM_SCALE = 2.4;

export default function ProductGallery({
  images,
  productName,
  product,
  selectedImageOverride,
}: ProductGalleryProps) {
  // Always show exactly 4 thumbnails (repeat images if fewer are supplied)
  const thumbnails = useMemo(() => {
    let list = images && images.length > 0 ? [...images] : [FALLBACK_IMAGE];
    // If 5 images are supplied (1 main display + 4 side angle views), the 4 gallery thumbnails are the 4 side views
    if (list.length === 5) {
      list = list.slice(1);
    } else if (list.length > 4) {
      // If list has back view, ensure back view is included in the 4 thumbnails
      const backIdx = list.findIndex((img) => img.toLowerCase().includes("back"));
      if (backIdx >= 4) {
        const backImg = list[backIdx];
        const initialSlice = list.slice(0, 3);
        list = [...initialSlice, backImg];
      }
    }
    while (list.length < 4) list = [...list, ...list];
    return list.slice(0, 4);
  }, [images]);

  const total = thumbnails.length;

  const [selectedIndex, setSelectedIndex] = useState(0);
  const [isZoomOpen, setIsZoomOpen] = useState(false);
  const [isModalZoomed, setIsModalZoomed] = useState(false);
  const [zoom, setZoom] = useState({ active: false, x: 50, y: 50 });
  const touchStartX = useRef<number | null>(null);

  const goTo = useCallback(
    (index: number) => {
      setSelectedIndex((index + total) % total);
      setIsModalZoomed(false);
    },
    [total]
  );
  const goPrev = useCallback(() => goTo(selectedIndex - 1), [goTo, selectedIndex]);
  const goNext = useCallback(() => goTo(selectedIndex + 1), [goTo, selectedIndex]);

  // Sync when a variant is picked in ProductInfo
  useEffect(() => {
    if (!selectedImageOverride) return;
    const idx = thumbnails.findIndex((img) => img === selectedImageOverride);
    if (idx !== -1) setSelectedIndex(idx);
  }, [selectedImageOverride, thumbnails]);

  // Lightbox: keyboard controls + lock page scroll
  useEffect(() => {
    if (!isZoomOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsZoomOpen(false);
      if (e.key === "ArrowLeft") goPrev();
      if (e.key === "ArrowRight") goNext();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [isZoomOpen, goPrev, goNext]);

  // Wishlist
  const { isInWishlist, toggleItem } = useWishlist();
  const [localWishlisted, setLocalWishlisted] = useState(false);
  const isWishlisted = product ? isInWishlist(product.id) : localWishlisted;

  const handleToggleWishlist = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (product) toggleItem(product);
    else setLocalWishlisted((prev) => !prev);
  };

  // Hover zoom (mouse devices only)
  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!window.matchMedia("(hover: hover)").matches) return;

    const target = e.target as HTMLElement;
    // Cursor is over any button or interactive element -> reset to normal
    if (
      target.closest("button") ||
      target.closest(`.${styles.wishlistBtn}`) ||
      target.closest(`.${styles.arrowBtn}`) ||
      target.closest(`.${styles.counter}`)
    ) {
      setZoom((z) => (z.active ? { ...z, active: false } : z));
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const mouseX = e.clientX - rect.left;
    const mouseY = e.clientY - rect.top;

    // Proximity buffer: when reaching near the Like button (top-right)
    // or near the Slide Left / Slide Right buttons (left/right edges), reset image to normal
    const isNearLikeBtn = mouseX > rect.width - 80 && mouseY < 80;
    const isNearLeftArrow = mouseX < 75 && Math.abs(mouseY - rect.height / 2) < 65;
    const isNearRightArrow = mouseX > rect.width - 75 && Math.abs(mouseY - rect.height / 2) < 65;
    const isNearCounter = mouseX < 95 && mouseY > rect.height - 65;

    if (isNearLikeBtn || isNearLeftArrow || isNearRightArrow || isNearCounter) {
      setZoom((z) => (z.active ? { ...z, active: false } : z));
      return;
    }

    const x = (mouseX / rect.width) * 100;
    const y = (mouseY / rect.height) * 100;
    setZoom({ active: true, x, y });
  };
  const handleMouseLeave = () => setZoom((z) => ({ ...z, active: false }));

  // Swipe (touch devices)
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(dx) > 40) (dx < 0 ? goNext : goPrev)();
  };

  const isFlowerBasket = Boolean(
    product && (
      product.basketType ||
      product.id.startsWith("flower-basket-") ||
      (product.image && product.image.includes("/flower-basket/")) ||
      (product.category === "flower" && (product.id === "flower-9" || product.id === "flower-10"))
    )
  );



  const isBouquet = Boolean(
    !isFlowerBasket && (
      (product && isFlowerBouquet(product)) ||
      thumbnails.some((t) => typeof t === "string" && t.includes("/flower-bouquet/"))
    )
  );

  const currentImage = thumbnails[selectedIndex];

  return (
    <>
      <div className={styles.galleryWrapper}>
        {/* Thumbnails: vertical strip on desktop, horizontal row on mobile */}
        <div
          className={styles.thumbnailList}
          role="tablist"
          aria-label="Product thumbnails"
        >
          {thumbnails.map((img, idx) => (
            <button
              key={idx}
              type="button"
              role="tab"
              aria-selected={selectedIndex === idx}
              aria-label={`Show image ${idx + 1} of ${total}`}
              onClick={() => setSelectedIndex(idx)}
              onMouseEnter={() => {
                if (window.matchMedia("(hover: hover)").matches) setSelectedIndex(idx);
              }}
              className={`${styles.thumbnailBtn} ${
                isBouquet ? styles.bouquetThumbnailBtn : ""
              } ${
                selectedIndex === idx
                  ? isBouquet
                    ? styles.bouquetThumbnailActive
                    : styles.thumbnailActive
                  : ""
              }`}
            >
              <img
                src={img}
                alt={`${productName} thumbnail ${idx + 1}`}
                className={`${styles.thumbnailImg} ${isFlowerBasket ? styles.basketThumbnailImg : ""}`}
              />
            </button>
          ))}
        </div>

        {/* Main image */}
        <div
          className={styles.mainImageContainer}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onClick={() => setIsZoomOpen(true)}
        >
          <img
            src={currentImage}
            alt={productName}
            className={`${styles.mainImage} ${isBouquet ? styles.bouquetMainImage : ""} ${isFlowerBasket ? styles.basketMainImage : ""}`}
            draggable={false}
            style={{
              transformOrigin: `${zoom.x}% ${zoom.y}%`,
              transform: zoom.active ? `scale(${ZOOM_SCALE})` : `scale(${isBouquet ? 1.22 : 1.05})`,
            }}
          />

          <button
            type="button"
            className={`${styles.wishlistBtn} ${
              isWishlisted ? styles.wishlistActive : ""
            }`}
            onClick={handleToggleWishlist}
            onMouseEnter={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            onMouseMove={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            aria-label={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
            title={isWishlisted ? "Remove from wishlist" : "Add to wishlist"}
          >
            <Heart size={18} strokeWidth={1.8} className={styles.heartIcon} />
          </button>

          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowLeft}`}
            onClick={(e) => {
              e.stopPropagation();
              goPrev();
            }}
            onMouseEnter={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            onMouseMove={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            aria-label="Previous image"
          >
            <ChevronLeft size={20} />
          </button>
          <button
            type="button"
            className={`${styles.arrowBtn} ${styles.arrowRight}`}
            onClick={(e) => {
              e.stopPropagation();
              goNext();
            }}
            onMouseEnter={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            onMouseMove={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            aria-label="Next image"
          >
            <ChevronRight size={20} />
          </button>

          <span
            className={styles.counter}
            onMouseEnter={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
            onMouseMove={(e) => {
              e.stopPropagation();
              setZoom((z) => ({ ...z, active: false }));
            }}
          >
            {selectedIndex + 1} / {total}
          </span>
        </div>
      </div>

      {/* Fullscreen lightbox */}
      {isZoomOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div
            className={styles.modalBackdrop}
            onClick={() => setIsZoomOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label={`${productName} image preview`}
          >
            <div
              className={styles.modalContent}
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => setIsZoomOpen(false)}
                className={styles.closeModalBtn}
                aria-label="Close preview"
              >
                <X size={24} />
              </button>

              <button
                type="button"
                className={`${styles.modalArrow} ${styles.modalArrowLeft}`}
                onClick={goPrev}
                aria-label="Previous image"
              >
                <ChevronLeft size={26} />
              </button>

              <img
                src={currentImage}
                alt={productName}
                className={`${styles.modalImage} ${isModalZoomed ? styles.modalImageZoomed : ""}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsModalZoomed((z) => !z);
                }}
                style={{ cursor: isModalZoomed ? "zoom-out" : "zoom-in" }}
                title="Click to zoom in / out"
              />

              <button
                type="button"
                className={`${styles.modalArrow} ${styles.modalArrowRight}`}
                onClick={goNext}
                aria-label="Next image"
              >
                <ChevronRight size={26} />
              </button>

              <div className={styles.modalThumbs}>
                {thumbnails.map((img, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setSelectedIndex(idx)}
                    aria-label={`Show image ${idx + 1}`}
                    className={`${styles.modalThumbBtn} ${
                      isBouquet ? styles.bouquetModalThumbBtn : ""
                    } ${
                      selectedIndex === idx
                        ? isBouquet
                          ? styles.bouquetModalThumbActive
                          : styles.modalThumbActive
                        : ""
                    }`}
                  >
                    <img src={img} alt="" className={styles.thumbnailImg} />
                  </button>
                ))}
              </div>
            </div>
          </div>,
          document.body
        )}
    </>
  );
}