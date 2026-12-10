"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  X,
  Package,
  User,
  MapPin,
  Calendar,
  Clock,
  CreditCard,
  Gift,
  CheckCircle2,
  AlertCircle,
  Phone,
  Mail,
  Building,
  ShieldCheck,
  Lock,
  RefreshCw,
  ExternalLink,
  Tag,
  DollarSign,
  FileText,
  Truck,
} from "lucide-react";
import { useScrollLock } from "@/lib/scrollLock";
import { useAuth } from "@/context/AuthContext";

interface OrderItemCustomization {
  cakeMessage?: string | null;
  cakeColor?: string | null;
  additionalInstructions?: string | null;
  customNote?: string;
  customMeta?: Record<string, unknown>;
  customization?: Record<string, unknown>;
}

function parseItemCustomization(value: OrderItem["customization_data"]): OrderItemCustomization {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as OrderItemCustomization)
        : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as OrderItemCustomization)
    : {};
}

function displayCustomizationValue(value: unknown): string {
  if (typeof value === "string" || typeof value === "number") return String(value);
  return "";
}

interface OrderItem {
  id: string;
  order_id: string;
  product_id: string;
  product_name: string;
  product_price: number | string;
  quantity: number | string;
  product_image?: string | null;
  subtotal: number | string;
  customization_data?: string | Record<string, unknown> | null;
  category?: string;
  product_category?: string;
  category_name?: string;
  subcategory?: string | null;
}

interface OrderDetails {
  id: string;
  user_id?: string | null;
  customer_name?: string;
  customer_email?: string;
  customer_phone?: string;
  subtotal?: number | string;
  delivery_charge?: number | string;
  discount?: number | string;
  final_amount: number | string;
  coupon_code?: string | null;
  payment_status: string;
  order_status: string;
  notes?: string;
  created_at?: string;
  updated_at?: string;
  deliveryAddress?: {
    senderName?: string;
    senderMobile?: string;
    senderEmail?: string;
    senderHouseBuilding?: string;
    senderStreet?: string;
    senderLandmark?: string;
    senderCity?: string;
    senderState?: string;
    senderPinCode?: string;
    receiverName?: string;
    receiverMobile?: string;
    receiverEmail?: string;
    altMobile?: string;
    phone2?: string;
    houseBuilding?: string;
    house?: string;
    street?: string;
    landmark?: string;
    area?: string;
    city?: string;
    district?: string;
    state?: string;
    pinCode?: string;
    pin_code?: string;
    deliveryDate?: string;
    deliveryTime?: string;
    deliveryInstructions?: string;
    instructions?: string;
    specialInstructions?: string;
    giftMessage?: string;
    cardMessage?: string;
    cakeMessage?: string;
    customization?: any;
    flowerPreferences?: string;
    [key: string]: any;
  };
  paymentMethod?: {
    type?: string;
    label?: string;
    razorpay_payment_id?: string;
    razorpay_order_id?: string;
    transaction_id?: string;
    [key: string]: any;
  };
  trackingTimeline?: any[];
  items?: OrderItem[];
}

interface OrderDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  orderId: string | null;
  initialOrderData?: any | null;
  onUpdateStatus?: (orderId: string, newStatus: string) => Promise<void> | void;
}

