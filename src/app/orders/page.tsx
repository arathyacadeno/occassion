"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCheckout, CompletedOrder } from "@/context/CheckoutContext";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { FLOWER_PRODUCTS } from "@/data/flowerProducts";
import {
  Package,
  Calendar,
  CreditCard,
  CheckCircle2,
  ArrowRight,
  ShoppingBag,
  Clock,
  Sparkles,
  Lock,
  Truck,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import RetryPaymentLink from "@/components/orders/RetryPaymentLink";
import styles from "./orders.module.css";

function getOrderProductHref(order: CompletedOrder): string {
  const pId = (order.productId || "").toLowerCase().trim();
  const pSlug = (order.productSlug || "").toLowerCase().trim();
  const pName = (order.productName || "").toLowerCase().trim();
  const pImg = (order.productImage || "").trim();

  // 1. Direct match in CATALOG_PRODUCTS (/cakes, /flower, /table-decor, /wreaths, /special-occasions)
  const catalogMatch = CATALOG_PRODUCTS.find((p) => {
    const id = p.id.toLowerCase().trim();
    const slug = p.slug.toLowerCase().trim();
    const name = p.name.toLowerCase().trim();

    if (pId && (id === pId || slug === pId)) return true;
    if (pSlug && (slug === pSlug || id === pSlug)) return true;
    if (pImg && (p.image === pImg || (p.images && p.images.includes(pImg)))) return true;
    if (pName && (name === pName || name.includes(pName) || pName.includes(name))) return true;

    return false;
  });

  if (catalogMatch) {
    return `/${catalogMatch.category}/${catalogMatch.slug}`;
  }

  // 2. Direct match in FLOWER_PRODUCTS (/flowers/[category]/[slug])
  const flowerMatch = FLOWER_PRODUCTS.find((p) => {
    const id = p.id.toLowerCase().trim();
    const slug = p.slug.toLowerCase().trim();
    const name = p.name.toLowerCase().trim();

    if (pId && (id === pId || slug === pId)) return true;
    if (pSlug && (slug === pSlug || id === pSlug)) return true;
    if (pImg && (p.image === pImg || (p.images && p.images.includes(pImg)))) return true;
    if (pName && (name === pName || name.includes(pName) || pName.includes(name))) return true;

    return false;
  });

  if (flowerMatch) {
    return `/flowers/${flowerMatch.category}/${flowerMatch.slug}`;
  }

  // 3. Fallbacks to specific product pages based on category keywords
  if (pId.includes("cake") || pName.includes("cake")) {
    const slugCandidate = pId.replace(/^cake-/, "");
    const cakeMatch = CATALOG_PRODUCTS.find(
      (p) =>
        p.category === "cakes" &&
        (p.slug.toLowerCase().includes(slugCandidate) || slugCandidate.includes(p.slug.toLowerCase()))
    );
    if (cakeMatch) return `/cakes/${cakeMatch.slug}`;
    const anyCake = CATALOG_PRODUCTS.find((p) => p.category === "cakes");
    return anyCake ? `/cakes/${anyCake.slug}` : "/cakes";
  }

  if (
    pId.startsWith("bouquet-") ||
    pId.startsWith("flower-") ||
    pName.includes("rose") ||
    pName.includes("flower") ||
    pName.includes("bouquet") ||
    pName.includes("basket")
  ) {
    const slugCandidate = pId.replace(/^(bouquet-|flower-)/, "");
    const flowerSlugMatch = CATALOG_PRODUCTS.find(
      (p) =>
        p.category === "flower" &&
        (p.slug.toLowerCase().includes(slugCandidate) || slugCandidate.includes(p.slug.toLowerCase()))
    );
    if (flowerSlugMatch) return `/flower/${flowerSlugMatch.slug}`;
    const anyFlower = CATALOG_PRODUCTS.find((p) => p.category === "flower");
    return anyFlower ? `/flower/${anyFlower.slug}` : "/flower-bouquets";
  }

  if (pId.includes("wreath") || pName.includes("wreath")) {
    const wreathMatch = CATALOG_PRODUCTS.find((p) => p.category === "wreaths");
    return wreathMatch ? `/wreaths/${wreathMatch.slug}` : "/wreaths";
  }

  if (pId.includes("table") || pName.includes("table")) {
    const tableMatch = CATALOG_PRODUCTS.find((p) => p.category === "table-decor");
    return tableMatch ? `/table-decor/${tableMatch.slug}` : "/table-decor";
  }

  const defaultFlower = CATALOG_PRODUCTS.find((p) => p.category === "flower");
  return defaultFlower ? `/flower/${defaultFlower.slug}` : "/flower-bouquets";
}

export default function OrdersPage() {
  const { viewOrder } = useCheckout();
  const { user, isAuthenticated, isLoading: authLoading, getAuthHeaders } = useAuth();
  const [dbOrders, setDbOrders] = useState<CompletedOrder[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [ordersError, setOrdersError] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    setDbOrders([]);
    setOrdersError(null);
    if (!isAuthenticated) {
      setLoadingOrders(false);
      return;
    }

    setLoadingOrders(true);
    fetch("/api/orders?customerOnly=true", {
      credentials: "include",
      headers: getAuthHeaders(),
    })
      .then(async (res) => {
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          throw new Error(data?.error || "Unable to load your orders.");
        }
        if (!data?.success || !Array.isArray(data.orders)) {
          throw new Error(data?.error || "The orders response was invalid.");
        }
        return data;
      })
      .then((data) => {
        const mapped: CompletedOrder[] = data.orders.map((o: any) => {
            const firstItem = o.items?.[0];
            const pId = (firstItem?.product_id || "").toLowerCase().trim();
            const pImg = (firstItem?.product_image || "").trim();
            const pName = (firstItem?.product_name || "").toLowerCase().trim();

            const matchedProduct =
              CATALOG_PRODUCTS.find(
                (p) =>
                  p.id.toLowerCase() === pId ||
                  p.slug.toLowerCase() === pId ||
                  (pImg && (p.image === pImg || (p.images && p.images.includes(pImg)))) ||
                  (pName && p.name.toLowerCase() === pName)
              ) ||
              FLOWER_PRODUCTS.find(
                (p) =>
                  p.id.toLowerCase() === pId ||
                  p.slug.toLowerCase() === pId ||
                  (pImg && (p.image === pImg || (p.images && p.images.includes(pImg)))) ||
                  (pName && p.name.toLowerCase() === pName)
              );

            const resolvedName =
              firstItem?.product_id === "cake-blue-floral" || pImg.includes("blue-floral")
                ? "Blue Floral Birthday Cake"
                : firstItem?.product_name || matchedProduct?.name || "Handcrafted Fresh Arrangement";
            const orderItems = (Array.isArray(o.items) ? o.items : []).map(
              (item: any, index: number) => {
                const quantity = Number(item.quantity) || 1;
                const price =
                  item.product_price != null
                    ? Number(item.product_price)
                    : (Number(item.subtotal) || 0) / quantity;
                return {
                  id: String(item.id || `${o.id}-item-${index}`),
                  slug: String(item.product_id || ""),
                  name:
                    item.product_id === "cake-blue-floral" ||
                    String(item.product_image || "").includes("blue-floral")
                      ? "Blue Floral Birthday Cake"
                      : item.product_name || "Handcrafted Fresh Arrangement",
                  category:
                    item.category ||
                    item.category_name ||
                    item.product_category ||
                    "",
                  subcategory:
                    item.subcategory || item.flower_type_name || item.flower_type || "",
                  price,
                  subtotal: Number(item.subtotal) || price * quantity,
                  image:
                    item.product_image ||
                    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
                  quantity,
                };
              }
            );
            if (orderItems.length === 0) {
              orderItems.push({
                id: `${o.id}-item-0`,
                slug: firstItem?.product_id || "flower-item",
                name: resolvedName,
                category:
                  (matchedProduct && "categoryLabel" in matchedProduct
                    ? (matchedProduct as any).categoryLabel
                    : (matchedProduct as any)?.category) || "Fresh Flowers",
                subcategory: "",
                price: Number(o.final_amount) || 0,
                subtotal: Number(o.final_amount) || 0,
                image:
                  firstItem?.product_image ||
                  "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
                quantity: Number(firstItem?.quantity) || 1,
              });
            }

            const payMethodType = String(o.paymentMethod?.type || "Online Payment");
            const isCOD = payMethodType.trim().toUpperCase() === "COD";
            const rawPayStatus = String(o.payment_status || "pending").toLowerCase().trim();
            const rawOrdStatus = String(o.order_status || "pending").toLowerCase().trim();
            const isTerminalOrder =
              rawOrdStatus === "cancelled" ||
              rawOrdStatus === "delivered" ||
              rawOrdStatus === "completed" ||
              rawOrdStatus === "fulfilled";
            const isPayPending =
              !isCOD &&
              (rawPayStatus === "pending" || rawPayStatus === "failed") &&
              !isTerminalOrder;
            const paymentStatus: CompletedOrder["paymentStatus"] =
              rawPayStatus === "paid" ||
              rawPayStatus === "success" ||
              rawPayStatus === "captured"
                ? "success"
                : rawPayStatus === "failed"
                  ? "failed"
                  : rawPayStatus === "refunded"
                    ? "refunded"
                    : "pending";

            return {
              orderId: o.id,
              productId: firstItem?.product_id || "flower-item",
              productSlug: matchedProduct?.slug,
              productName: orderItems[0].name,
              productImage: orderItems[0].image,
              productCategory:
                (matchedProduct && "categoryLabel" in matchedProduct
                  ? (matchedProduct as any).categoryLabel
                  : (matchedProduct as any)?.category) || "Fresh Flowers",
              quantity: orderItems[0].quantity,
              price: o.final_amount,
              unitPrice: orderItems[0].price || o.final_amount,
              mobileNumber: o.customer_phone || o.deliveryAddress?.senderMobile || o.deliveryAddress?.receiverMobile || "",
              paymentMethod: payMethodType,
              paymentStatus,
              orderStatus: isPayPending ? "pending_payment" : rawOrdStatus,
              createdAt: o.created_at,
              estimatedDelivery: "Delivered to Calicut",
              items: orderItems,
            };
        });
        setDbOrders(mapped);
      })
      .catch((e) => {
        console.warn("Failed to fetch live orders", e);
        setDbOrders([]);
        setOrdersError(
          e instanceof Error ? e.message : "Unable to load your orders. Please try again."
        );
      })
      .finally(() => setLoadingOrders(false));
  }, [isAuthenticated, getAuthHeaders]);

  const orders = dbOrders;

  if (!mounted) {
    return null;
  }

  if (authLoading) {
    return (
      <div className={styles.pageWrapper}>
        <Navbar />
        <main className={`${styles.mainContainer} ${styles.emptyMainContainer}`}>
          <div style={{ textAlign: "center", padding: "80px 20px", color: "#64748b" }}>
            <p>Checking account...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className={styles.pageWrapper}>
        <Navbar />
        <main className={`${styles.mainContainer} ${styles.emptyMainContainer}`}>
          <div className={styles.authRequiredCard}>
            <div className={styles.authIconWrap}>
              <Lock size={32} strokeWidth={2.2} />
            </div>
            <h1 className={styles.authTitle}>Sign In to View Your Orders</h1>
            <p className={styles.authDesc}>
              Please sign in or register to access your personalized order history, track live delivery status, and view invoices.
            </p>
            <div className={styles.authBtnGroup}>
              <button
                type="button"
                onClick={() => {
                  if (typeof window !== "undefined") {
                    window.dispatchEvent(new CustomEvent("show-signin-modal"));
                  }
                }}
                className={styles.signInBtn}
              >
                <span>Sign In / Register</span>
              </button>
              <Link href="/" className={styles.browseBtn}>
                Explore Collection
              </Link>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main className={`${styles.mainContainer} ${orders.length === 0 ? styles.emptyMainContainer : ""}`}>
        {/* Header - only rendered when there are orders */}
        {orders.length > 0 && (
          <div className={styles.headerRow}>
            <div>
              <h1 className={styles.pageTitle}>My Orders</h1>
              <p className={styles.pageSubtitle}>
                {`Welcome back, ${user?.name || "Customer"}. You have placed ${orders.length} ${
                  orders.length === 1 ? "order" : "orders"
                } with Occasions Florist.`}
              </p>
            </div>
          </div>
        )}

        {/* Orders List or Empty State */}
        {loadingOrders ? (
          <div style={{ textAlign: "center", padding: "80px 20px", color: "#64748b" }}>
            <p>Loading your orders...</p>
          </div>
        ) : orders.length > 0 ? (
          <div className={styles.ordersList}>
            {orders.map((order) => {
              const formattedDate = new Date(order.createdAt).toLocaleDateString(
                "en-IN",
                {
                  day: "numeric",
                  month: "short",
                  year: "numeric",
                }
              );

              const normalizedOrderStatus = String(order.orderStatus || "pending")
                .toLowerCase()
                .trim();
              const isCOD = order.paymentMethod.trim().toUpperCase() === "COD";
              const isTerminalOrder = [
                "cancelled",
                "delivered",
                "completed",
                "fulfilled",
              ].includes(normalizedOrderStatus);
              const isPaymentFailed =
                !isCOD &&
                order.paymentStatus === "failed" &&
                !isTerminalOrder;
              const isPaymentPending =
                !isCOD &&
                order.paymentStatus === "pending" &&
                !isTerminalOrder;
              const canRetryPayment = isPaymentPending || isPaymentFailed;
              const displayOrderStatus = normalizedOrderStatus
                .replace(/[_-]/g, " ")
                .replace(/\b\w/g, (letter) => letter.toUpperCase());
              const statusLabel = isPaymentFailed
                ? "Payment Failed"
                : isPaymentPending
                  ? "Awaiting Payment · Payment Pending"
                  : displayOrderStatus;
              const paymentLabel = isCOD
                ? "Cash on Delivery"
                : order.paymentStatus === "failed"
                  ? `Payment Failed (${order.paymentMethod})`
                  : order.paymentStatus === "pending"
                    ? `Payment Pending (${order.paymentMethod})`
                    : order.paymentStatus === "refunded"
                      ? "Payment Refunded"
                      : `Payment Successful · Paid via ${order.paymentMethod}`;

              return (
                <article key={order.orderId} className={styles.orderCard}>
                  {/* Card Header */}
                  <div className={styles.cardHeader}>
                    <div className={styles.headerLeft}>
                      <span className={styles.orderIdBadge}>
                        <Package size={17} color="#c21460" />
                        #{order.orderId}
                      </span>
                      <span className={styles.orderDateText}>
                        <Calendar size={14} />
                        Placed on {formattedDate}
                      </span>
                    </div>

                    <div className={styles.headerRight}>
                      {isPaymentPending || isPaymentFailed ? (
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            gap: 5,
                            padding: "5px 12px",
                            borderRadius: 9999,
                            fontSize: "0.78rem",
                            fontWeight: 700,
                            backgroundColor: isPaymentFailed ? "#FEE2E2" : "#FEF3C7",
                            color: isPaymentFailed ? "#991B1B" : "#92400E",
                            border: `1px solid ${isPaymentFailed ? "#FECACA" : "#FDE68A"}`,
                          }}
                        >
                          {isPaymentFailed ? (
                            <CreditCard size={13} />
                          ) : (
                            <Clock size={13} />
                          )}
                          {statusLabel}
                        </span>
                      ) : (
                        <span
                          className={
                            ["cancelled", "delivered", "completed", "fulfilled"].includes(
                              normalizedOrderStatus
                            )
                              ? styles.statusDelivered
                              : styles.statusConfirmed
                          }
                        >
                          <CheckCircle2 size={13} /> {statusLabel}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Card Body */}
                  {(() => {
                    const productHref = getOrderProductHref(order);
                    return (
                      <div className={styles.cardBody}>
                        <div className={styles.orderItemsBlock}>
                          {(order.items || []).map((item, index) => {
                            const quantity = Number(item.quantity) || 1;
                            const unitPrice = Number(item.price) || 0;
                            const itemTotal =
                              Number(item.subtotal) || unitPrice * quantity;
                            const categoryDetails = [
                              item.category,
                              item.subcategory,
                            ]
                              .filter(Boolean)
                              .join(" · ");

                            return index === 0 ? (
                              <div className={styles.productInfoBlock} key={item.id}>
                                <Link
                                  href={productHref}
                                  className={styles.productImageLink}
                                  title={`View ${item.name}`}
                                >
                                  <img
                                    src={item.image}
                                    alt={item.name}
                                    className={styles.productImage}
                                  />
                                </Link>
                                <div className={styles.detailsCol}>
                                  <Link href={productHref} className={styles.productTitleLink}>
                                    <h3 className={styles.productTitle}>{item.name}</h3>
                                  </Link>
                                  {categoryDetails && (
                                    <p className={styles.itemSubtext}>{categoryDetails}</p>
                                  )}
                                  <p className={styles.itemSubtext}>
                                    Quantity: {quantity} · ₹{unitPrice.toLocaleString("en-IN")} each
                                    {quantity > 1 &&
                                      ` · Item total: ₹${itemTotal.toLocaleString("en-IN")}`}
                                  </p>
                                  <span className={styles.paymentTag}>
                                    <CreditCard size={13} />
                                    {paymentLabel}
                                  </span>
                                  {isPaymentFailed && (
                                    <p className={styles.itemSubtext}>
                                      Payment was unsuccessful. Retry to complete this order.
                                    </p>
                                  )}
                                </div>
                              </div>
                            ) : (
                              <div className={styles.additionalOrderItem} key={item.id}>
                                <img
                                  src={item.image}
                                  alt={item.name}
                                  className={styles.additionalOrderImage}
                                />
                                <div className={styles.additionalOrderDetails}>
                                  <strong className={styles.additionalOrderName}>
                                    {item.name}
                                  </strong>
                                  {categoryDetails && (
                                    <span className={styles.additionalOrderMeta}>
                                      {categoryDetails}
                                    </span>
                                  )}
                                  <span className={styles.additionalOrderMeta}>
                                    Quantity: {quantity} · ₹
                                    {unitPrice.toLocaleString("en-IN")} each · Item total: ₹
                                    {itemTotal.toLocaleString("en-IN")}
                                  </span>
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Price and Actions */}
                        <div className={styles.cardPriceAndActions}>
                          <div className={styles.priceBlock}>
                            <span className={styles.priceLabel}>Total Amount</span>
                            <span className={styles.priceValue}>
                              ₹{order.price.toLocaleString("en-IN")}
                            </span>
                          </div>

                          <div className={styles.actionsGroup}>
                            <button
                              type="button"
                              onClick={() => viewOrder(order)}
                              className={styles.viewDetailsBtn}
                              title="View receipt and order details"
                            >
                              <span>View Details</span>
                              <ArrowRight size={15} />
                            </button>

                            {canRetryPayment ? (
                              <RetryPaymentLink
                                orderId={order.orderId}
                                amount={order.price}
                                customerName={user?.name || ""}
                                customerEmail={user?.email || ""}
                                customerPhone={order.mobileNumber}
                                authHeaders={getAuthHeaders()}
                                buttonLabel={isPaymentFailed ? "Retry Payment" : "Complete Payment"}
                                className={styles.trackOrderBtn}
                                onPaymentComplete={() =>
                                  setDbOrders((current) =>
                                    current.map((item) =>
                                      item.orderId === order.orderId
                                        ? {
                                            ...item,
                                            paymentStatus: "success",
                                            orderStatus:
                                              item.orderStatus === "pending_payment"
                                                ? "confirmed"
                                                : item.orderStatus,
                                          }
                                        : item
                                    )
                                  )
                                }
                              />
                            ) : ordersError ? (
                              <div className={styles.emptyStateCard}>
                                <h2 className={styles.emptyTitle}>Unable to Load Orders</h2>
                                <p className={styles.emptyDesc}>{ordersError}</p>
                              </div>
                            ) : (
                              <Link
                                href={`/track-order?id=${encodeURIComponent(order.orderId)}`}
                                className={styles.trackOrderBtn}
                                title={`Track delivery of #${order.orderId}`}
                              >
                                <Truck size={14} />
                                <span>Track Order</span>
                              </Link>
                            )}

                            <Link 
                              href={productHref} 
                              className={styles.reorderBtn}
                              title={`Reorder ${order.productName}`}
                            >
                              Reorder
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  })()}
                </article>
              );
            })}
          </div>
        ) : (
          /* Empty State */
          <div className={styles.emptyStateCard}>
            <img
              src="/images/no-orders.png"
              alt="No orders yet"
              className={styles.emptyStateIllustration}
            />
            <h2 className={styles.emptyTitle}>No Orders Yet</h2>
            <p className={styles.emptyDesc}>
              You haven&apos;t placed any orders yet. Explore our beautiful flowers and gifts to make someone&apos;s day special!
            </p>
            <Link href="/flower-bouquets" className={styles.startShoppingBtn}>
              Shop Now
            </Link>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
