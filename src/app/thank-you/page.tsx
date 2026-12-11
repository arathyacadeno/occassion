"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useCheckout, CompletedOrder } from "@/context/CheckoutContext";
import { useCart } from "@/context/CartContext";
import { CATALOG_PRODUCTS } from "@/data/catalog";
import { ADDON_PRODUCTS } from "@/data/addons";
import {
  Sparkles,
  Phone,
  CreditCard,
  Truck,
  CheckCircle,
  Calendar,
  ShoppingBag,
  ArrowRight,
  Heart,
  MessageCircle,
  Clock,
  XCircle,
} from "lucide-react";
import styles from "./thank-you.module.css";

const fallbackOrder: CompletedOrder = {
  orderId: "ORD123456",
  productId: "birthday-basket",
  productName: "Birthday Flower Basket",
  productImage:
    "https://images.unsplash.com/photo-1561181286-d3fee7d55364?auto=format&fit=crop&w=800&q=80",
  productCategory: "Flower",
  quantity: 1,
  price: 999,
  unitPrice: 999,
  mobileNumber: "+91 9876543210",
  paymentMethod: "UPI",
  paymentStatus: "success",
  orderStatus: "confirmed",
  createdAt: new Date().toISOString(),
  estimatedDelivery: "Today in 2–4 hours (Same-Day Express Delivery)",
};

