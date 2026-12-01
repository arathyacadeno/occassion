import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { verifyWebhookSignature } from "@/lib/payment/razorpay";
import {
  cleanOrderIdValue,
  markOrderPaymentFailed,
  markOrderPaymentPaid,
  verifyRazorpayAmountAndCurrency,
} from "@/lib/payment/verifyOrderPayment";

export const dynamic = "force-dynamic";

async function findOrderByGatewayIds(params: {
  appOrderId?: string | null;
  razorpayOrderId?: string | null;
  razorpayQrId?: string | null;
}) {
  if (params.appOrderId) {
    const cleanId = cleanOrderIdValue(params.appOrderId);
    const rows = await sql`
      SELECT * FROM orders
      WHERE id = ${cleanId} OR id = ${"#" + cleanId}
      LIMIT 1
    `;
    if (rows[0]) return rows[0];
  }

  if (params.razorpayQrId) {
    const rows = await sql`
      SELECT * FROM orders
      WHERE payment_method LIKE ${"%" + params.razorpayQrId + "%"}
      LIMIT 1
    `;
    if (rows[0]) return rows[0];
  }

  if (params.razorpayOrderId) {
    const rows = await sql`
      SELECT * FROM orders
      WHERE payment_method LIKE ${"%" + params.razorpayOrderId + "%"}
      LIMIT 1
    `;
    if (rows[0]) return rows[0];
  }

  return null;
}

export async function POST(request: Request) {
  try {
    const rawBody = await request.text();
    const signature = request.headers.get("x-razorpay-signature");

    if (!signature) {
      return NextResponse.json(
        { success: false, error: "Missing x-razorpay-signature header" },
        { status: 400 }
      );
    }

    const webhookSecret =
      process.env.RAZORPAY_WEBHOOK_SECRET || process.env.RAZORPAY_KEY_SECRET;
    if (!webhookSecret) {
      console.error(
        "[Razorpay Webhook] Neither RAZORPAY_WEBHOOK_SECRET nor RAZORPAY_KEY_SECRET is configured."
      );
      return NextResponse.json(
        { success: false, error: "Webhook secret not configured" },
        { status: 500 }
      );
    }

    if (!verifyWebhookSignature(rawBody, signature, webhookSecret)) {
      console.warn("[Razorpay Webhook] Signature verification failed.");
      return NextResponse.json(
        { success: false, error: "Invalid webhook signature" },
        { status: 400 }
      );
    }

    const payload = JSON.parse(rawBody);
    const event: string = payload.event;
    console.log(`[Razorpay Webhook] Received verified event: ${event}`);

    const paymentEntity = payload?.payload?.payment?.entity;
    const orderEntity = payload?.payload?.order?.entity;
    const qrEntity = payload?.payload?.qr_code?.entity;

    const appOrderId =
      paymentEntity?.notes?.appOrderId ||
      orderEntity?.notes?.appOrderId ||
      qrEntity?.notes?.appOrderId ||
      (paymentEntity?.receipt?.startsWith("rcpt_")
        ? paymentEntity.receipt.replace("rcpt_", "")
        : null) ||
      (orderEntity?.receipt?.startsWith("rcpt_")
        ? orderEntity.receipt.replace("rcpt_", "")
        : null);

    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id || qrEntity?.notes?.razorpay_order_id || null;
    const razorpayQrId = qrEntity?.id || paymentEntity?.notes?.qr_code_id || null;
    const paymentId = paymentEntity?.id || null;

    const dbOrder = await findOrderByGatewayIds({
      appOrderId,
      razorpayOrderId,
      razorpayQrId,
    });

    if (dbOrder) {
      const cleanId = cleanOrderIdValue(dbOrder.id);

      if (
        event === "payment.captured" ||
        event === "order.paid" ||
        event === "qr_code.credited"
      ) {
        const paidPaise = paymentEntity?.amount ?? orderEntity?.amount_paid;
        const paidCurrency = paymentEntity?.currency || orderEntity?.currency || "INR";

        if (
          paidPaise !== undefined &&
          !verifyRazorpayAmountAndCurrency(paidPaise, paidCurrency, dbOrder.final_amount)
        ) {
          console.error(
            `[Razorpay Webhook] Amount mismatch on Order #${cleanId}: paid=${paidPaise} ${paidCurrency}, expected=${dbOrder.final_amount} INR`
          );
          return NextResponse.json({ status: "ignored_amount_mismatch" });
        }

        const res = await markOrderPaymentPaid({
          orderId: cleanId,
          razorpayPaymentId: paymentId,
          razorpayOrderId,
          razorpayQrId,
          source: event === "qr_code.credited" ? "Razorpay QR Webhook" : "Razorpay Webhook",
        });
        console.log(
          `[Razorpay Webhook] Order #${cleanId} processed (${event}, transitioned: ${res.transitioned}).`
        );
      } else if (event === "payment.failed") {
        const errorDesc = paymentEntity?.error_description || "Transaction failed";
        await markOrderPaymentFailed({
          orderId: cleanId,
          reason: `Payment failed: ${errorDesc}`,
        });
        console.log(`[Razorpay Webhook] Order #${cleanId} marked as 'failed' via webhook.`);
      } else if (event === "qr_code.closed" && qrEntity?.close_reason !== "paid") {
        await markOrderPaymentFailed({
          orderId: cleanId,
          reason: `UPI QR closed (${qrEntity?.close_reason || "expired"}) before payment completed`,
          qrStatus: "expired",
        });
        console.log(`[Razorpay Webhook] Order #${cleanId} QR closed/expired.`);
      } else if (
        event === "refund.processed" ||
        event === "refund.created" ||
        event === "payment.refunded"
      ) {
        await sql`
          UPDATE orders
          SET payment_status = 'refunded',
              updated_at = NOW()
          WHERE id = ${dbOrder.id}
        `;
        console.log(`[Razorpay Webhook] Order #${cleanId} marked as 'refunded' via webhook.`);
      }
    }

    return NextResponse.json({ status: "ok" });
  } catch (error: any) {
    console.error("[Razorpay Webhook] Error processing event:", error);
    return NextResponse.json(
      { success: false, error: error?.message || "Webhook handling error" },
      { status: 500 }
    );
  }
}
