"use client";

import React, { useState } from "react";
import { ShoppingBag, Check, Minus, Plus } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { Product } from "@/data/catalog";
import {
  CustomOptionMeta,
  calculateTableDecorHeightPrice,
  formatHeightFeet,
  resolveTableDecorHeightConfig,
} from "@/lib/customOptions";
import styles from "./Buttons.module.css";

interface AddToCartButtonProps {
  product: Product;
  className?: string;
  size?: "small" | "large";
  variant?: "default" | "pill";
}

export function AddToCartButton({
  product,
  className = "",
  size = "small",
  variant = "default",
}: AddToCartButtonProps) {
  const { addItem, items, updateQty } = useCart();
  const [added, setAdded] = useState(false);

  const isTableDecorProduct =
    product.category === "table-decor" || product.id.startsWith("table-");
  const tdHeightCfg = isTableDecorProduct
    ? resolveTableDecorHeightConfig(product)
    : null;
  const hasHeightPricing = Boolean(tdHeightCfg?.enabled);
  const targetCartId = hasHeightPricing
    ? `${product.id}-h-${tdHeightCfg!.defaultHeight}`
    : product.id;

  const cartItemIndex = items.findIndex((i) => i.bouquet.id === targetCartId);
  const cartItem = cartItemIndex > -1 ? items[cartItemIndex] : null;

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    const heightLabel = hasHeightPricing ? formatHeightFeet(tdHeightCfg!.defaultHeight) : "";
    const resolvedPrice = hasHeightPricing
      ? calculateTableDecorHeightPrice(tdHeightCfg!.defaultHeight, tdHeightCfg!.pricePerFoot)
      : product.price;
    const customMeta: CustomOptionMeta | undefined = hasHeightPricing
      ? {
          categoryKey: "table-decor",
          productId: product.id,
          optionType: "table-decor-height",
          selectedHeight: tdHeightCfg!.defaultHeight,
          defaultHeight: tdHeightCfg!.defaultHeight,
          pricePerFoot: tdHeightCfg!.pricePerFoot,
          minHeight: tdHeightCfg!.minHeight,
          maxHeight: tdHeightCfg!.maxHeight,
          unitPrice: resolvedPrice,
        }
      : undefined;

    // Map Product into Bouquet format expected by CartContext
    addItem(
      {
        id: targetCartId,
        slug: product.slug,
        category: product.category,
        name: hasHeightPricing ? `${product.name} (${heightLabel})` : product.name,
        subtitle: hasHeightPricing
          ? `Height: ${heightLabel} (₹${tdHeightCfg!.pricePerFoot.toLocaleString("en-IN")}/ft)`
          : product.categoryLabel,
        price: resolvedPrice,
        originalPrice: product.originalPrice,
        image: product.image,
        occasion: "celebration",
        rating: product.rating,
        reviewsCount: product.reviewsCount,
        stems: product.includes || [],
        description: product.description,
        flowerCount: hasHeightPricing ? heightLabel : `${product.includes?.length || 12} items`,
        scent: "Fresh & Green",
        badge: product.badge,
        dimensions: hasHeightPricing ? heightLabel : "45cm H × 35cm W",
        customMeta,
      },
      "Signature",
      false
    );

    setAdded(true);
    setTimeout(() => {
      setAdded(false);
    }, 1800);
  };

  if (cartItem) {
    return (
      <div
        className={`${styles.qtySelector} ${
          variant === "pill" ? styles.qtyPill : ""
        } ${size === "large" ? styles.qtyLarge : ""} ${className}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
        }}
      >
        <button
          type="button"
          className={styles.qtyBtn}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            updateQty(cartItemIndex, cartItem.quantity - 1);
          }}
          aria-label="Decrease quantity"
        >
          <Minus size={16} strokeWidth={3} />
        </button>
        <span className={styles.qtyText}>{cartItem.quantity}</span>
        <button
          type="button"
          className={styles.qtyBtn}
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            updateQty(cartItemIndex, cartItem.quantity + 1);
          }}
          aria-label="Increase quantity"
        >
          <Plus size={16} strokeWidth={3} />
        </button>
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      className={`${styles.addToCartBtn} ${
        variant === "pill" ? styles.pillBtn : ""
      } ${size === "large" ? styles.largeBtn : ""} ${
        added ? styles.addedState : ""
      } ${className}`}
      aria-label={`Add ${product.name} to cart`}
    >
      {added ? (
        <>
          <Check size={16} strokeWidth={2.5} />
          <span>Added to Cart</span>
        </>
      ) : (
        <>
          {variant !== "pill" && <ShoppingBag size={16} strokeWidth={1.8} />}
          <span>Add to Cart</span>
        </>
      )}
    </button>
  );
}

import { useCheckout } from "@/context/CheckoutContext";

export function BuyNowButton({ product }: { product: Product }) {
  const { startBuyNow } = useCheckout();

  const handleBuyNow = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    startBuyNow({
      id: product.id,
      slug: product.slug,
      name: product.name,
      category: product.category,
      price: product.price,
      originalPrice: product.originalPrice,
      image: product.image,
      quantity: 1,
    });
  };

  return (
    <button
      type="button"
      onClick={handleBuyNow}
      className={styles.buyNowBtn}
      aria-label={`Buy ${product.name} now`}
    >
      Buy Now
    </button>
  );
}