function getCategoryMainPhoto(order: CompletedOrder): string {
  const pName = (order.productName || "").toLowerCase().trim();

  // 1. Try matching against CATALOG_PRODUCTS
  const catalogMatch = CATALOG_PRODUCTS.find((p) => {
    if (order.productId && p.id === order.productId) return true;
    if (order.productSlug && p.slug === order.productSlug) return true;
    const catName = p.name.toLowerCase().trim();
    return catName === pName || pName.startsWith(catName) || catName.startsWith(pName);
  });
  if (catalogMatch && catalogMatch.image) {
    return catalogMatch.image;
  }

  // 2. Try matching against ADDON_PRODUCTS
  const addonMatch = ADDON_PRODUCTS.find((a) => {
    if (order.productId && a.id === order.productId) return true;
    const aName = a.name.toLowerCase().trim();
    return aName === pName || pName.startsWith(aName) || aName.startsWith(pName);
  });
  if (addonMatch && addonMatch.image) {
    return addonMatch.image;
  }

  // 3. Strip any side-view slice directory or prefix
  if (order.productImage && order.productImage.includes("/side-view/")) {
    return order.productImage
      .replace(/\/side-view\/[0-9]+-/, "/")
      .replace(/\/side-view\/[0-9]+\//, "/")
      .replace(/\/side-view\//, "/");
  }

  return order.productImage || fallbackOrder.productImage;
}

export default function ThankYouPage() {
  const router = useRouter();
  const { completedOrder } = useCheckout();
  const { clearCart } = useCart();
  const [mounted, setMounted] = useState(false);
  const [order, setOrder] = useState<CompletedOrder>(completedOrder || fallbackOrder);
  const [addonsExpanded, setAddonsExpanded] = useState(false);
  const hasRunRef = React.useRef(false);

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    setMounted(true);

    const params = new URLSearchParams(window.location.search);
    const qOrderId = params.get("orderId");
    const isFromOrders = params.get("source") === "orders";

    let initialStoredOrder: CompletedOrder | null = null;
    try {
      const stored = localStorage.getItem("occassions_latest_order");
      if (stored) {
        initialStoredOrder = JSON.parse(stored);
      }
      if (!completedOrder && !qOrderId && initialStoredOrder) {
        setOrder(initialStoredOrder);
      }
    } catch (e) {
      console.error(e);
    }

    const effectiveLookupId =
      qOrderId ||
      (completedOrder && completedOrder.orderId !== fallbackOrder.orderId
        ? completedOrder.orderId
        : initialStoredOrder && initialStoredOrder.orderId !== fallbackOrder.orderId
          ? initialStoredOrder.orderId
          : "");

    if (!isFromOrders && (completedOrder?.paymentStatus || initialStoredOrder?.paymentStatus) === "success") {
      clearCart();
      try {
        localStorage.removeItem("occassions_cart");
      } catch {}
    }

    if (effectiveLookupId) {
      fetch(`/api/orders?id=${encodeURIComponent(effectiveLookupId)}`, {
        credentials: "include",
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data && data.success && data.order) {
            const o = data.order;
            const firstItem = o.items?.[0];
            const totalQty = Array.isArray(o.items)
              ? o.items.reduce((acc: number, it: any) => acc + (Number(it.quantity) || 1), 0)
              : 1;
            const mappedItems = (Array.isArray(o.items) ? o.items : []).map(
              (item: any, index: number) => {
                let catalogImages: string[] = [];
                try {
                  const parsedImages =
                    typeof item.catalog_images === "string"
                      ? JSON.parse(item.catalog_images)
                      : item.catalog_images;
                  catalogImages = Array.isArray(parsedImages)
                    ? parsedImages.filter((image: unknown): image is string => typeof image === "string")
                    : typeof parsedImages === "string"
                      ? [parsedImages]
                      : [];
                } catch {
                  catalogImages =
                    typeof item.catalog_images === "string"
                      ? [item.catalog_images]
                      : [];
                }

                const productId = String(item.product_id || "");
                const productName = String(item.product_name || "");
                const addonMatch = ADDON_PRODUCTS.find(
                  (addon) =>
                    addon.id.toLowerCase() === productId.toLowerCase() ||
                    addon.name.toLowerCase() === productName.toLowerCase()
                );
                const catalogMatch = CATALOG_PRODUCTS.find(
                  (product) =>
                    product.id.toLowerCase() === productId.toLowerCase() ||
                    product.slug.toLowerCase() === productId.toLowerCase() ||
                    product.name.toLowerCase() === productName.toLowerCase()
                );

                return {
                  id: String(item.id || `${o.id}-item-${index}`),
                  slug: productId,
                  name:
                    productId === "cake-blue-floral" ||
                    String(item.product_image || "").includes("blue-floral")
                      ? "Blue Floral Birthday Cake"
                      : productName || "Celebration Flower Arrangement",
                  category:
                    item.category ||
                    item.category_name ||
                    item.product_category ||
                    "",
                  subcategory:
                    item.subcategory || item.flower_type_name || item.flower_type || "",
                  price:
                    item.product_price != null
                      ? Number(item.product_price)
                      : (Number(item.subtotal) || 0) / (Number(item.quantity) || 1),
                  subtotal:
                    Number(item.subtotal) ||
                    (Number(item.product_price) || 0) * (Number(item.quantity) || 1),
                  image:
                    item.product_image ||
                    catalogImages[0] ||
                    addonMatch?.image ||
                    catalogMatch?.image ||
                    fallbackOrder.productImage,
                  quantity: Number(item.quantity) || 1,
                };
              }
            );
            const rawPayStatus = String(o.payment_status || "pending").toLowerCase().trim();
            const rawOrdStatus = String(o.order_status || "pending").toLowerCase().trim();
            const payType = o.paymentMethod?.type || "Online Payment";
            const isCOD = String(payType).trim().toUpperCase() === "COD";

            const resolvedPayStatus: CompletedOrder["paymentStatus"] =
              rawPayStatus === "paid" ? "success" : rawPayStatus === "failed" ? "failed" : "pending";
            const resolvedOrderStatus: CompletedOrder["orderStatus"] =
              rawOrdStatus === "delivered"
                ? "delivered"
                : rawOrdStatus === "cancelled"
                  ? "cancelled"
                  : !isCOD && resolvedPayStatus !== "success"
                    ? "pending_payment"
                    : "confirmed";

            const mappedOrder: CompletedOrder = {
              orderId: o.id,
              productId: firstItem?.product_id || "flower-item",
              productName: mappedItems[0]?.name || "Celebration Flower Arrangement",
              productImage: firstItem?.product_image || fallbackOrder.productImage,
              productCategory: "Fresh Flowers",
              quantity: totalQty,
              price: o.final_amount,
              unitPrice: firstItem?.product_price || o.final_amount,
              mobileNumber:
                o.customer_phone ||
                o.deliveryAddress?.senderMobile ||
                o.deliveryAddress?.receiverMobile ||
                "",
              paymentMethod: payType,
              paymentStatus: resolvedPayStatus,
              orderStatus: resolvedOrderStatus,
              createdAt: o.created_at,
              estimatedDelivery: "Today in 2–4 hours (Same-Day Express Delivery)",
              items: mappedItems,
            };

            setOrder(mappedOrder);

            if (!isFromOrders && resolvedPayStatus === "success") {
              clearCart();
              try {
                localStorage.removeItem("occassions_cart");
              } catch {}
            }
          }
        })
        .catch((e) => console.warn("Could not fetch live order details", e));
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const activeOrder = order.orderId !== fallbackOrder.orderId ? order : (completedOrder || order || fallbackOrder);
  const displayImage = getCategoryMainPhoto(activeOrder);
  const orderItems = activeOrder.items?.length
    ? activeOrder.items
    : [
        {
          id: activeOrder.productId,
          slug: activeOrder.productSlug || activeOrder.productId,
          name: activeOrder.productName,
          category: activeOrder.productCategory,
          price: activeOrder.unitPrice,
          subtotal: activeOrder.price,
          image: activeOrder.productImage,
          quantity: activeOrder.quantity,
        },
      ];
  const isAddonItem = (item: (typeof orderItems)[number]) => {
    const productId = `${item.id} ${item.slug || ""}`.toLowerCase();
    const category = String(item.category || "").toLowerCase().replace(/[^a-z]/g, "");
    return productId.includes("addon-") || category.includes("addon");
  };
  const mainItems = orderItems.filter((item) => !isAddonItem(item));
  const addonItems = orderItems.filter(isAddonItem);
  const pendingHeroImage =
    mainItems[0]?.image || addonItems[0]?.image || displayImage;

  const methodLabel = activeOrder.paymentMethod ? activeOrder.paymentMethod.toUpperCase() : "UPI";
  const isCOD = methodLabel.trim() === "COD";
  const rawPaymentStatus = String(activeOrder.paymentStatus || "pending").toLowerCase().trim();
  const rawOrderStatus = String(activeOrder.orderStatus || "pending").toLowerCase().trim();
  const isCancelled = rawOrderStatus === "cancelled";
  const isDelivered = rawOrderStatus === "delivered";
  const isPaymentPending =
    !isCancelled &&
    !isDelivered &&
    !isCOD &&
    (rawPaymentStatus === "pending" ||
      rawPaymentStatus === "failed" ||
      rawOrderStatus === "pending_payment" ||
      rawPaymentStatus !== "success");

  // Format creation date
  const orderDate = new Date(activeOrder.createdAt).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className={styles.pageWrapper}>
      <Navbar />

      <main
        className={`${styles.mainContainer} ${
          isPaymentPending ? styles.pendingMainContainer : ""
        }`}
      >
        {/* Main 2-Column Hero Card */}
        <div
          className={`${styles.thankYouCard} ${
            isPaymentPending ? styles.paymentPendingCard : ""
          }`}
        >
          {/* Left Column: Large Floral Image Showcase */}
          <div className={styles.imageColumn}>
            <div className={styles.imageWrapper}>
              <img
                src={displayImage}
                alt={activeOrder.productName}
                className={`${styles.heroFloralImg} ${
                  isPaymentPending ? styles.paymentPendingHeroImg : ""
                }`}
              />
            </div>
          </div>

          {/* Right Column: Content & Order Details */}
          <div className={styles.detailsColumn}>
            {/* Floral Greeting / Payment Status Header */}
            <div className={styles.headerSection}>
              {isPaymentPending ? (
                <div className={styles.pendingHeader}>
                  {pendingHeroImage && (
                    <img
                      src={pendingHeroImage}
                      alt={mainItems[0]?.name || activeOrder.productName}
                      className={styles.pendingHeroImage}
                    />
                  )}
                  <div className={styles.pendingHeaderContent}>
                    <h1 className={styles.pageTitle}>Payment Pending</h1>
                    <p className={styles.pendingOrderSummary}>
                      Order #{activeOrder.orderId} · {methodLabel}
                    </p>
                    <p className={styles.prepMessage}>
                      Complete your payment to confirm your order.
                    </p>
                  </div>
                  <div className={styles.pendingHeaderAside}>
                    <span className={styles.pendingBadge}>
                      <Clock size={13} /> Pending
                    </span>
                    <div className={styles.pendingTotalGroup}>
                      <span className={styles.pendingTotal}>
                        ₹{activeOrder.price.toLocaleString("en-IN")}
                      </span>
                      <span className={styles.pendingTotalLabel}>Total amount</span>
                    </div>
                  </div>
                </div>
              ) : isCancelled ? (
                <>
                  <h1 className={styles.pageTitle}>Order Cancelled</h1>
                  <p className={styles.pageSubtitle} style={{ color: "#b91c1c" }}>
                    Order #{activeOrder.orderId} has been cancelled.
                  </p>
                  <p className={styles.prepMessage}>
                    Need help with a refund or new order? Message us on WhatsApp anytime.
                  </p>
                </>
              ) : (
                <>
                  <h1 className={styles.pageTitle}>Thank You for Your Order!</h1>
                  <p className={styles.pageSubtitle}>
                    Your order has been placed successfully.
                  </p>
                  <p className={styles.prepMessage}>
                    We&apos;re preparing something beautiful just for you.
                  </p>
                </>
              )}
            </div>

            {/* Order Confirmation Details Box */}
            <div className={styles.receiptBox}>
              {isPaymentPending ? (
                <div className={styles.pendingReceipt}>
                  <section className={styles.pendingItemsSection}>
                    <h2 className={styles.pendingSectionTitle}>Order Items</h2>
                    <div className={styles.pendingItemsList}>
                      {mainItems.map((item, index) => {
                        const quantity = Number(item.quantity) || 1;
                        const unitPrice = Number(item.price) || 0;
                        const itemTotal =
                          Number(item.subtotal) || unitPrice * quantity;
                        const categoryDetails = [item.category, item.subcategory]
                          .filter(Boolean)
                          .join(" · ");

                        return (
                          <div className={styles.pendingItemRow} key={item.id || index}>
                            {item.image && (
                              <img
                                src={item.image}
                                alt={item.name}
                                className={styles.pendingItemImage}
                              />
                            )}
                            <div className={styles.pendingItemDetails}>
                              <strong className={styles.pendingItemName}>
                                {item.name}
                              </strong>
                              {categoryDetails && (
                                <span className={styles.pendingItemMeta}>
                                  {categoryDetails}
                                </span>
                              )}
                              <span className={styles.pendingItemMeta}>
                                Qty {quantity} · ₹{unitPrice.toLocaleString("en-IN")} each
                              </span>
                            </div>
                            <strong className={styles.pendingItemPrice}>
                              ₹{itemTotal.toLocaleString("en-IN")}
                            </strong>
                          </div>
                        );
                      })}
                    </div>

                    {addonItems.length > 0 && (
                      <div className={styles.addonsDisclosure}>
                        <button
                          type="button"
                          className={styles.addonsToggle}
                          aria-expanded={addonsExpanded}
                          aria-controls="pending-addon-details"
                          onClick={() => setAddonsExpanded((expanded) => !expanded)}
                        >
                          <span>
                            Add-ons <span className={styles.addonsCount}>({addonItems.length})</span>
                          </span>
                          <span className={styles.addonsToggleLabel}>
                            {addonsExpanded ? "Hide Details" : "View Details"}
                            <ArrowRight
                              size={14}
                              className={addonsExpanded ? styles.addonsArrowExpanded : ""}
                            />
                          </span>
                        </button>
                        <div
                          id="pending-addon-details"
                          className={
                            addonsExpanded
                              ? styles.addonsDetailsExpanded
                              : styles.addonsDetailsCollapsed
                          }
                        >
                          <div className={styles.addonsDetailsInner}>
                            {addonItems.map((item, index) => {
                              const quantity = Number(item.quantity) || 1;
                              const unitPrice = Number(item.price) || 0;
                              const itemTotal =
                                Number(item.subtotal) || unitPrice * quantity;
                              const categoryDetails = [item.category, item.subcategory]
                                .filter(Boolean)
                                .join(" · ");

                              return (
                                <div
                                  className={styles.pendingItemRow}
                                  key={item.id || `addon-${index}`}
                                >
                                  {item.image && (
                                    <img
                                      src={item.image}
                                      alt={item.name}
                                      className={styles.pendingItemImage}
                                    />
                                  )}
                                  <div className={styles.pendingItemDetails}>
                                    <strong className={styles.pendingItemName}>
                                      {item.name}
                                    </strong>
                                    {categoryDetails && (
                                      <span className={styles.pendingItemMeta}>
                                        {categoryDetails}
                                      </span>
                                    )}
                                    <span className={styles.pendingItemMeta}>
                                      Qty {quantity} · ₹{unitPrice.toLocaleString("en-IN")} each
                                    </span>
                                  </div>
                                  <strong className={styles.pendingItemPrice}>
                                    ₹{itemTotal.toLocaleString("en-IN")}
                                  </strong>
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}
                  </section>

                  <div className={styles.pendingInfoGrid}>
                    <div className={styles.pendingInfoCell}>
                      <span>Order ID</span>
                      <strong>#{activeOrder.orderId}</strong>
                    </div>
                    <div className={styles.pendingInfoCell}>
                      <span>Order date</span>
                      <strong>{orderDate}</strong>
                    </div>
                    <div className={styles.pendingInfoCell}>
                      <span>Payment method</span>
                      <strong>{methodLabel}</strong>
                    </div>
                    <div className={styles.pendingInfoCell}>
                      <span>Contact number</span>
                      <strong>{activeOrder.mobileNumber || "Registered Mobile"}</strong>
                    </div>
                  </div>

                  <div className={styles.pendingPaymentNotice}>
                    <Clock size={15} />
                    <span>Your order will be confirmed after successful payment.</span>
                  </div>
                </div>
              ) : (
                <>
              <div className={styles.orderInfoList}>
                <div className={`${styles.infoRowItem} ${styles.productsInfoRow}`}>
                  <span className={styles.infoRowLabel}>Products</span>
                  <div className={styles.orderItemsList}>
                    {activeOrder.items?.length ? (
                      activeOrder.items.map((item, index) => {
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

                        return (
                          <div className={styles.orderItemRow} key={item.id || index}>
                            <img
                              src={item.image}
                              alt={item.name}
                              className={styles.orderItemImage}
                            />
                            <div className={styles.orderItemDetails}>
                              <strong className={styles.orderItemName}>{item.name}</strong>
                              {categoryDetails && (
                                <span className={styles.orderItemMeta}>
                                  {categoryDetails}
                                </span>
                              )}
                              <span className={styles.orderItemMeta}>
                                Quantity: {quantity} · ₹
                                {unitPrice.toLocaleString("en-IN")} each · ₹
                                {itemTotal.toLocaleString("en-IN")}
                              </span>
                            </div>
                          </div>
                        );
                      })
                    ) : (
                      <span className={styles.infoRowValueBold}>
                        {activeOrder.productName}
                      </span>
                    )}
                  </div>
                </div>

                <div className={styles.infoRowItem}>
                  <span className={styles.infoRowLabel}>Order ID</span>
                  <span className={styles.infoRowValue}>
                    #{activeOrder.orderId}
                  </span>
                </div>

                <div className={styles.infoRowItem}>
                  <span className={styles.infoRowLabel}>Total</span>
                  <span className={styles.infoRowValuePrice}>
                    ₹{activeOrder.price.toLocaleString("en-IN")}
                  </span>
                </div>

                <div className={styles.infoRowItem}>
                  <span className={styles.infoRowLabel}>Payment</span>
                  <span
                    className={styles.infoRowValue}
                    style={
                      isCancelled ? { color: "#b91c1c", fontWeight: 600 } : undefined
                    }
                  >
                    {isCancelled
                      ? `${methodLabel} · Cancelled`
                      : isCOD
                        ? "Cash on Delivery (COD)"
                        : `${methodLabel} · Paid`}
                  </span>
                </div>
              </div>

              <div className={styles.divider} />

              {/* Metadata Attributes */}
              <div className={styles.metaGrid}>
                <div className={styles.metaCard}>
                  <div className={styles.metaIconCircle}>
                    <Phone size={16} />
                  </div>
                  <div>
                    <span className={styles.metaLabel}>Contact Mobile</span>
                    <span className={styles.metaValue}>
                      {activeOrder.mobileNumber || "Registered Mobile"}
                    </span>
                  </div>
                </div>

                <div className={styles.metaCard}>
                  <div className={styles.metaIconCircle}>
                    <Calendar size={16} />
                  </div>
                  <div>
                    <span className={styles.metaLabel}>Order Placed</span>
                    <span className={styles.metaValue}>{orderDate}</span>
                  </div>
                </div>
              </div>

              {/* Delivery notice */}
              <div className={styles.registeredNotice}>
                {isCancelled ? (
                  <p>
                    This order will not be dispatched. You can place a new order anytime from our floral collection.
                  </p>
                ) : (
                  <p>
                    We&apos;ll keep you updated on your registered mobile number{" "}
                    <strong>{activeOrder.mobileNumber}</strong> with live delivery
                    tracking.
                  </p>
                )}
              </div>

              {/* Status Banner: Payment Pending / Cancelled / WhatsApp Dispatched */}
              {isCancelled ? (
                <div
                  className={styles.whatsappNotice}
                  style={{
                    backgroundColor: "#fef2f2",
                    borderColor: "#fecaca",
                  }}
                >
                  <div
                    className={styles.whatsappIconCircle}
                    style={{ backgroundColor: "#fee2e2" }}
                  >
                    <XCircle size={18} color="#b91c1c" />
                  </div>
                  <div>
                    <div
                      className={styles.whatsappNoticeTitle}
                      style={{ color: "#991b1b" }}
                    >
                      Order Cancelled
                    </div>
                    <p
                      className={styles.whatsappNoticeText}
                      style={{ color: "#991b1b" }}
                    >
                      Order #{activeOrder.orderId} is marked cancelled. Please contact support on +91 9447446008 if you need assistance.
                    </p>
                  </div>
                </div>
              ) : (
                <div className={styles.whatsappNotice}>
                  <div className={styles.whatsappIconCircle}>
                    <MessageCircle size={18} color="#15803d" />
                  </div>
                  <div>
                    <div className={styles.whatsappNoticeTitle}>
                      Order Dispatched to WhatsApp
                    </div>
                    <p className={styles.whatsappNoticeText}>
                      Complete order details, recipient location &amp; contact info have been sent to Occasions business WhatsApp at <strong>+91 9447446008</strong>.
                    </p>
                  </div>
                </div>
              )}
                </>
              )}
            </div>

            {/* Action Buttons */}
            <div className={styles.buttonActionGroup}>
              {isPaymentPending && (
                <Link
                  href={`/track-order?id=${encodeURIComponent(activeOrder.orderId)}`}
                  className={styles.continueShoppingBtn}
                >
                  <CreditCard size={18} />
                  <span>
                    Complete Payment – ₹{activeOrder.price.toLocaleString("en-IN")}
                  </span>
                  <ArrowRight size={16} />
                </Link>
              )}

              <a
                href={`https://api.whatsapp.com/send?phone=919447446008&text=${encodeURIComponent(
                  isPaymentPending
                    ? `Hi Occasions! I have a pending payment for Order #${activeOrder.orderId} (₹${activeOrder.price}). Could you assist me?`
                    : `Hi Occasions! I placed Order #${activeOrder.orderId} for ₹${activeOrder.price}. Could you please confirm the delivery details?`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className={styles.whatsappChatBtn}
              >
                <MessageCircle size={18} />
                <span>
                  {isPaymentPending
                    ? "Need help? Message us on WhatsApp"
                    : "Message Owner on WhatsApp"}
                </span>
              </a>

              {!isPaymentPending ? (
                <button
                  type="button"
                  onClick={() => router.push("/#categories")}
                  className={styles.continueShoppingBtn}
                >
                  <ShoppingBag size={18} />
                  <span>Continue Shopping</span>
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => router.push("/orders")}
                  className={styles.continueShoppingBtn}
                  style={{
                    backgroundColor: "#ffffff",
                    color: "#c21460",
                    border: "1.5px solid #f3c6d8",
                    boxShadow: "none",
                  }}
                >
                  <ShoppingBag size={18} />
                  <span>Back to My Orders</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