export default function OrderDetailsModal({
  isOpen,
  onClose,
  orderId,
  initialOrderData,
  onUpdateStatus,
}: OrderDetailsModalProps) {
  const { getAuthHeaders } = useAuth();
  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [updatingStatus, setUpdatingStatus] = useState<boolean>(false);

  // Lock background scroll when open
  useScrollLock(isOpen);

  const fetchOrderDetails = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const cleanId = String(id).trim().replace(/^#+/, "");
      const res = await fetch(`/api/orders/${encodeURIComponent(cleanId)}`, {
        credentials: "include",
        cache: "no-store",
        headers: { "Cache-Control": "no-cache", ...getAuthHeaders() },
      });
      const data = await res.json();
      if (res.ok && data.success && data.order) {
        setOrder(data.order);
      } else {
        setError(data.error || "Unable to retrieve order details. Please verify your connection.");
      }
    } catch (err: any) {
      console.error("Order details fetch error:", err);
      setError(err.message || "Failed to load order information.");
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    if (isOpen && orderId) {
      if (initialOrderData && String(initialOrderData.id).replace(/^#+/, "") === String(orderId).replace(/^#+/, "")) {
        // Preload immediate data for instant modal render, then fetch freshest full record
        setOrder(initialOrderData);
      }
      fetchOrderDetails(orderId);
    } else if (!isOpen) {
      setOrder(null);
      setError(null);
    }
  }, [isOpen, orderId, initialOrderData, fetchOrderDetails]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleStatusChange = async (newStatus: string) => {
    if (!order) return;
    setUpdatingStatus(true);
    try {
      if (onUpdateStatus) {
        await onUpdateStatus(order.id, newStatus);
      } else {
        const cleanId = String(order.id).replace(/^#+/, "");
        const res = await fetch(`/api/orders/${cleanId}`, {
          method: "PATCH",
          credentials: "include",
          headers: { "Content-Type": "application/json", ...getAuthHeaders() },
          body: JSON.stringify({ status: newStatus }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          throw new Error(data.error || "Failed to update status");
        }
      }
      setOrder((prev) => (prev ? { ...prev, order_status: newStatus } : prev));
    } catch (err: any) {
      alert(err.message || "Could not update order status");
    } finally {
      setUpdatingStatus(false);
    }
  };

  // Helper date formatter
  const formatDate = (isoString?: string) => {
    if (!isoString) return "—";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return isoString;
      return d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  const formatTime = (isoString?: string) => {
    if (!isoString) return "—";
    try {
      const d = new Date(isoString);
      if (isNaN(d.getTime())) return "—";
      return d.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
      });
    } catch {
      return "—";
    }
  };

  // Status Styling Helpers
  const getFulfillmentBadge = (status?: string) => {
    const s = (status || "pending").toLowerCase();
    switch (s) {
      case "confirmed":
        return { bg: "#dcfce7", color: "#166534", border: "#bbf7d0", label: "Confirmed" };
      case "preparing":
        return { bg: "#e0f2fe", color: "#0369a1", border: "#bae6fd", label: "Floral Crafting" };
      case "out_for_delivery":
        return { bg: "#fef3c7", color: "#b45309", border: "#fde68a", label: "Out for Delivery" };
      case "delivered":
        return { bg: "#d1fae5", color: "#065f46", border: "#a7f3d0", label: "Delivered" };
      case "cancelled":
        return { bg: "#fee2e2", color: "#991b1b", border: "#fecaca", label: "Cancelled" };
      default:
        return { bg: "#f1f5f9", color: "#475569", border: "#e2e8f0", label: "Pending" };
    }
  };

  const getPaymentBadge = (status?: string) => {
    const s = (status || "pending").toLowerCase();
    switch (s) {
      case "paid":
      case "success":
        return { bg: "#dcfce7", color: "#166534", border: "#bbf7d0", dot: "#22c55e", label: "Paid" };
      case "failed":
      case "error":
        return { bg: "#fee2e2", color: "#991b1b", border: "#fecaca", dot: "#ef4444", label: "Failed" };
      case "refunded":
        return { bg: "#f3e8ff", color: "#7e22ce", border: "#e9d5ff", dot: "#a855f7", label: "Refunded" };
      case "unpaid":
        return { bg: "#f1f5f9", color: "#475569", border: "#cbd5e1", dot: "#64748b", label: "Unpaid" };
      default:
        return { bg: "#fef3c7", color: "#b45309", border: "#fde68a", dot: "#f59e0b", label: "Pending" };
    }
  };

  const delivery = order?.deliveryAddress || {};
  const payment = order?.paymentMethod || {};
  const items = order?.items || [];
  const fulfillBadge = getFulfillmentBadge(order?.order_status);
  const payBadge = getPaymentBadge(order?.payment_status);

  // Address compilation
  const fullAddressLines = [
    delivery.houseBuilding || delivery.house,
    delivery.street,
    delivery.landmark || delivery.area,
    delivery.city || "Kozhikode (Calicut)",
    delivery.district || "Kozhikode",
    delivery.state || "Kerala",
    delivery.pinCode ? `PIN: ${delivery.pinCode}` : delivery.pin_code ? `PIN: ${delivery.pin_code}` : null,
  ].filter(Boolean);

  const senderAddressLines = [
    delivery.senderHouseBuilding,
    delivery.senderStreet,
    delivery.senderLandmark,
    delivery.senderCity,
    delivery.senderState,
    delivery.senderPinCode ? `PIN: ${delivery.senderPinCode}` : null,
  ].filter(Boolean);

  // Razorpay & Transaction details extraction
  const rzpPaymentId =
    payment.razorpay_payment_id ||
    (order?.notes && order.notes.match(/Razorpay:\s*(pay_[A-Za-z0-9]+)/i)?.[1]) ||
    null;
  const rzpOrderId =
    payment.razorpay_order_id ||
    (order?.notes && order.notes.match(/(order_[A-Za-z0-9]+)/i)?.[1]) ||
    null;
  const isCOD = payment.type === "COD" || (payment.label && payment.label.toLowerCase().includes("cash"));
  const isPaymentFailed = (order?.payment_status || "").toLowerCase() === "failed";
  const isPaymentVerified = ["paid", "success"].includes((order?.payment_status || "").toLowerCase());
  const serverVerification = payment.server_verification || {};

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        backgroundColor: "rgba(15, 23, 42, 0.65)",
        backdropFilter: "blur(4px)",
        zIndex: 9999,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
        overscrollBehavior: "contain",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: 20,
          width: "100%",
          maxWidth: "1000px",
          maxHeight: "92vh",
          display: "flex",
          flexDirection: "column",
          boxShadow: "0 25px 50px -12px rgba(131, 24, 67, 0.25)",
          overflow: "hidden",
          border: "1px solid #fbcfe8",
        }}
      >
        {/* ================= STICKY HEADER ================= */}
        <div
          style={{
            padding: "18px 24px",
            borderBottom: "1px solid #fce7f3",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "linear-gradient(to right, #fdf2f8, #ffffff)",
            flexShrink: 0,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <div
              style={{
                width: 38,
                height: 38,
                borderRadius: 10,
                backgroundColor: "#831843",
                color: "#ffffff",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Package size={20} />
            </div>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <h2 style={{ margin: 0, fontSize: "1.2rem", fontWeight: 800, color: "#831843" }}>
                  Order #{order?.id || orderId}
                </h2>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "3px 9px",
                    borderRadius: 20,
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    background: fulfillBadge.bg,
                    color: fulfillBadge.color,
                    border: `1px solid ${fulfillBadge.border}`,
                  }}
                >
                  {fulfillBadge.label}
                </span>
                <span
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 5,
                    padding: "3px 9px",
                    borderRadius: 20,
                    fontSize: "0.75rem",
                    fontWeight: 700,
                    background: payBadge.bg,
                    color: payBadge.color,
                    border: `1px solid ${payBadge.border}`,
                  }}
                >
                  <span
                    style={{
                      width: 6,
                      height: 6,
                      borderRadius: "50%",
                      backgroundColor: payBadge.dot,
                    }}
                  />
                  {payBadge.label}
                </span>
              </div>
              <div style={{ fontSize: "0.8rem", color: "#64748b", marginTop: 2 }}>
                Placed on {formatDate(order?.created_at)} at {formatTime(order?.created_at)}
              </div>
            </div>
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {orderId && (
              <button
                type="button"
                onClick={() => fetchOrderDetails(orderId)}
                title="Refresh Order Data"
                style={{
                  background: "#fdf2f8",
                  border: "1px solid #fbcfe8",
                  borderRadius: "50%",
                  width: 34,
                  height: 34,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: "pointer",
                  color: "#831843",
                }}
              >
                <RefreshCw size={15} className={loading ? "animate-spin" : ""} />
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                background: "#f1f5f9",
                border: "none",
                borderRadius: "50%",
                width: 34,
                height: 34,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                color: "#475569",
                transition: "background 0.15s ease",
              }}
              aria-label="Close modal"
            >
              <X size={18} />
            </button>
          </div>
        </div>

        {/* ================= MODAL BODY ================= */}
        <div
          style={{
            padding: "24px",
            overflowY: "auto",
            display: "flex",
            flexDirection: "column",
            gap: 20,
            background: "#fcf8f9",
          }}
        >
          {loading && !order ? (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                padding: "60px 20px",
                gap: 14,
              }}
            >
              <div
                style={{
                  width: 44,
                  height: 44,
                  borderRadius: "50%",
                  border: "3px solid #fbcfe8",
                  borderTopColor: "#db2777",
                  animation: "spin 1s linear infinite",
                }}
              />
              <div style={{ fontWeight: 600, color: "#831843", fontSize: "0.95rem" }}>
                Loading customer order #{orderId}...
              </div>
            </div>
          ) : error && !order ? (
            <div
              style={{
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
                borderRadius: 14,
                padding: "24px",
                textAlign: "center",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                gap: 12,
              }}
            >
              <AlertCircle size={36} color="#ef4444" />
              <div>
                <div style={{ fontWeight: 700, color: "#991b1b", fontSize: "1rem" }}>
                  Unable to Load Order Information
                </div>
                <div style={{ color: "#7f1d1d", fontSize: "0.85rem", marginTop: 4 }}>
                  {error}
                </div>
              </div>
              {orderId && (
                <button
                  type="button"
                  onClick={() => fetchOrderDetails(orderId)}
                  style={{
                    backgroundColor: "#831843",
                    color: "#ffffff",
                    padding: "8px 18px",
                    borderRadius: 8,
                    border: "none",
                    fontWeight: 600,
                    cursor: "pointer",
                    fontSize: "0.85rem",
                  }}
                >
                  Retry Loading
                </button>
              )}
            </div>
          ) : order ? (
            <>
              {/* ================= A. ORDER OVERVIEW ================= */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 14,
                  padding: "18px 20px",
                  border: "1px solid #fce7f3",
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: 16,
                  boxShadow: "0 2px 8px rgba(0,0,0,0.02)",
                }}
              >
                <div>
                  <span style={{ fontSize: "0.74rem", textTransform: "uppercase", color: "#64748b", fontWeight: 700, letterSpacing: "0.04em" }}>
                    Total Order Value
                  </span>
                  <div style={{ fontSize: "1.45rem", fontWeight: 800, color: "#831843", marginTop: 2 }}>
                    ₹{Number(order.final_amount || 0).toLocaleString("en-IN")}
                  </div>
                  <span style={{ fontSize: "0.75rem", color: "#166534", fontWeight: 600 }}>
                    {isPaymentVerified
                      ? "Payment Completed"
                      : isPaymentFailed
                        ? "Payment Failed"
                        : "Payment Pending"}
                  </span>
                </div>

                <div>
                  <span style={{ fontSize: "0.74rem", textTransform: "uppercase", color: "#64748b", fontWeight: 700, letterSpacing: "0.04em" }}>
                    Payment Method &amp; Status
                  </span>
                  <div style={{ fontSize: "0.92rem", fontWeight: 700, color: "#0f172a", marginTop: 4 }}>
                    {payment.label || (isCOD ? "Cash on Delivery (COD)" : "Razorpay Online")}
                  </div>
                  <div style={{ fontSize: "0.78rem", color: "#64748b", marginTop: 2 }}>
                    Status: <strong style={{ color: payBadge.color }}>{payBadge.label}</strong>
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: "0.74rem", textTransform: "uppercase", color: "#64748b", fontWeight: 700, letterSpacing: "0.04em" }}>
                    Fulfillment Status
                  </span>
                  <div style={{ marginTop: 4 }}>
                    {!isPaymentVerified ? (
                      <div style={{ display: "flex", alignItems: "center", gap: 6, color: isPaymentFailed ? "#b91c1c" : "#64748b", fontSize: "0.82rem", fontWeight: 600 }}>
                        <Lock size={14} color={isPaymentFailed ? "#ef4444" : "#94a3b8"} />
                        <span>{isPaymentFailed ? "Fulfillment Blocked (Failed)" : "Fulfillment Locked (Unverified)"}</span>
                      </div>
                    ) : (
                      <select
                        value={order.order_status}
                        disabled={updatingStatus}
                        onChange={(e) => handleStatusChange(e.target.value)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: 8,
                          border: "1px solid #fbcfe8",
                          backgroundColor: "#fdf2f8",
                          color: "#831843",
                          fontWeight: 700,
                          fontSize: "0.82rem",
                          cursor: updatingStatus ? "wait" : "pointer",
                        }}
                      >
                        <option value="confirmed">Confirmed</option>
                        <option value="preparing">Floral Crafting (Preparing)</option>
                        <option value="out_for_delivery">Out for Delivery</option>
                        <option value="delivered">Delivered</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                    )}
                  </div>
                </div>

                <div>
                  <span style={{ fontSize: "0.74rem", textTransform: "uppercase", color: "#64748b", fontWeight: 700, letterSpacing: "0.04em" }}>
                    Reference Identifiers
                  </span>
                  <div style={{ fontSize: "0.82rem", color: "#334155", marginTop: 4 }}>
                    Order ID: <strong>#{order.id}</strong>
                  </div>
                  {rzpPaymentId && (
                    <div style={{ fontSize: "0.78rem", color: "#64748b", marginTop: 2, fontFamily: "monospace" }}>
                      Razorpay: {rzpPaymentId}
                    </div>
                  )}
                </div>
              </div>

              {/* ================= B & C. SENDER & RECEIVER INFO ================= */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: 16,
                }}
              >
                {/* Sender Card */}
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 14,
                    padding: "18px 20px",
                    border: "1px solid #fce7f3",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#831843" }}>
                    <User size={18} />
                    <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                      Sender Information (Buyer)
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.86rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#64748b" }}>Sender Name:</span>
                      <strong style={{ color: "#0f172a" }}>
                        {delivery.senderName || order.customer_name || "Not provided"}
                      </strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#64748b" }}>Mobile Number:</span>
                      {delivery.senderMobile || order.customer_phone ? (
                        <a
                          href={`tel:${delivery.senderMobile || order.customer_phone}`}
                          style={{ color: "#db2777", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                          <Phone size={12} />
                          {delivery.senderMobile || order.customer_phone}
                        </a>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>Not provided</span>
                      )}
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#64748b" }}>Email Address:</span>
                      {delivery.senderEmail || order.customer_email ? (
                        <a
                          href={`mailto:${delivery.senderEmail || order.customer_email}`}
                          style={{ color: "#db2777", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}
                        >
                          <Mail size={12} />
                          {delivery.senderEmail || order.customer_email}
                        </a>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>Not provided</span>
                      )}
                    </div>

                    {senderAddressLines.length > 0 && (
                      <div style={{ marginTop: 6, paddingTop: 8, borderTop: "1px dashed #f1f5f9" }}>
                        <span style={{ color: "#64748b", fontSize: "0.78rem" }}>Sender Address:</span>
                        <div style={{ color: "#334155", fontSize: "0.82rem", marginTop: 2 }}>
                          {senderAddressLines.join(", ")}
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Receiver Card */}
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 14,
                    padding: "18px 20px",
                    border: "1px solid #fce7f3",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 12, color: "#831843" }}>
                    <MapPin size={18} />
                    <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                      Recipient Information (Receiver)
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 8, fontSize: "0.86rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#64748b" }}>Recipient Name:</span>
                      <strong style={{ color: "#0f172a" }}>
                        {delivery.receiverName || delivery.fullName || order.customer_name || "Not provided"}
                      </strong>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between" }}>
                      <span style={{ color: "#64748b" }}>Recipient Phone:</span>
                      {delivery.receiverMobile || delivery.phone || order.customer_phone ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                          <a
                            href={`tel:${delivery.receiverMobile || delivery.phone || order.customer_phone}`}
                            style={{ color: "#db2777", textDecoration: "none", fontWeight: 600, display: "inline-flex", alignItems: "center", gap: 4 }}
                          >
                            <Phone size={12} />
                            {delivery.receiverMobile || delivery.phone || order.customer_phone}
                          </a>
                          <a
                            href={`https://wa.me/${String(delivery.receiverMobile || delivery.phone || order.customer_phone).replace(/\D/g, "")}`}
                            target="_blank"
                            rel="noreferrer"
                            style={{
                              backgroundColor: "#22c55e",
                              color: "#ffffff",
                              fontSize: "0.72rem",
                              fontWeight: 700,
                              padding: "2px 6px",
                              borderRadius: 4,
                              textDecoration: "none",
                            }}
                          >
                            WhatsApp
                          </a>
                        </div>
                      ) : (
                        <span style={{ color: "#94a3b8" }}>Not provided</span>
                      )}
                    </div>

                    {(delivery.receiverEmail || delivery.altMobile || delivery.phone2) && (
                      <>
                        {delivery.receiverEmail && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#64748b" }}>Recipient Email:</span>
                            <span style={{ color: "#334155" }}>{delivery.receiverEmail}</span>
                          </div>
                        )}
                        {(delivery.altMobile || delivery.phone2) && (
                          <div style={{ display: "flex", justifyContent: "space-between" }}>
                            <span style={{ color: "#64748b" }}>Alt. Contact Number:</span>
                            <span style={{ color: "#334155" }}>{delivery.altMobile || delivery.phone2}</span>
                          </div>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>

              {/* ================= D. DELIVERY ADDRESS & SCHEDULE DETAILS ================= */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 14,
                  padding: "18px 20px",
                  border: "1px solid #fce7f3",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "#831843" }}>
                  <Truck size={18} />
                  <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                    Delivery Destination &amp; Scheduling
                  </h3>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
                    gap: 16,
                  }}
                >
                  {/* Address Columns */}
                  <div>
                    <span style={{ fontSize: "0.75rem", textTransform: "uppercase", color: "#64748b", fontWeight: 700 }}>
                      Complete Delivery Address
                    </span>
                    <div
                      style={{
                        marginTop: 6,
                        padding: "10px 14px",
                        backgroundColor: "#fdf2f8",
                        borderRadius: 10,
                        border: "1px solid #fce7f3",
                        fontSize: "0.85rem",
                        color: "#1e293b",
                        lineHeight: 1.5,
                      }}
                    >
                      {fullAddressLines.length > 0 ? (
                        fullAddressLines.map((line, idx) => <div key={idx}>{line}</div>)
                      ) : (
                        <div style={{ color: "#94a3b8" }}>No specific address saved</div>
                      )}
                    </div>
                  </div>

                  {/* Schedule Details */}
                  <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.86rem" }}>
                      <Calendar size={16} color="#db2777" />
                      <span style={{ color: "#64748b" }}>Delivery Date:</span>
                      <strong style={{ color: "#0f172a" }}>
                        {delivery.deliveryDate ? formatDate(delivery.deliveryDate) : "Earliest Available"}
                      </strong>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.86rem" }}>
                      <Clock size={16} color="#db2777" />
                      <span style={{ color: "#64748b" }}>Preferred Slot:</span>
                      <strong style={{ color: "#0f172a" }}>
                        {delivery.deliveryTime || "Standard Delivery Slot"}
                      </strong>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: 8, fontSize: "0.86rem" }}>
                      <Truck size={16} color="#db2777" />
                      <span style={{ color: "#64748b" }}>Delivery Distance:</span>
                      <strong style={{ color: "#0f172a" }}>
                        {delivery.distance_km !== undefined && delivery.distance_km !== null
                          ? `${delivery.distance_km} km`
                          : "Not Provided"}
                      </strong>
                    </div>

                    {(delivery.deliveryInstructions || delivery.instructions || delivery.specialInstructions) && (
                      <div style={{ marginTop: 4, padding: "8px 12px", background: "#f8fafc", borderRadius: 8, border: "1px solid #e2e8f0", fontSize: "0.8rem" }}>
                        <span style={{ fontWeight: 700, color: "#475569" }}>Delivery Instructions: </span>
                        <span style={{ color: "#1e293b" }}>
                          {delivery.deliveryInstructions || delivery.instructions || delivery.specialInstructions}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ================= E. ORDERED PRODUCT DETAILS ================= */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 14,
                  padding: "18px 20px",
                  border: "1px solid #fce7f3",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, color: "#831843" }}>
                    <Tag size={18} />
                    <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                      Ordered Product Details ({items.length} {items.length === 1 ? "Item" : "Items"})
                    </h3>
                  </div>
                  <span style={{ fontSize: "0.78rem", color: "#64748b" }}>
                    Historical pricing preserved at checkout
                  </span>
                </div>

                {items.length === 0 ? (
                  <div style={{ padding: "20px", textAlign: "center", color: "#94a3b8", fontSize: "0.88rem" }}>
                    No product items recorded for this order.
                  </div>
                ) : (
                  <div style={{ overflowX: "auto" }}>
                    <table style={{ width: "100%", borderCollapse: "collapse", fontSize: "0.84rem" }}>
                      <thead>
                        <tr style={{ background: "#fdf2f8", borderBottom: "1px solid #fce7f3", textAlign: "left" }}>
                          <th style={{ padding: "10px 12px", color: "#831843", fontWeight: 700 }}>Product</th>
                          <th style={{ padding: "10px 12px", color: "#831843", fontWeight: 700 }}>Category</th>
                          <th style={{ padding: "10px 12px", color: "#831843", fontWeight: 700, textAlign: "center" }}>Quantity</th>
                          <th style={{ padding: "10px 12px", color: "#831843", fontWeight: 700, textAlign: "right" }}>Unit Price</th>
                          <th style={{ padding: "10px 12px", color: "#831843", fontWeight: 700, textAlign: "right" }}>Item Total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {items.map((item, idx) => {
                          const unitPrice = Number(item.product_price || 0);
                          const qty = Number(item.quantity || 1);
                          const itemTotal = Number(item.subtotal || unitPrice * qty);
                          const categoryName = item.category || item.product_category || item.category_name || "Catalog Product";
                          const imageSrc = item.product_image || "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg";
                          const itemCustomization = parseItemCustomization(item.customization_data);
                          const isCakeItem = `${categoryName} ${item.product_name}`.toLowerCase().includes("cake");
                          const customMeta = itemCustomization.customMeta || {};
                          const productCustomization = itemCustomization.customization || {};
                          const cakeWeight =
                            displayCustomizationValue(customMeta.weightLabel) ||
                            displayCustomizationValue(customMeta.weightId) ||
                            (typeof productCustomization.size === "object" &&
                            productCustomization.size !== null &&
                            "name" in productCustomization.size
                              ? displayCustomizationValue(productCustomization.size.name)
                              : "");
                          const cakeMessage =
                            itemCustomization.cakeMessage ||
                            (itemCustomization.customNote || "").replace(/^Message on Cake: ?/i, "");

                          return (
                            <tr key={item.id || idx} style={{ borderBottom: "1px solid #f1f5f9" }}>
                              <td style={{ padding: "12px", display: "flex", alignItems: "center", gap: 12 }}>
                                <img
                                  src={imageSrc}
                                  alt={item.product_name}
                                  style={{
                                    width: 44,
                                    height: 44,
                                    borderRadius: 8,
                                    objectFit: "cover",
                                    border: "1px solid #fce7f3",
                                    flexShrink: 0,
                                  }}
                                  onError={(e: any) => {
                                    e.currentTarget.src = "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg";
                                  }}
                                />
                                <div>
                                  <div style={{ fontWeight: 700, color: "#1e293b" }}>{item.product_name}</div>
                                  <div style={{ fontSize: "0.74rem", color: "#94a3b8" }}>SKU/ID: {item.product_id}</div>
                                  {isCakeItem && (
                                    <div style={{ marginTop: 6, color: "#475569", fontSize: "0.76rem", lineHeight: 1.5 }}>
                                      <div><strong>Cake Message:</strong> {cakeMessage || "Not Provided"}</div>
                                      <div><strong>Cake Colour:</strong> {itemCustomization.cakeColor || "Not Provided"}</div>
                                      <div>
                                        <strong>Additional Instructions:</strong>{" "}
                                        {itemCustomization.additionalInstructions ||
                                          displayCustomizationValue(
                                            itemCustomization.customization?.additionalInstructions
                                          ) ||
                                          "Not Provided"}
                                      </div>
                                      <div><strong>Other Options:</strong> {cakeWeight || "Not Provided"}</div>
                                    </div>
                                  )}
                                </div>
                              </td>

                              <td style={{ padding: "12px", color: "#64748b" }}>
                                <span
                                  style={{
                                    display: "inline-block",
                                    padding: "2px 8px",
                                    backgroundColor: "#f8fafc",
                                    borderRadius: 6,
                                    border: "1px solid #e2e8f0",
                                    fontSize: "0.75rem",
                                    fontWeight: 600,
                                  }}
                                >
                                  {categoryName}
                                </span>
                                {item.subcategory && (
                                  <div style={{ marginTop: 4, fontSize: "0.72rem", color: "#94a3b8" }}>
                                    {item.subcategory}
                                  </div>
                                )}
                              </td>

                              <td style={{ padding: "12px", textAlign: "center", fontWeight: 700, color: "#0f172a" }}>
                                {qty}
                              </td>

                              <td style={{ padding: "12px", textAlign: "right", color: "#475569" }}>
                                ₹{unitPrice.toLocaleString("en-IN")}
                              </td>

                              <td style={{ padding: "12px", textAlign: "right", fontWeight: 700, color: "#831843" }}>
                                ₹{itemTotal.toLocaleString("en-IN")}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* ================= F & G. PRICE BREAKDOWN & CUSTOMIZATION ================= */}
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                  gap: 16,
                }}
              >
                {/* Complete Price Breakdown Card */}
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 14,
                    padding: "18px 20px",
                    border: "1px solid #fce7f3",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "#831843" }}>
                    <DollarSign size={18} />
                    <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                      Complete Price Breakdown
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.86rem" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                      <span>Product Subtotal</span>
                      <span>₹{Number(order.subtotal || 0).toLocaleString("en-IN")}</span>
                    </div>

                    <div style={{ display: "flex", justifyContent: "space-between", color: "#475569" }}>
                      <span>Delivery Charge</span>
                      <span>
                        {Number(order.delivery_charge || 0) === 0 ? (
                          <span style={{ color: "#166534", fontWeight: 700 }}>Free Delivery</span>
                        ) : (
                          `₹${Number(order.delivery_charge).toLocaleString("en-IN")}`
                        )}
                      </span>
                    </div>

                    {Number(order.discount || 0) > 0 && (
                      <div style={{ display: "flex", justifyContent: "space-between", color: "#166534", fontWeight: 600 }}>
                        <span>
                          Coupon Discount {order.coupon_code ? `(${order.coupon_code})` : ""}
                        </span>
                        <span>- ₹{Number(order.discount).toLocaleString("en-IN")}</span>
                      </div>
                    )}

                    <div
                      style={{
                        marginTop: 6,
                        paddingTop: 12,
                        borderTop: "2px solid #fce7f3",
                        display: "flex",
                        justifyContent: "space-between",
                        alignItems: "center",
                      }}
                    >
                      <span style={{ fontSize: "1rem", fontWeight: 800, color: "#0f172a" }}>
                        Grand Total Payable
                      </span>
                      <span style={{ fontSize: "1.35rem", fontWeight: 800, color: "#831843" }}>
                        ₹{Number(order.final_amount || 0).toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Gift & Customization Details Card */}
                <div
                  style={{
                    backgroundColor: "#ffffff",
                    borderRadius: 14,
                    padding: "18px 20px",
                    border: "1px solid #fce7f3",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "#831843" }}>
                    <Gift size={18} />
                    <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                      Gift &amp; Customization Details
                    </h3>
                  </div>

                  <div style={{ display: "flex", flexDirection: "column", gap: 10, fontSize: "0.85rem" }}>
                    {delivery.cardMessage && (
                      <div>
                        <span style={{ color: "#64748b", fontWeight: 600, fontSize: "0.78rem" }}>Card Message:</span>
                        <div style={{ padding: "8px 12px", background: "#fdf2f8", borderRadius: 8, color: "#831843", marginTop: 2, fontStyle: "italic" }}>
                          &ldquo;{delivery.cardMessage}&rdquo;
                        </div>
                      </div>
                    )}

                    {delivery.cakeMessage && (
                      <div>
                        <span style={{ color: "#64748b", fontWeight: 600, fontSize: "0.78rem" }}>Message on Cake:</span>
                        <div style={{ padding: "8px 12px", background: "#fef3c7", borderRadius: 8, color: "#92400e", marginTop: 2, fontWeight: 600 }}>
                          {delivery.cakeMessage}
                        </div>
                      </div>
                    )}

                    {delivery.giftMessage && !delivery.cardMessage && (
                      <div>
                        <span style={{ color: "#64748b", fontWeight: 600, fontSize: "0.78rem" }}>Gift Message:</span>
                        <div style={{ padding: "8px 12px", background: "#fdf2f8", borderRadius: 8, color: "#831843", marginTop: 2 }}>
                          {delivery.giftMessage}
                        </div>
                      </div>
                    )}

                    {delivery.flowerPreferences && (
                      <div>
                        <span style={{ color: "#64748b", fontWeight: 600, fontSize: "0.78rem" }}>Flower Preferences:</span>
                        <div style={{ color: "#334155", marginTop: 2 }}>{delivery.flowerPreferences}</div>
                      </div>
                    )}

                    {order.notes && (
                      <div>
                        <span style={{ color: "#64748b", fontWeight: 600, fontSize: "0.78rem" }}>Checkout Remarks / Notes:</span>
                        <div style={{ color: "#334155", marginTop: 2, fontSize: "0.82rem", whiteSpace: "pre-line" }}>
                          {order.notes}
                        </div>
                      </div>
                    )}

                    {!delivery.cardMessage && !delivery.cakeMessage && !delivery.giftMessage && !delivery.flowerPreferences && !order.notes && (
                      <div style={{ color: "#94a3b8", fontStyle: "italic", padding: "12px 0" }}>
                        No special gift messages or custom instructions submitted.
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* ================= H. PAYMENT GATEWAY INFORMATION ================= */}
              <div
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: 14,
                  padding: "18px 20px",
                  border: "1px solid #fce7f3",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 14, color: "#831843" }}>
                  <CreditCard size={18} />
                  <h3 style={{ margin: 0, fontSize: "0.95rem", fontWeight: 700 }}>
                    Payment Gateway &amp; Transaction Details
                  </h3>
                </div>

                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                    gap: 14,
                    fontSize: "0.85rem",
                  }}
                >
                  <div>
                    <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                      Payment Gateway
                    </span>
                    <div style={{ fontWeight: 700, color: "#0f172a", marginTop: 2 }}>
                      {isCOD ? "Cash on Delivery" : "Razorpay Payment Gateway"}
                    </div>
                  </div>

                  <div>
                    <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                      Payment Method
                    </span>
                    <div style={{ fontWeight: 700, color: "#0f172a", marginTop: 2 }}>
                      {payment.label || (isCOD ? "Cash on Delivery (COD)" : "Online / UPI / Cards")}
                    </div>
                  </div>

                  <div>
                    <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                      Razorpay Payment ID
                    </span>
                    <div style={{ fontWeight: 600, color: rzpPaymentId ? "#0f172a" : "#94a3b8", fontFamily: rzpPaymentId ? "monospace" : "inherit", marginTop: 2 }}>
                      {rzpPaymentId || "None (COD or pending)"}
                    </div>
                  </div>

                  <div>
                    <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                      Razorpay Order ID
                    </span>
                    <div style={{ fontWeight: 600, color: rzpOrderId ? "#0f172a" : "#94a3b8", fontFamily: rzpOrderId ? "monospace" : "inherit", marginTop: 2 }}>
                      {rzpOrderId || "None"}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                      Payment Amount
                    </span>
                    <div style={{ fontWeight: 700, color: "#0f172a", marginTop: 2 }}>
                      ₹{Number(order.final_amount || 0).toLocaleString("en-IN")}
                    </div>
                  </div>
                  <div>
                    <span style={{ color: "#64748b", fontSize: "0.75rem", textTransform: "uppercase", fontWeight: 700 }}>
                      Server Payment Verification
                    </span>
                    <div style={{ fontWeight: 600, color: isPaymentVerified ? "#166534" : "#64748b", marginTop: 2 }}>
                      {serverVerification.status === "verified" || isPaymentVerified
                        ? "Verified"
                        : "Not Verified"}
                    </div>
                    {serverVerification.status === "verified" && serverVerification.amount != null && (
                      <div style={{ color: "#64748b", fontSize: "0.76rem", marginTop: 2 }}>
                        Verified amount: ₹{Number(serverVerification.amount).toLocaleString("en-IN")} {serverVerification.currency || "INR"}
                      </div>
                    )}
                    {serverVerification.verified_at && (
                      <div style={{ color: "#64748b", fontSize: "0.76rem", marginTop: 2 }}>
                        {formatDate(serverVerification.verified_at)} · {serverVerification.source || "Payment gateway"}
                      </div>
                    )}
                  </div>
                </div>

                {isPaymentFailed && (
                  <div
                    style={{
                      marginTop: 14,
                      padding: "10px 14px",
                      backgroundColor: "#fef2f2",
                      border: "1px solid #fecaca",
                      borderRadius: 8,
                      display: "flex",
                      alignItems: "center",
                      gap: 8,
                      color: "#991b1b",
                      fontSize: "0.82rem",
                    }}
                  >
                    <AlertCircle size={16} color="#ef4444" />
                    <span>Payment transaction failed during customer checkout. Fulfillment is blocked.</span>
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div
          style={{
            padding: "14px 24px",
            borderTop: "1px solid #fce7f3",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            background: "#ffffff",
            flexShrink: 0,
          }}
        >
          <div style={{ fontSize: "0.82rem", color: "#64748b" }}>
            Viewing Order <strong>#{order?.id || orderId}</strong>
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            {order?.id && (
              <a
                href={`/track-order`}
                target="_blank"
                rel="noreferrer"
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: 6,
                  padding: "8px 16px",
                  borderRadius: 8,
                  fontSize: "0.84rem",
                  fontWeight: 600,
                  color: "#831843",
                  backgroundColor: "#fdf2f8",
                  border: "1px solid #fbcfe8",
                  textDecoration: "none",
                }}
              >
                <ExternalLink size={14} />
                Open Tracking Page
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              style={{
                padding: "8px 20px",
                borderRadius: 8,
                fontSize: "0.84rem",
                fontWeight: 700,
                color: "#ffffff",
                backgroundColor: "#831843",
                border: "none",
                cursor: "pointer",
              }}
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
