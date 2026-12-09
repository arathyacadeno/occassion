"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import Script from "next/script";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useAuth } from "@/context/AuthContext";
import { loadRazorpayScript } from "@/components/RazorpayPayButton";
import styles from "./page.module.css";
import {
  Search,
  Package,
  CheckCircle,
  Truck,
  Clock,
  MapPin,
  Phone,
  MessageCircle,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  LucideIcon,
  ShoppingBag,
  Lock,
  ShieldAlert,
  CreditCard,
} from "lucide-react";

type OrderStatus =
  | "pending_payment"
  | "placed"
  | "confirmed"
  | "preparing"
  | "out_for_delivery"
  | "delivered";

interface OrderItemSummary {
  id: string;
  name: string;
  quantity: number;
  image: string;
  price: number;
}

interface OrderData {
  id: string;
  rawId: string;
  status: OrderStatus;
  paymentStatus: "pending" | "paid" | "failed" | "refunded";
  isPaymentPending: boolean;
  product: string;
  items: OrderItemSummary[];
  image: string;
  placedAt: string;
  deliveryDate: string;
  timeSlot: string;
  address: string;
  price: number;
  deliveryCharge: number;
  customerName?: string;
  customerEmail?: string;
  customerPhone?: string;
  rider?: string;
  riderPhone?: string;
}

interface StatusStep {
  key: OrderStatus;
  label: string;
  icon: LucideIcon;
  desc: string;
}

const STATUS_STEPS: StatusStep[] = [
  { key: "placed",           label: "Order Placed",      icon: Package,     desc: "We received your order" },
  { key: "confirmed",        label: "Confirmed",         icon: CheckCircle, desc: "Occasions confirmed your order" },
  { key: "preparing",        label: "Preparing",         icon: RefreshCw,   desc: "Your arrangement is being prepared" },
  { key: "out_for_delivery", label: "Out for Delivery",  icon: Truck,       desc: "Your order is on the way" },
  { key: "delivered",        label: "Delivered",         icon: CheckCircle, desc: "Delivered successfully" },
];

const STATUS_ORDER: OrderStatus[] = [
  "placed", "confirmed", "preparing", "out_for_delivery", "delivered",
];

function statusLabel(status: OrderStatus): string {
  if (status === "pending_payment") return "Awaiting Payment";
  if (status === "out_for_delivery") return "Out for Delivery";
  if (status === "delivered") return "Delivered";
  return status.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
}

