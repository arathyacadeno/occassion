import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import {
  getRazorpayClient,
  isRazorpayQrUnavailableError,
} from "@/lib/payment/razorpay";
import {
  cleanOrderIdValue,
  markOrderPaymentPaid,
  verifyRazorpayAmountAndCurrency,
} from "@/lib/payment/verifyOrderPayment";

export const dynamic = "force-dynamic";

const QR_TTL_SECONDS = 15 * 60; // 15 minutes

export async function POST(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    const body = await request.json().catch(() => ({}));
    const cleanOrderId = cleanOrderIdValue(body.orderId || body.appOrderId || "");
    const forceRegenerate = Boolean(body.forceRegenerate);

    if (!cleanOrderId) {
      return NextResponse.json(
        { success: false, error: "Valid orderId is required to generate UPI QR." },
        { status: 400 }
      );
    }

    const rows = await sql`
      SELECT * FROM orders
      WHERE id = ${cleanOrderId} OR id = ${"#" + cleanOrderId}
      LIMIT 1
    `;
    const order = rows[0];

    if (!order) {
      return NextResponse.json(
        { success: false, error: `Order #${cleanOrderId} not found.` },
        { status: 404 }
      );
    }

    if (order.user_id && auth?.role !== "admin") {
      if (!auth || String(auth.userId) !== String(order.user_id)) {
        return NextResponse.json(
          { success: false, error: "Unauthorized access to order." },
          { status: 403 }
        );
      }
    }

    if (order.payment_status === "paid") {
      return NextResponse.json(
        {
          success: false,
          alreadyPaid: true,
          error: "Payment has already been completed for this order.",
        },
        { status: 409 }
      );
    }

    const amountInr = Number(order.final_amount);
    const amountInPaise = Math.round(amountInr * 100);
    if (!Number.isFinite(amountInPaise) || amountInPaise < 100) {
      return NextResponse.json(
        { success: false, error: "Order total must be at least ₹1.00 to generate UPI QR." },
        { status: 400 }
      );
    }

    let paymentMethod: Record<string, any> = {};
    try {
      paymentMethod =
        typeof order.payment_method === "string"
          ? JSON.parse(order.payment_method || "{}")
          : order.payment_method || {};
    } catch {
      paymentMethod = {};
    }

    const razorpay = getRazorpayClient();

    // Ensure an official Razorpay order exists for this application order
    let rzpOrderId: string = paymentMethod.razorpay_order_id || "";
    if (!rzpOrderId) {
      const rzpOrder = await razorpay.orders.create({
        amount: amountInPaise,
        currency: "INR",
        receipt: `rcpt_${cleanOrderId}`,
        notes: {
          appOrderId: cleanOrderId,
        },
      });
      rzpOrderId = rzpOrder.id;
    }

    // Check existing active QR code to prevent duplicate active QRs / duplicate payments
    const existingQrId: string | undefined = paymentMethod.razorpay_qr_id;
    if (existingQrId) {
      try {
        const existingQr = await razorpay.qrCode.fetch(existingQrId);

        if ((existingQr.payments_count_received || 0) > 0) {
          const qrPayments = await razorpay.qrCode.fetchAllPayments(existingQrId, { count: 10 });
          const captured = (qrPayments?.items || []).find(
            (p: any) =>
              p.status === "captured" &&
              verifyRazorpayAmountAndCurrency(p.amount, p.currency, amountInr)
          );
          if (captured) {
            await markOrderPaymentPaid({
              orderId: cleanOrderId,
              razorpayPaymentId: captured.id,
              razorpayOrderId: captured.order_id || rzpOrderId,
              razorpayQrId: existingQrId,
              source: "Razorpay QR Verification",
            });
            return NextResponse.json(
              {
                success: false,
                alreadyPaid: true,
                orderId: cleanOrderId,
                paymentId: captured.id,
                error: "Payment has already been received for this order.",
              },
              { status: 409 }
            );
          }
        }

        const stillFresh =
          !forceRegenerate &&
          existingQr.status === "active" &&
          Number(existingQr.payment_amount) === amountInPaise &&
          (!existingQr.close_by || existingQr.close_by * 1000 > Date.now() + 30_000);

        if (stillFresh && existingQr.image_url) {
          return NextResponse.json({
            success: true,
            orderId: cleanOrderId,
            qrId: existingQr.id,
            razorpayOrderId: rzpOrderId,
            imageUrl: existingQr.image_url,
            amount: amountInr,
            amountInPaise,
            closeBy: existingQr.close_by || paymentMethod.qr_close_by || null,
            status: existingQr.status,
            reused: true,
          });
        }

        if (existingQr.status === "active") {
          await razorpay.qrCode.close(existingQr.id).catch(() => null);
        }
      } catch (existingQrErr) {
        if (!isRazorpayQrUnavailableError(existingQrErr)) {
          console.warn("[Razorpay QR] Existing QR check warning:", existingQrErr);
        }
      }
    }

    const closeBy = Math.floor(Date.now() / 1000) + QR_TTL_SECONDS;

    try {
      const qr = await razorpay.qrCode.create({
        type: "upi_qr",
        name: "Occasions Flowers & Gifts",
        usage: "single_use",
        fixed_amount: true,
        payment_amount: amountInPaise,
        description: `Order #${cleanOrderId}`,
        close_by: closeBy,
        notes: {
          appOrderId: cleanOrderId,
          razorpay_order_id: rzpOrderId,
        },
      });

      const updatedMethod = {
        ...paymentMethod,
        type: paymentMethod.type || "upi",
        razorpay_order_id: rzpOrderId,
        razorpay_qr_id: qr.id,
        razorpay_qr_image_url: qr.image_url,
        qr_close_by: qr.close_by || closeBy,
        qr_status: qr.status || "active",
      };

      await sql`
        UPDATE orders
        SET payment_status = 'pending',
            payment_method = ${JSON.stringify(updatedMethod)},
            updated_at = NOW()
        WHERE id = ${order.id}
          AND COALESCE(payment_status, '') != 'paid'
      `;

      return NextResponse.json({
        success: true,
        orderId: cleanOrderId,
        qrId: qr.id,
        razorpayOrderId: rzpOrderId,
        imageUrl: qr.image_url,
        amount: amountInr,
        amountInPaise,
        closeBy: qr.close_by || closeBy,
        status: qr.status || "active",
      });
    } catch (qrError: any) {
      const updatedMethod = {
        ...paymentMethod,
        type: paymentMethod.type || "upi",
        razorpay_order_id: rzpOrderId,
      };
      await sql`
        UPDATE orders
        SET payment_method = ${JSON.stringify(updatedMethod)},
            updated_at = NOW()
        WHERE id = ${order.id}
          AND COALESCE(payment_status, '') != 'paid'
      `.catch(() => null);

      if (isRazorpayQrUnavailableError(qrError)) {
        return NextResponse.json(
          {
            success: false,
            code: "RAZORPAY_QR_NOT_ENABLED",
            orderId: cleanOrderId,
            razorpayOrderId: rzpOrderId,
            amount: amountInr,
            amountInPaise,
            error:
              "Razorpay QR Codes API is not activated on this Razorpay merchant account yet. Use 'Open Razorpay UPI QR' to complete UPI payment via Razorpay Checkout.",
          },
          { status: 422 }
        );
      }

      throw qrError;
    }
  } catch (error: any) {
    console.error("[Razorpay QR Create] Error:", error);
    const statusCode = error?.statusCode && error.statusCode >= 400 ? error.statusCode : 500;
    return NextResponse.json(
      {
        success: false,
        error:
          error?.error?.description ||
          error?.message ||
          "Failed to generate UPI QR code via Razorpay.",
      },
      { status: statusCode }
    );
  }
}
