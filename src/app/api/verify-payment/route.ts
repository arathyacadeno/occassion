import { NextResponse } from "next/server";
import { getRazorpayClient, verifyPaymentSignature } from "@/lib/payment/razorpay";
import { query } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import {
  cleanOrderIdValue,
  isRazorpayLiveModeConfigured,
  markOrderPaymentFailed,
  markOrderPaymentPaid,
  verifyRazorpayAmountAndCurrency,
} from "@/lib/payment/verifyOrderPayment";

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => ({}));
    const order_id = body.razorpay_order_id || body.order_id;
    const payment_id = body.razorpay_payment_id || body.payment_id;
    const signature = body.razorpay_signature || body.signature;
    const app_order_id = body.app_order_id || body.orderId;

    if (!order_id || !payment_id || !signature) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required payment verification fields (order_id, payment_id, signature)",
        },
        { status: 400 }
      );
    }

    // 1. Verify HMAC-SHA256 signature
    const isValid = verifyPaymentSignature({
      order_id,
      payment_id,
      signature,
    });

    if (!isValid) {
      return NextResponse.json(
        {
          success: false,
          error: "Signature verification failed. Invalid or tampered payment signature.",
        },
        { status: 400 }
      );
    }

    let existingOrder: any = null;
    let cleanOrderId = "";
    if (app_order_id) {
      cleanOrderId = cleanOrderIdValue(app_order_id);
      const existingRows = await query<RowDataPacket[]>(
        `SELECT * FROM orders
         WHERE id = ? OR id = ?
         LIMIT 1`,
        [cleanOrderId, `#${cleanOrderId}`]
      );
      existingOrder = existingRows[0];
      if (!existingOrder) {
        return NextResponse.json(
          { success: false, error: `Order #${cleanOrderId} not found.` },
          { status: 404 }
        );
      }

      let savedPaymentMethod: Record<string, any> = {};
      try {
        savedPaymentMethod =
          typeof existingOrder.payment_method === "string"
            ? JSON.parse(existingOrder.payment_method || "{}")
            : existingOrder.payment_method || {};
      } catch {
        savedPaymentMethod = {};
      }
      if (String(savedPaymentMethod.razorpay_order_id || "") !== String(order_id)) {
        return NextResponse.json(
          { success: false, error: "Razorpay order ID does not match the saved order payment attempt." },
          { status: 400 }
        );
      }
    }

    // 2. Verify live payment status directly with Razorpay
    const razorpay = getRazorpayClient();
    let paymentEntity: any = null;
    try {
      paymentEntity = await razorpay.payments.fetch(payment_id);
      if (
        paymentEntity.id !== String(payment_id) ||
        paymentEntity.order_id !== String(order_id)
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Payment order mismatch detected during Razorpay verification.",
          },
          { status: 400 }
        );
      }
      if (!isRazorpayLiveModeConfigured()) {
        return NextResponse.json(
          {
            success: false,
            pending: true,
            error: "Razorpay is configured in test mode; sandbox transactions are not completed customer payments.",
          },
          { status: 402 }
        );
      }
      if (paymentEntity.status === "authorized") {
        paymentEntity = await razorpay.payments.capture(
          payment_id,
          paymentEntity.amount,
          paymentEntity.currency || "INR"
        );
      }
      if (paymentEntity.status === "failed") {
        if (cleanOrderId) {
          await markOrderPaymentFailed({
            orderId: cleanOrderId,
            reason: `Payment failed: ${paymentEntity.error_description || "Declined"}`,
          });
        }
        return NextResponse.json(
          {
            success: false,
            error: paymentEntity.error_description || "Payment failed in Razorpay.",
          },
          { status: 400 }
        );
      }
      if (paymentEntity.status !== "captured") {
        return NextResponse.json(
          {
            success: false,
            pending: true,
            error: `Payment is currently '${paymentEntity.status}' and not captured yet.`,
          },
          { status: 402 }
        );
      }
    } catch (fetchErr: any) {
      console.error("[verify-payment] Razorpay payment fetch error:", fetchErr);
      return NextResponse.json(
        {
          success: false,
          error:
            fetchErr?.error?.description ||
            fetchErr?.message ||
            "Unable to verify payment status with Razorpay.",
        },
        { status: 502 }
      );
    }

    let whatsappResult: any = null;

    // 3. Verify amount matches DB order and atomically transition to paid
    if (existingOrder) {
      if (
        !verifyRazorpayAmountAndCurrency(
          paymentEntity.amount,
          paymentEntity.currency,
          existingOrder.final_amount
        )
      ) {
        return NextResponse.json(
          {
            success: false,
            error: "Paid amount does not match the verified order total.",
          },
          { status: 400 }
        );
      }

      const result = await markOrderPaymentPaid({
        orderId: cleanOrderId,
        razorpayPaymentId: payment_id,
        razorpayOrderId: order_id,
        source: "Razorpay Verification",
      });

      if (result.alreadyPaid) {
        return NextResponse.json({
          success: true,
          message: "Payment already verified",
          order_id,
          payment_id,
          orderId: cleanOrderId,
          alreadyProcessed: true,
        });
      }

      whatsappResult = result.whatsappResult;
    }

    return NextResponse.json({
      success: true,
      message: "Payment verified successfully",
      order_id,
      payment_id,
      whatsappSent: whatsappResult?.success || false,
      whatsappUrl: whatsappResult?.whatsappUrl,
    });
  } catch (error: any) {
    console.error("Payment verification error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Internal server error during verification",
      },
      { status: 500 }
    );
  }
}
