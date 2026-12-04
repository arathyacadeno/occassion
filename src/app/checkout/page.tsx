"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Breadcrumb from "@/components/Breadcrumb";
import { useCheckout } from "@/context/CheckoutContext";
import {
  ShieldCheck,
  Truck,
  ArrowRight,
  Plus,
  Minus,
  Lock,
} from "lucide-react";
import styles from "./checkout.module.css";

export default function CheckoutPage() {
  const router = useRouter();
  const {
    checkoutItem,
    checkoutItems,
    totalAmount,
    updateQuantity,
  } = useCheckout();

  const [mounted, setMounted] = useState(false);
  const [deliveryPin, setDeliveryPin] = useState<string>("");
  const [deliveryCharge, setDeliveryCharge] = useState<number | null>(null);
  const [deliveryDistance, setDeliveryDistance] = useState<number | null>(null);

  const displayItems =
    checkoutItems.length > 0
      ? checkoutItems
      : checkoutItem
      ? [checkoutItem]
      : [];

  useEffect(() => {
    setMounted(true);
    let activePin = "";
    try {
      const storedPin = localStorage.getItem("occassions_delivery_pincode");
      if (storedPin && /^\d{6}$/.test(storedPin)) {
        activePin = storedPin;
      }
    } catch {}

    if (!activePin) {
      const itemWithPin = displayItems.find((i: any) => i.deliveryPin && /^\d{6}$/.test(i.deliveryPin));
      if (itemWithPin?.deliveryPin) {
        activePin = itemWithPin.deliveryPin;
      }
    }

    if (activePin) {
      setDeliveryPin(activePin);
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("occassions_delivery_pincode", activePin);
        } catch {}
      }
      fetch(`/api/delivery/check?pinCode=${activePin}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.serviceable) {
            setDeliveryCharge(typeof data.delivery_charge === "number" ? data.delivery_charge : 0);
            if (typeof data.distance_km === "number") {
              setDeliveryDistance(data.distance_km);
            }
          } else {
            setDeliveryCharge(null);
            setDeliveryDistance(null);
          }
        })
        .catch(() => {});
    }
  }, [displayItems]);

  const handleProceedToPayment = () => {
    if (displayItems.length === 0) return;
    if (deliveryDistance !== null && deliveryDistance > 50) {
      alert("Sorry! Delivery is currently available only within 50 km of Calicut.");
      return;
    }
    router.push("/payment");
  };

  if (!mounted) {
    return null;
  }

  // Guard: If no product selected, show friendly empty checkout banner
  if (displayItems.length === 0) {
    return (
      <div className={styles.pageWrapper}>
        <Navbar />
        <main className={styles.emptyContainer}>
          <div className={styles.emptyCard}>
            <div className={styles.emptyIconCircle}>
              <ShieldCheck size={38} className={styles.shieldIcon} />
            </div>
            <h1 className={styles.emptyTitle}>No Product Selected for Checkout</h1>
            <p className={styles.emptyDesc}>
              Please select a flower arrangement, cake, or gift and click &quot;Buy Now&quot;
              or proceed from your cart.
            </p>
            <Link href="/flower-bouquets" className={styles.browseBtn}>
              Browse Flowers <ArrowRight size={16} />
            </Link>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  const subtotal = displayItems.reduce(
    (acc, item) => acc + item.price * (item.quantity || 1),
    0
  );

  const appliedDeliveryFee = deliveryCharge !== null ? deliveryCharge : 0;
  const finalTotal = subtotal + appliedDeliveryFee;

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={styles.mainContainer}>
        {/* Breadcrumb Navigation: Home > Cart > Checkout */}
        <Breadcrumb
          items={[
            { label: "Cart", href: "/cart" },
            { label: "Checkout" },
          ]}
        />

        <div className={styles.contentLayout}>
          {/* Left Column: Order Summary */}
          <div className={styles.leftColumn}>
            <div className={styles.cardBox}>
              <div className={styles.cardHeader}>
                <h2 className={styles.headingTitle}>Order Summary</h2>
              </div>

              {displayItems.map((item) => (
                <div key={item.id} className={styles.summaryItemRow}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className={styles.summaryProductImg}
                  />

                  <div className={styles.summaryItemDetails}>
                    <h3 className={styles.summaryProductName}>
                      {item.name}
                    </h3>
                    {item.subtitle && (
                      <div style={{ fontSize: "0.78rem", color: "#9d174d", fontWeight: 500, marginBottom: 4 }}>
                        {item.subtitle}
                      </div>
                    )}
                    <div className={styles.summaryPriceUnit}>
                      ₹{item.price.toLocaleString("en-IN")} each
                    </div>

                    <div className={styles.qtyControlRow}>
                      <span className={styles.qtyLabel}>Quantity:</span>
                      <div className={styles.stepperContainer}>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(
                              item.id,
                              Math.max(item.minQuantity || 1, (item.quantity || 1) - 1)
                            )
                          }
                          disabled={(item.quantity || 1) <= (item.minQuantity || 1)}
                          className={styles.stepperBtn}
                          aria-label="Decrease quantity"
                        >
                          <Minus size={13} />
                        </button>
                        <span className={styles.qtyDisplay}>
                          {item.quantity || 1}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateQuantity(item.id, (item.quantity || 1) + 1)
                          }
                          className={styles.stepperBtn}
                          aria-label="Increase quantity"
                        >
                          <Plus size={13} />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className={styles.itemTotalPrice}>
                    ₹{((item.price) * (item.quantity || 1)).toLocaleString("en-IN")}
                  </div>
                </div>
              ))}

              <div className={styles.summaryMetaList}>
                <div className={styles.metaRow}>
                  <span className={styles.metaTitle}>
                    Delivery {deliveryPin ? `(PIN: ${deliveryPin}${deliveryDistance !== null ? `, ${deliveryDistance} km` : ""})` : ""}
                  </span>
                  {deliveryCharge === 0 ? (
                    <span className={styles.freeDeliveryTag}>
                      <Truck size={14} /> Free Delivery
                    </span>
                  ) : deliveryCharge !== null && deliveryCharge > 0 ? (
                    <span className={styles.metaValue}>
                      ₹{deliveryCharge.toLocaleString("en-IN")}
                    </span>
                  ) : (
                    <span className={styles.metaValue}>Calculated at payment</span>
                  )}
                </div>
              </div>

              <div className={styles.dividerLine} />

              <div className={styles.totalRow}>
                <span className={styles.totalLabel}>Total</span>
                <span className={styles.totalValue}>
                  ₹{finalTotal.toLocaleString("en-IN")}
                </span>
              </div>

              <button
                type="button"
                onClick={handleProceedToPayment}
                className={styles.continueToPaymentBtn}
              >
                <Lock size={16} />
                <span>Continue to Payment</span>
              </button>
            </div>
          </div>

          {/* Right Column: Trust & Order Preview Banner */}
          <div className={styles.rightColumn}>
            <div className={styles.sideSummaryCard}>
              <h3 className={styles.sideSummaryTitle}>Order Overview</h3>

              {displayItems.map((item) => (
                <div key={item.id} className={styles.sideProductMini}>
                  <img
                    src={item.image}
                    alt={item.name}
                    className={styles.sideProductImg}
                  />
                  <div>
                    <h4 className={styles.sideProductName}>{item.name}</h4>
                    <p className={styles.sideProductPrice}>
                      Qty: {item.quantity || 1} × ₹{item.price.toLocaleString("en-IN")}
                    </p>
                  </div>
                </div>
              ))}

              <div className={styles.sideDivider} />

              <div className={styles.sideCostRow}>
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString("en-IN")}</span>
              </div>
              <div className={styles.sideCostRow}>
                <span>Delivery</span>
                {deliveryCharge === 0 ? (
                  <span className={styles.greenText}>FREE {deliveryDistance !== null ? `(${deliveryDistance} km)` : ""}</span>
                ) : deliveryCharge !== null && deliveryCharge > 0 ? (
                  <span>₹{deliveryCharge.toLocaleString("en-IN")} {deliveryDistance !== null ? `(${deliveryDistance} km)` : ""}</span>
                ) : (
                  <span>At payment</span>
                )}
              </div>

              <div className={styles.sideDivider} />

              <div className={styles.sideTotalRow}>
                <span>Estimated Total</span>
                <span className={styles.sideTotalAmount}>
                  ₹{finalTotal.toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