function mapApiOrderToOrderData(o: any, detailedDate = false): OrderData {
  const rawItems = Array.isArray(o.items) ? o.items : [];
  const mappedItems: OrderItemSummary[] = rawItems.map((it: any, idx: number) => ({
    id: String(it.id || `item-${idx}`),
    name:
      it?.product_id === "cake-blue-floral" || it?.product_image?.includes("blue-floral")
        ? "Blue Floral Birthday Cake"
        : it?.product_name || "Handcrafted Fresh Arrangement",
    quantity: Number(it?.quantity) || 1,
    image:
      it?.product_image ||
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    price: Number(it?.subtotal) || Number(it?.product_price) || 0,
  }));
  const firstItem = mappedItems[0];
  const addr = o.deliveryAddress;
  const addrParts = [
    addr?.houseBuilding || addr?.house,
    addr?.street,
    addr?.landmark,
    addr?.area,
    addr?.city || "Calicut",
    addr?.pinCode ? `- ${addr.pinCode}` : "",
  ].filter(Boolean);
  const addrStr = addrParts.length > 0 ? addrParts.join(", ") : "Calicut, Kerala";

  const rawPay = String(o.payment_status || "pending").toLowerCase().trim();
  const paymentStatus: "pending" | "paid" | "failed" | "refunded" =
    rawPay === "paid"
      ? "paid"
      : rawPay === "refunded"
        ? "refunded"
        : rawPay === "failed"
          ? "failed"
          : "pending";
  const rawOrd = String(o.order_status || "pending").toLowerCase().trim();
  const isPaymentPending =
    paymentStatus !== "paid" &&
    paymentStatus !== "refunded" &&
    rawOrd !== "cancelled" &&
    rawOrd !== "completed" &&
    rawOrd !== "delivered";

  const mappedStatus: OrderStatus = isPaymentPending
    ? "pending_payment"
    : rawOrd === "confirmed"
      ? "confirmed"
      : rawOrd === "preparing" || rawOrd === "processing"
        ? "preparing"
        : rawOrd === "out_for_delivery" || rawOrd === "shipped"
          ? "out_for_delivery"
          : rawOrd === "delivered" || rawOrd === "completed"
            ? "delivered"
            : "placed";

  const productSummary =
    mappedItems.length > 1
      ? `${firstItem.name} + ${mappedItems.length - 1} more item${mappedItems.length - 1 > 1 ? "s" : ""}`
      : firstItem?.name || "Handcrafted Fresh Arrangement";

  const rawId = String(o.id || "").replace(/^#+/, "").trim();

  return {
    id: `#${rawId}`,
    rawId,
    status: mappedStatus,
    paymentStatus,
    isPaymentPending,
    product: productSummary,
    items: mappedItems,
    image:
      firstItem?.image ||
      "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
    placedAt: new Date(o.created_at).toLocaleDateString(
      "en-IN",
      detailedDate
        ? { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" }
        : { month: "short", day: "numeric", year: "numeric" }
    ),
    deliveryDate: addr?.deliveryDate
      ? new Date(addr.deliveryDate).toLocaleDateString("en-IN", {
          day: "numeric",
          month: "short",
          year: "numeric",
        })
      : "Today",
    timeSlot: addr?.deliveryTime || "Express Calicut Delivery",
    address: addrStr,
    price: Number(o.final_amount) || Number(o.subtotal) || 0,
    deliveryCharge: Number(o.delivery_charge) || 0,
    customerName: o.customer_name || addr?.senderName || addr?.receiverName || "",
    customerEmail: o.customer_email || addr?.senderEmail || "",
    customerPhone: o.customer_phone || addr?.senderMobile || addr?.receiverMobile || "",
    rider: "Occasions Floral Dispatch",
    riderPhone: "+91 8606 464 700",
  };
}

export default function TrackOrderPage() {
  const { user, isAuthenticated, isLoading: authLoading } = useAuth();
  const inputRef = useRef<HTMLInputElement>(null);
  const [input, setInput] = useState("");
  const [searched, setSearched] = useState(false);
  const [order, setOrder] = useState<OrderData | null>(null);
  const [lookupError, setLookupError] = useState<{
    type: "notFound" | "forbidden" | "unauthorized" | "error";
    message: string;
  } | null>(null);
  const [customerOrders, setCustomerOrders] = useState<OrderData[]>([]);
  const [loadingCustomerOrders, setLoadingCustomerOrders] = useState(false);
  const [retryingOrderId, setRetryingOrderId] = useState<string | null>(null);
  const [paymentFeedback, setPaymentFeedback] = useState<{
    orderId: string;
    type: "success" | "error" | "info";
    text: string;
  } | null>(null);
  const verificationInFlightRef = useRef(false);

  // Fetch only the authenticated customer's own orders
  const fetchCustomerOrders = useCallback(async () => {
    if (!isAuthenticated || !user?.id) {
      setCustomerOrders([]);
      setLoadingCustomerOrders(false);
      return;
    }

    setLoadingCustomerOrders(true);
    try {
      const res = await fetch("/api/orders?completedOnly=true", { credentials: "include" });
      const data = res.ok ? await res.json() : null;
      if (data && data.success && Array.isArray(data.orders)) {
        const mapped: OrderData[] = data.orders.map((o: any) => mapApiOrderToOrderData(o, false));
        setCustomerOrders(mapped);
      } else {
        setCustomerOrders([]);
      }
    } catch (err) {
      console.warn("Failed to load customer orders for tracking:", err);
      setCustomerOrders([]);
    } finally {
      setLoadingCustomerOrders(false);
    }
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    setCustomerOrders([]);
    fetchCustomerOrders();
  }, [fetchCustomerOrders]);

  const executeLookup = useCallback(async (searchId: string) => {
    const rawKey = searchId.trim();
    if (!rawKey) return;
    const cleanKey = rawKey.replace(/^#+/, "").trim();
    setSearched(true);
    setLookupError(null);

    try {
      const res = await fetch(
        `/api/orders?id=${encodeURIComponent(cleanKey)}&completedOnly=true`,
        {
          credentials: "include",
        }
      );
      const data = await res.json();

      if (res.status === 401 || data.requiresAuth) {
        setOrder(null);
        setLookupError({
          type: "unauthorized",
          message: data.error || "Please sign in to track this order.",
        });
        return;
      }

      if (res.status === 403) {
        setOrder(null);
        setLookupError({
          type: "forbidden",
          message: "Access Denied: This order belongs to another account.",
        });
        return;
      }

      if (!res.ok || !data.success || !data.order) {
        setOrder(null);
        setLookupError({
          type: "notFound",
          message: `No order found matching "${searchId.trim()}". Please check your Order ID and try again.`,
        });
        return;
      }

      setOrder(mapApiOrderToOrderData(data.order, true));
      setLookupError(null);
    } catch (err) {
      console.warn("Live order lookup error", err);
      setOrder(null);
      setLookupError({
        type: "error",
        message: "An error occurred while looking up the order. Please try again.",
      });
    }
  }, []);

  // Retry Razorpay checkout cleanly for an existing pending-payment order (no duplicate order created)
  const handleRetryPayment = async (targetOrder: OrderData) => {
    const cleanOrderId = targetOrder.rawId || targetOrder.id.replace(/^#+/, "").trim();
    if (!cleanOrderId || retryingOrderId) return;

    setRetryingOrderId(cleanOrderId);
    setPaymentFeedback(null);

    try {
      const rzpOrderRes = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          amount: Math.round(targetOrder.price * 100),
          currency: "INR",
          receipt: `rcpt_${cleanOrderId}`,
          appOrderId: cleanOrderId,
          notes: {
            appOrderId: cleanOrderId,
          },
        }),
      });

      const rzpOrderData = await rzpOrderRes.json().catch(() => ({}));
      if (!rzpOrderRes.ok || !rzpOrderData.order_id) {
        if (rzpOrderData.alreadyPaid) {
          await fetchCustomerOrders();
          await executeLookup(cleanOrderId);
          setPaymentFeedback({
            orderId: cleanOrderId,
            type: "success",
            text: `Order #${cleanOrderId} is already paid and confirmed.`,
          });
          setRetryingOrderId(null);
          return;
        }
        throw new Error(rzpOrderData.error || "Unable to reopen Razorpay payment for this order.");
      }

      const sdkLoaded = await loadRazorpayScript();
      if (!sdkLoaded || typeof (window as any).Razorpay !== "function") {
        throw new Error("Unable to load Razorpay payment gateway. Please check your internet connection.");
      }

      const keyId = rzpOrderData.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
      if (!keyId) {
        throw new Error("Payment gateway Key ID is not configured.");
      }

      verificationInFlightRef.current = false;

      const rzpOptions: Record<string, any> = {
        key: keyId,
        amount: rzpOrderData.amount,
        currency: rzpOrderData.currency || "INR",
        name: "Occasions Flowers & Gifts",
        description: `Complete Payment for Order #${cleanOrderId}`,
        order_id: rzpOrderData.order_id,
        prefill: {
          name: targetOrder.customerName || user?.name || "",
          email: targetOrder.customerEmail || user?.email || "",
          contact: (targetOrder.customerPhone || user?.phone || "").replace(/\D/g, "").slice(-10),
        },
        notes: {
          appOrderId: cleanOrderId,
        },
        theme: {
          color: "#e4004b",
        },
        modal: {
          ondismiss: function () {
            setRetryingOrderId(null);
            setPaymentFeedback({
              orderId: cleanOrderId,
              type: "info",
              text: `Payment was cancelled. Order #${cleanOrderId} remains Payment Pending so you can retry anytime.`,
            });
          },
        },
        handler: async function (paymentResponse: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) {
          if (verificationInFlightRef.current) return;
          verificationInFlightRef.current = true;

          try {
            const verifyRes = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              credentials: "include",
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                app_order_id: cleanOrderId,
              }),
            });

            const verifyData = await verifyRes.json().catch(() => ({}));
            if (!verifyRes.ok || !verifyData.success) {
              throw new Error(
                verifyData.error ||
                  "Payment verification failed. Please retry or contact support if amount was debited."
              );
            }

            setPaymentFeedback({
              orderId: cleanOrderId,
              type: "success",
              text: `Payment successful! Order #${cleanOrderId} is now Confirmed.`,
            });
            await fetchCustomerOrders();
            await executeLookup(cleanOrderId);
            setInput(cleanOrderId);
          } catch (verErr: any) {
            setPaymentFeedback({
              orderId: cleanOrderId,
              type: "error",
              text: verErr?.message || "Payment verification failed. You can retry payment safely.",
            });
          } finally {
            verificationInFlightRef.current = false;
            setRetryingOrderId(null);
          }
        },
      };

      const rzp = new (window as any).Razorpay(rzpOptions);
      rzp.on("payment.failed", function (response: any) {
        const failureDesc = response?.error?.description || "Transaction declined";
        fetch(`/api/orders/${cleanOrderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "fail",
            notes: `Retry payment failed: ${failureDesc}`,
          }),
        }).catch(() => {});
        setPaymentFeedback({
          orderId: cleanOrderId,
          type: "error",
          text: `Payment failed (${failureDesc}). Order #${cleanOrderId} remains Payment Pending — click Retry Payment to try again.`,
        });
        setRetryingOrderId(null);
      });

      rzp.open();
    } catch (err: any) {
      setPaymentFeedback({
        orderId: cleanOrderId,
        type: "error",
        text: err?.message || "Could not launch Razorpay checkout. Please try again.",
      });
      setRetryingOrderId(null);
    }
  };

  const handleSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    executeLookup(input);
  };

  const handleSelectOrder = (orderId: string) => {
    const clean = orderId.replace(/^#+/, "").trim();
    setInput(clean);
    executeLookup(clean);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const urlId = params.get("orderId") || params.get("id");
      if (urlId) {
        setInput(urlId);
        executeLookup(urlId);
      } else {
        // Auto-focus the input field when entering this page so the text cursor appears immediately
        inputRef.current?.focus();
      }
    }
  }, []);

  const currentStepIndex = order ? STATUS_ORDER.indexOf(order.status) : -1;
  const paymentPendingOrders = customerOrders.filter((o) => o.isPaymentPending);

  return (
    <div className={styles.pageWrapper}>
      <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="lazyOnload" />
      <Navbar />
      <main className={styles.main}>
        {/* ── Hero Banner ── */}
        <section className={styles.heroBanner}>
          <div className={styles.heroBadge}>
            <Truck size={13} />
            <span>Live Tracking</span>
          </div>
          <h1 className={styles.heroTitle}>Track Your Order</h1>
          <p className={styles.heroSubtitle}>Enter your order ID to get real-time delivery updates</p>

          <form onSubmit={handleSearch} className={styles.searchForm}>
            <label
              htmlFor="trackOrderIdInput"
              className={styles.searchBox}
              onClick={() => inputRef.current?.focus()}
            >
              <Search
                size={18}
                className={styles.searchIcon}
                onClick={(e) => {
                  e.stopPropagation();
                  inputRef.current?.focus();
                }}
              />
              <input
                ref={inputRef}
                id="trackOrderIdInput"
                type="text"
                autoFocus
                className={styles.searchInput}
                placeholder="Enter Order ID e.g. 178505"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Order ID"
                autoComplete="off"
              />
            </label>
            <button type="submit" className={styles.searchBtn}>
              Track Now <ChevronRight size={17} strokeWidth={2.5} />
            </button>
          </form>

          {/* Quick-Track: Only this customer's own recent orders */}
          {isAuthenticated && customerOrders.length > 0 && (
            <div className={styles.quickTrackRow}>
              <span className={styles.quickTrackLabel}>Your Recent Orders:</span>
              <div className={styles.quickTrackChips}>
                {customerOrders.slice(0, 4).map((o) => {
                  const isCur = input.trim().replace(/^#+/, "").toUpperCase() === o.id.replace(/^#+/, "").toUpperCase();
                  return (
                    <button
                      key={o.id}
                      type="button"
                      onClick={() => handleSelectOrder(o.id)}
                      className={`${styles.quickChip} ${isCur ? styles.quickChipActive : ""}`}
                      title={`Track Order ${o.id}`}
                    >
                      <Package size={12} />
                      <span>{o.id}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <p className={styles.heroHint}>Your Order ID is in your confirmation email or SMS</p>
        </section>

        {/* ── Result Section ── */}
        {searched && (
          <section className={styles.resultSection}>
            {!order && (
              <>
                {lookupError?.type === "unauthorized" ? (
                  <div className={styles.authRequiredBox}>
                    <Lock size={44} className={styles.authRequiredIcon} />
                    <h2 className={styles.notFoundTitle}>Sign In Required</h2>
                    <p className={styles.notFoundDesc}>
                      {lookupError.message}
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        if (typeof window !== "undefined") {
                          window.dispatchEvent(new CustomEvent("show-signin-modal"));
                        }
                      }}
                      className={styles.errorActionBtn}
                    >
                      Sign In to Account
                    </button>
                  </div>
                ) : lookupError?.type === "forbidden" ? (
                  <div className={styles.forbiddenBox}>
                    <ShieldAlert size={44} className={styles.forbiddenIcon} />
                    <h2 className={styles.notFoundTitle}>Access Denied</h2>
                    <p className={styles.notFoundDesc}>
                      This order was placed by another customer account and cannot be viewed. Please check the Order ID or sign in to the matching account.
                    </p>
                    <a
                      href="https://wa.me/918606464700"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.whatsappLink}
                    >
                      Need help? Chat with Occasions Support
                    </a>
                  </div>
                ) : (
                  <div className={styles.notFound}>
                    <AlertCircle size={44} className={styles.notFoundIcon} />
                    <h2 className={styles.notFoundTitle}>Order not found</h2>
                    <p className={styles.notFoundDesc}>
                      {lookupError?.message || `No order found for "${input.trim()}". Please check the ID and try again.`}
                    </p>
                    <a
                      href="https://wa.me/918606464700"
                      target="_blank"
                      rel="noopener noreferrer"
                      className={styles.whatsappLink}
                    >
                      Chat on WhatsApp for help
                    </a>
                  </div>
                )}
              </>
            )}

            {order && (
              <div className={styles.orderCard}>
                {/* Card header */}
                <div className={styles.orderCardHeader}>
                  <div className={styles.orderIdRow}>
                    <Package size={16} className={styles.orderIdIcon} />
                    <span className={styles.orderIdLabel}>Order ID</span>
                    <strong className={styles.orderIdValue}>{order.id}</strong>
                  </div>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    {order.isPaymentPending && (
                      <span
                        style={{
                          background: "#FEF3C7",
                          color: "#92400E",
                          border: "1px solid #FDE68A",
                          fontSize: "12px",
                          fontWeight: 700,
                          padding: "4px 10px",
                          borderRadius: "9999px",
                        }}
                      >
                        Payment Pending
                      </span>
                    )}
                    <span
                      className={`${styles.statusBadge} ${
                        order.status === "delivered"
                          ? styles.statusDelivered
                          : order.status === "out_for_delivery"
                          ? styles.statusOutForDelivery
                          : styles.statusActive
                      }`}
                      style={
                        order.isPaymentPending
                          ? { backgroundColor: "#FFF1F2", color: "#BE123C", borderColor: "#FECDD3" }
                          : undefined
                      }
                    >
                      {statusLabel(order.status)}
                    </span>
                  </div>
                </div>

                {/* Product row */}
                <div className={styles.productRow}>
                  <div className={styles.productImageWrap}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={order.image}
                      alt={order.product}
                      className={styles.productImage}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src =
                          "https://placehold.co/80x80/F9D7E0/E6004C?text=🌸";
                      }}
                    />
                  </div>
                  <div className={styles.productInfo} style={{ flex: 1 }}>
                    <p className={styles.productName}>{order.product}</p>
                    {order.items.length > 0 && (
                      <p className={styles.productMeta} style={{ flexWrap: "wrap" }}>
                        {order.items.map((it) => `${it.name} × ${it.quantity}`).join(" · ")}
                      </p>
                    )}
                    <p className={styles.productMeta}>Placed: {order.placedAt}</p>
                    <p className={styles.productMeta}>
                      <strong>₹{order.price.toLocaleString("en-IN")}</strong>
                      {order.deliveryCharge === 0 ? (
                        <span className={styles.freeDeliveryBadge}>Free Delivery</span>
                      ) : (
                        <span className={styles.chargeBadge}>Incl. ₹{order.deliveryCharge} delivery</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Payment Pending Action Banner */}
                {order.isPaymentPending && (
                  <div
                    style={{
                      margin: "14px 22px 0",
                      padding: "14px 16px",
                      borderRadius: 12,
                      backgroundColor: "#FFFBEB",
                      border: "1px solid #FDE68A",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "space-between",
                      flexWrap: "wrap",
                      gap: 12,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 13.5, fontWeight: 700, color: "#92400E" }}>
                        Payment Pending · Order Status: Awaiting Payment
                      </div>
                      <div style={{ fontSize: 12.5, color: "#78350F", marginTop: 2 }}>
                        Complete your Razorpay payment of ₹{order.price.toLocaleString("en-IN")} to confirm order {order.id}.
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleRetryPayment(order)}
                      disabled={retryingOrderId === order.rawId}
                      style={{
                        backgroundColor: "#E40345",
                        color: "#FFFFFF",
                        border: "none",
                        borderRadius: 9999,
                        padding: "9px 18px",
                        fontSize: 13,
                        fontWeight: 700,
                        cursor: retryingOrderId === order.rawId ? "not-allowed" : "pointer",
                        display: "inline-flex",
                        alignItems: "center",
                        gap: 6,
                      }}
                    >
                      <CreditCard size={14} />
                      <span>
                        {retryingOrderId === order.rawId ? "Opening Razorpay..." : "Complete Payment"}
                      </span>
                    </button>
                  </div>
                )}

                {paymentFeedback && paymentFeedback.orderId === order.rawId && (
                  <div
                    style={{
                      margin: "12px 22px 0",
                      padding: "10px 14px",
                      borderRadius: 10,
                      fontSize: 12.5,
                      fontWeight: 600,
                      backgroundColor:
                        paymentFeedback.type === "success"
                          ? "#ECFDF5"
                          : paymentFeedback.type === "error"
                            ? "#FEF2F2"
                            : "#FFFBEB",
                      color:
                        paymentFeedback.type === "success"
                          ? "#065F46"
                          : paymentFeedback.type === "error"
                            ? "#991B1B"
                            : "#92400E",
                      border:
                        paymentFeedback.type === "success"
                          ? "1px solid #A7F3D0"
                          : paymentFeedback.type === "error"
                            ? "1px solid #FECACA"
                            : "1px solid #FDE68A",
                    }}
                  >
                    {paymentFeedback.text}
                  </div>
                )}

                {/* Delivery details */}
                <div className={styles.deliveryDetails}>
                  <div className={styles.deliveryDetailRow}>
                    <Clock size={14} className={styles.detailIcon} />
                    <span>
                      <strong>Slot:</strong> {order.deliveryDate} · {order.timeSlot}
                    </span>
                  </div>
                  <div className={styles.deliveryDetailRow}>
                    <MapPin size={14} className={styles.detailIcon} />
                    <span>
                      <strong>Delivering to:</strong> {order.address}
                    </span>
                  </div>
                  {order.rider && (
                    <div className={styles.deliveryDetailRow}>
                      <Truck size={14} className={styles.detailIcon} />
                      <span>
                        <strong>Delivery Partner:</strong> {order.rider}
                      </span>
                      {order.riderPhone && (
                        <a href={`tel:${order.riderPhone}`} className={styles.riderCall}>
                          <Phone size={12} /> Call
                        </a>
                      )}
                    </div>
                  )}
                </div>

                {/* Timeline */}
                <div className={styles.timeline}>
                  {STATUS_STEPS.map((step, idx) => {
                    const Icon = step.icon;
                    const isPast = idx < currentStepIndex;
                    const isCurrent = idx === currentStepIndex;
                    const isFuture = idx > currentStepIndex;
                    return (
                      <div key={step.key} className={styles.timelineStep}>
                        {idx > 0 && (
                          <div
                            className={`${styles.timelineLine} ${
                              isPast || isCurrent ? styles.timelineLineActive : ""
                            }`}
                          />
                        )}
                        <div
                          className={`${styles.timelineNode} ${
                            isPast
                              ? styles.nodeCompleted
                              : isCurrent
                              ? styles.nodeCurrent
                              : styles.nodeFuture
                          }`}
                        >
                          <Icon size={14} strokeWidth={isCurrent ? 2.5 : 2} />
                        </div>
                        <div className={`${styles.timelineLabel} ${isFuture ? styles.labelFuture : ""}`}>
                          <strong>{step.label}</strong>
                          {isCurrent && <span className={styles.timelineSub}>{step.desc}</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Support */}
                <div className={styles.supportRow}>
                  <a
                    href="https://wa.me/918606464700"
                    target="_blank"
                    rel="noopener noreferrer"
                    className={styles.supportBtn}
                  >
                    <MessageCircle size={15} /> WhatsApp Support
                  </a>
                  <a href="tel:+918606464700" className={styles.supportBtn}>
                    <Phone size={15} /> Call Us
                  </a>
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── Customer Orders Section / Empty State / Auth Prompt ── */}
        {isAuthenticated ? (
          loadingCustomerOrders ? (
            <div style={{ textAlign: "center", padding: "60px 20px", color: "#64748b" }}>
              <p>Loading your orders...</p>
            </div>
          ) : customerOrders.length > 0 ? (
            <>
              {/* Dedicated Payment Pending Orders Section */}
              {paymentPendingOrders.length > 0 && (
                <section
                  className={`${styles.availableSection} ${styles.paymentPendingSection}`}
                  style={{ marginBottom: 24 }}
                >
                  <div className={`${styles.availableSectionHeader} ${styles.paymentPendingSectionHeader}`}>
                    <div className={styles.availableTitleWrap}>
                      <div className={styles.availableIconWrap} style={{ backgroundColor: "#FEF3C7" }}>
                        <Clock size={22} color="#B45309" />
                      </div>
                      <div className={styles.paymentPendingSectionTitle}>
                        <h2 className={styles.availableTitle}>Payment Pending Orders</h2>
                        <p className={styles.availableSubtitle}>
                          Complete Razorpay payment to confirm these orders without placing a duplicate order
                        </p>
                      </div>
                    </div>
                    <span
                      className={styles.availableBadge}
                      style={{ backgroundColor: "#FEF3C7", color: "#92400E", borderColor: "#FDE68A" }}
                    >
                      {paymentPendingOrders.length} Pending
                    </span>
                  </div>

                  {paymentFeedback && (
                    <div
                      style={{
                        marginBottom: 14,
                        padding: "10px 14px",
                        borderRadius: 10,
                        fontSize: 13,
                        fontWeight: 600,
                        backgroundColor:
                          paymentFeedback.type === "success"
                            ? "#ECFDF5"
                            : paymentFeedback.type === "error"
                              ? "#FEF2F2"
                              : "#FFFBEB",
                        color:
                          paymentFeedback.type === "success"
                            ? "#065F46"
                            : paymentFeedback.type === "error"
                              ? "#991B1B"
                              : "#92400E",
                        border:
                          paymentFeedback.type === "success"
                            ? "1px solid #A7F3D0"
                            : paymentFeedback.type === "error"
                              ? "1px solid #FECACA"
                              : "1px solid #FDE68A",
                      }}
                    >
                      {paymentFeedback.text}
                    </div>
                  )}

                  <div className={`${styles.availableGrid} ${styles.paymentPendingGrid}`}>
                    {paymentPendingOrders.map((o) => {
                      const isRetrying = retryingOrderId === o.rawId;
                      return (
                        <article
                          key={`pending-${o.id}`}
                          className={styles.availableCard}
                          onClick={() => handleSelectOrder(o.id)}
                          role="button"
                          tabIndex={0}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              handleSelectOrder(o.id);
                            }
                          }}
                        >
                          <div className={styles.availableCardTop}>
                            <div className={styles.availableIdBadge}>
                              <Package size={14} color="#E6004C" />
                              <span>{o.id}</span>
                            </div>
                            <span
                              className={styles.statusPill}
                              style={{ backgroundColor: "#FEF3C7", color: "#92400E", border: "1px solid #FDE68A" }}
                            >
                              Awaiting Payment
                            </span>
                          </div>

                          <div className={`${styles.availableCardBody} ${styles.paymentPendingCardBody}`}>
                            <div className={styles.availableImgWrap}>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={o.image}
                                alt={o.product}
                                className={styles.availableImg}
                                onError={(e) => {
                                  (e.currentTarget as HTMLImageElement).src =
                                    "https://placehold.co/80x80/F9D7E0/E6004C?text=🌸";
                                }}
                              />
                            </div>
                            <div className={`${styles.availableInfo} ${styles.paymentPendingCardInfo}`}>
                              <h3 className={styles.availableProductName}>{o.product}</h3>
                              {o.items.length > 0 && (
                                <p className={styles.availableDate} style={{ marginBottom: 2 }}>
                                  {o.items.map((it) => `${it.name} × ${it.quantity}`).join(", ")}
                                </p>
                              )}
                              <p className={styles.availableDate}>Order Date: {o.placedAt}</p>
                              <p className={styles.availableDate} style={{ color: "#B45309", fontWeight: 600 }}>
                                Payment Status: Payment Pending
                              </p>
                              <div className={`${styles.availablePriceRow} ${styles.paymentPendingPriceRow}`} style={{ marginTop: 8 }}>
                                <span className={styles.availablePrice}>
                                  ₹{o.price.toLocaleString("en-IN")}
                                </span>
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleRetryPayment(o);
                                  }}
                                  disabled={isRetrying}
                                  style={{
                                    backgroundColor: "#E40345",
                                    color: "#FFFFFF",
                                    border: "none",
                                    borderRadius: 9999,
                                    padding: "6px 13px",
                                    fontSize: 12,
                                    fontWeight: 700,
                                    cursor: isRetrying ? "not-allowed" : "pointer",
                                    display: "inline-flex",
                                    alignItems: "center",
                                    gap: 5,
                                  }}
                                >
                                  <CreditCard size={12} />
                                  <span>{isRetrying ? "Opening..." : "Complete Payment"}</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                </section>
              )}

              <section className={styles.availableSection}>
                <div className={styles.availableSectionHeader}>
                  <div className={styles.availableTitleWrap}>
                    <div className={styles.availableIconWrap}>
                      <Package size={22} color="#E6004C" />
                    </div>
                    <div>
                      <h2 className={styles.availableTitle}>Your Orders to Track</h2>
                      <p className={styles.availableSubtitle}>
                        Select any order below to view its live delivery updates and status
                      </p>
                    </div>
                  </div>
                  <span className={styles.availableBadge}>
                    {customerOrders.length} {customerOrders.length === 1 ? "Order" : "Orders"}
                  </span>
                </div>

                <div className={styles.availableGrid}>
                  {customerOrders.map((o) => {
                    const isSelected =
                      order && order.id.replace(/^#+/, "").toUpperCase() === o.id.replace(/^#+/, "").toUpperCase();
                    return (
                      <article
                        key={o.id}
                        className={`${styles.availableCard} ${isSelected ? styles.availableCardSelected : ""}`}
                        onClick={() => handleSelectOrder(o.id)}
                        role="button"
                        tabIndex={0}
                        onKeyDown={(e) => {
                          if (e.key === "Enter" || e.key === " ") {
                            e.preventDefault();
                            handleSelectOrder(o.id);
                          }
                        }}
                      >
                        <div className={styles.availableCardTop}>
                          <div className={styles.availableIdBadge}>
                            <Package size={14} color="#E6004C" />
                            <span>{o.id}</span>
                          </div>
                          <span
                            className={`${styles.statusPill} ${
                              o.status === "delivered"
                                ? styles.pillDelivered
                                : o.status === "out_for_delivery"
                                ? styles.pillOutForDelivery
                                : styles.pillConfirmed
                            }`}
                            style={
                              o.isPaymentPending
                                ? { backgroundColor: "#FEF3C7", color: "#92400E" }
                                : undefined
                            }
                          >
                            {statusLabel(o.status)}
                          </span>
                        </div>

                        <div className={styles.availableCardBody}>
                          <div className={styles.availableImgWrap}>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                              src={o.image}
                              alt={o.product}
                              className={styles.availableImg}
                              onError={(e) => {
                                (e.currentTarget as HTMLImageElement).src =
                                  "https://placehold.co/80x80/F9D7E0/E6004C?text=🌸";
                              }}
                            />
                          </div>
                          <div className={styles.availableInfo}>
                            <h3 className={styles.availableProductName}>{o.product}</h3>
                            <p className={styles.availableDate}>Placed: {o.placedAt}</p>
                            <div className={styles.availablePriceRow}>
                              <span className={styles.availablePrice}>
                                ₹{o.price.toLocaleString("en-IN")}
                              </span>
                              <span className={styles.trackActionBtn}>
                                Track Order <ChevronRight size={14} />
                              </span>
                            </div>
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            </>
          ) : (
            /* New Customer Empty State (Requirement 5) */
            <section className={styles.emptyOrdersSection}>
              <div className={styles.emptyOrdersCard}>
                <div className={styles.emptyIconWrap}>
                  <Package size={36} color="#E6004C" />
                </div>
                <h2 className={styles.emptyTitle}>No Orders Yet</h2>
                <p className={styles.emptyDesc}>
                  You haven&apos;t placed any orders yet. Explore our beautiful flowers and gifts to make someone&apos;s day special!
                </p>
                <Link href="/flower-bouquets" className={styles.shopNowBtn}>
                  <ShoppingBag size={16} />
                  <span>Shop Now</span>
                </Link>
              </div>
            </section>
          )
        ) : (
          /* Unauthenticated Visitor Prompt */
          <section className={styles.authPromptSection}>
            <div className={styles.authPromptCard}>
              <div className={styles.authPromptIconWrap}>
                <Lock size={30} color="#E6004C" />
              </div>
              <h2 className={styles.authPromptTitle}>Sign In to View Your Orders</h2>
              <p className={styles.authPromptDesc}>
                Sign in to your account to view and track your orders automatically, or enter your Order ID above.
              </p>
              <div className={styles.authPromptBtnGroup}>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined") {
                      window.dispatchEvent(new CustomEvent("show-signin-modal"));
                    }
                  }}
                  className={styles.signInBtn}
                >
                  Sign In / Register
                </button>
                <Link href="/flower-bouquets" className={styles.exploreBtn}>
                  Browse Collection
                </Link>
              </div>
            </div>
          </section>
        )}
       </main>
      <Footer />
    </div>
  );
}
