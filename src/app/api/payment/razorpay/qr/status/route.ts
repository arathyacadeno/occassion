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
  markOrderPaymentFailed,
  verifyRazorpayAmountAndCurrency,
} from "@/lib/payment/verifyOrderPayment";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    const { searchParams } = new URL(request.url);
    const cleanOrderId = cleanOrderIdValue(searchParams.get("orderId") || "");
    const qrIdParam = (searchParams.get("qrId") || "").trim();

    if (!cleanOrderId) {
      return NextResponse.json(
        { success: false, error: "orderId query parameter is required." },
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

    let paymentMethod: Record<string, any> = {};
    try {
      paymentMethod =
        typeof order.payment_method === "string"
          ? JSON.parse(order.payment_method || "{}")
          : order.payment_method || {};
    } catch {
      paymentMethod = {};
    }

    if (order.payment_status === "paid") {
      return NextResponse.json({
        success: true,
        status: "paid",
        orderId: cleanOrderId,
        paymentId: paymentMethod.razorpay_payment_id || null,
      });
    }

    const qrId = qrIdParam || paymentMethod.razorpay_qr_id;
    if (!qrId) {
      return NextResponse.json({
        success: true,
        status: order.payment_status === "failed" ? "failed" : "pending",
        orderId: cleanOrderId,
      });
    }

    const razorpay = getRazorpayClient();

    try {
      const qr = await razorpay.qrCode.fetch(qrId);
      const paymentsResponse = await razorpay.qrCode.fetchAllPayments(qrId, {
        count: 10,
      });
      const paymentItems: any[] = paymentsResponse?.items || [];

      const expectedAmountInr = Number(order.final_amount);

      // Find any captured (or authorized) payment matching order amount & currency
      const successfulPayment = paymentItems.find(
        (p) =>
          (p.status === "captured" || p.status === "authorized") &&
          verifyRazorpayAmountAndCurrency(p.amount, p.currency, expectedAmountInr)
      );

      if (successfulPayment) {
        let verifiedPayment = successfulPayment;
        // Double-check live payment status directly via payments.fetch and capture if authorized
        try {
          verifiedPayment = await razorpay.payments.fetch(successfulPayment.id);
          if (verifiedPayment.status === "authorized") {
            verifiedPayment = await razorpay.payments.capture(
              verifiedPayment.id,
              verifiedPayment.amount,
              verifiedPayment.currency || "INR"
            );
          }
        } catch (fetchErr) {
          console.warn("[Razorpay QR Status] payments.fetch/capture warning:", fetchErr);
        }

        if (
          verifiedPayment.status === "captured" &&
          verifyRazorpayAmountAndCurrency(
            verifiedPayment.amount,
            verifiedPayment.currency,
            expectedAmountInr
          )
        ) {
          await markOrderPaymentPaid({
            orderId: cleanOrderId,
            razorpayPaymentId: verifiedPayment.id,
            razorpayOrderId:
              verifiedPayment.order_id || paymentMethod.razorpay_order_id || null,
            razorpayQrId: qrId,
            source: "Razorpay QR Verification",
          });

          return NextResponse.json({
            success: true,
            status: "paid",
            orderId: cleanOrderId,
            paymentId: verifiedPayment.id,
            qrId,
          });
        }
      }

      // Check failed or expired QR state
      const nowSeconds = Math.floor(Date.now() / 1000);
      const isExpired =
        (qr.status === "closed" && qr.close_reason !== "paid") ||
        (qr.close_by && nowSeconds >= Number(qr.close_by));

      if (isExpired) {
        if (qr.status === "active") {
          await razorpay.qrCode.close(qrId).catch(() => null);
        }
        await markOrderPaymentFailed({
          orderId: cleanOrderId,
          reason: "UPI QR code expired before payment was completed",
          qrStatus: "expired",
        });

        return NextResponse.json({
          success: true,
          status: "expired",
          orderId: cleanOrderId,
          qrId,
          error: "This UPI QR code has expired. Please regenerate a new QR code.",
        });
      }

      const failedPayment = paymentItems.find((p) => p.status === "failed");
      if (failedPayment && qr.status === "closed") {
        const failReason =
          failedPayment.error_description || "UPI QR transaction failed";
        await markOrderPaymentFailed({
          orderId: cleanOrderId,
          reason: failReason,
          qrStatus: "failed",
        });

        return NextResponse.json({
          success: true,
          status: "failed",
          orderId: cleanOrderId,
          qrId,
          error: failReason,
        });
      }

      return NextResponse.json({
        success: true,
        status: "pending",
        orderId: cleanOrderId,
        qrId,
        closeBy: qr.close_by || paymentMethod.qr_close_by || null,
      });
    } catch (qrErr: any) {
      if (isRazorpayQrUnavailableError(qrErr)) {
        return NextResponse.json(
          {
            success: false,
            code: "RAZORPAY_QR_NOT_ENABLED",
            error: "Razorpay QR Codes API is not enabled on this merchant account.",
          },
          { status: 422 }
        );
      }
      throw qrErr;
    }
  } catch (error: any) {
    console.error("[Razorpay QR Status] Error:", error);
    return NextResponse.json(
      {
        success: false,
        error:
          error?.error?.description ||
          error?.message ||
          "Failed to check QR payment status.",
      },
      { status: 500 }
    );
  }
}
