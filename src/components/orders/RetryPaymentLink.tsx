"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Truck } from "lucide-react";
import { loadRazorpayScript } from "@/components/RazorpayPayButton";

interface PaymentResult {
  razorpay_payment_id: string;
  razorpay_order_id: string;
  razorpay_signature: string;
}

interface RazorpayOptions {
  key: string;
  amount: number;
  currency: string;
  name: string;
  description: string;
  order_id: string;
  prefill: { name: string; email: string; contact: string };
  notes: { appOrderId: string };
  theme: { color: string };
  modal: { ondismiss: () => void };
  handler: (response: PaymentResult) => Promise<void>;
}

interface RazorpayFailure {
  error?: { description?: string; reason?: string };
}

interface RazorpayInstance {
  open: () => void;
  on: (event: "payment.failed", callback: (response: RazorpayFailure) => void) => void;
}

interface RetryPaymentLinkProps {
  orderId: string;
  amount: number;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  authHeaders: Record<string, string>;
  buttonLabel: string;
  className: string;
  onPaymentComplete: () => void;
}

export default function RetryPaymentLink({
  orderId,
  amount,
  customerName,
  customerEmail,
  customerPhone,
  authHeaders,
  buttonLabel,
  className,
  onPaymentComplete,
}: RetryPaymentLinkProps) {
  const [opening, setOpening] = useState(false);

  const handleClick = async (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    if (opening) return;

    setOpening(true);
    try {
      const orderResponse = await fetch("/api/payment/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json", ...authHeaders },
        credentials: "include",
        body: JSON.stringify({
          amount: Math.round(amount * 100),
          currency: "INR",
          receipt: `rcpt_${orderId}`,
          appOrderId: orderId,
          notes: { appOrderId: orderId },
        }),
      });
      const orderData = await orderResponse.json().catch(() => ({}));
      if (!orderResponse.ok || !orderData.order_id) {
        if (orderData.alreadyPaid) {
          onPaymentComplete();
          setOpening(false);
          return;
        }
        throw new Error(orderData.error || "Unable to reopen payment for this order.");
      }

      const scriptLoaded = await loadRazorpayScript();
      const Razorpay = (window as Window & {
        Razorpay?: new (options: RazorpayOptions) => RazorpayInstance;
      }).Razorpay;
      if (!scriptLoaded || !Razorpay) {
        throw new Error("Unable to load Razorpay. Please check your internet connection.");
      }

      const keyId =
        orderData.key_id || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
      if (!keyId) throw new Error("Payment gateway Key ID is not configured.");

      const options: RazorpayOptions = {
        key: keyId,
        amount: orderData.amount,
        currency: orderData.currency || "INR",
        name: "Occasions Flowers & Gifts",
        description: `Complete Payment for Order #${orderId}`,
        order_id: orderData.order_id,
        prefill: {
          name: customerName,
          email: customerEmail,
          contact: customerPhone.replace(/\D/g, "").slice(-10),
        },
        notes: { appOrderId: orderId },
        theme: { color: "#e4004b" },
        modal: {
          ondismiss: () => setOpening(false),
        },
        handler: async (paymentResponse) => {
          try {
            const verifyResponse = await fetch("/api/payment/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json", ...authHeaders },
              credentials: "include",
              body: JSON.stringify({
                razorpay_order_id: paymentResponse.razorpay_order_id,
                razorpay_payment_id: paymentResponse.razorpay_payment_id,
                razorpay_signature: paymentResponse.razorpay_signature,
                app_order_id: orderId,
              }),
            });
            const verifyData = await verifyResponse.json().catch(() => ({}));
            if (!verifyResponse.ok || !verifyData.success) {
              throw new Error(verifyData.error || "Payment verification failed.");
            }
            onPaymentComplete();
          } catch (error) {
            window.alert(
              error instanceof Error ? error.message : "Payment verification failed."
            );
          } finally {
            setOpening(false);
          }
        },
      };

      const razorpay = new Razorpay(options);
      razorpay.on("payment.failed", (response) => {
        const reason =
          response.error?.description ||
          response.error?.reason ||
          "Transaction declined";
        fetch(`/api/orders/${orderId}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json", ...authHeaders },
          credentials: "include",
          body: JSON.stringify({
            action: "fail",
            notes: `Retry payment failed: ${reason}`,
          }),
        }).catch((error) => {
          console.error("Could not save failed retry payment status:", error);
        });
        window.alert(`Payment failed: ${reason}. You can retry from My Orders.`);
        setOpening(false);
      });
      razorpay.open();
    } catch (error) {
      window.alert(
        error instanceof Error ? error.message : "Could not launch payment. Please try again."
      );
      setOpening(false);
    }
  };

  return (
    <Link
      href={`/track-order?id=${encodeURIComponent(orderId)}`}
      className={className}
      title={`${buttonLabel} for #${orderId}`}
      onClick={handleClick}
      aria-busy={opening}
    >
      <Truck size={14} />
      <span>{opening ? "Opening..." : buttonLabel}</span>
    </Link>
  );
}
