import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { verifyWebhookSignature } from "@/lib/payment/razorpay";
import {
  cleanOrderIdValue,
  isRazorpayLiveModeConfigured,
  markOrderPaymentFailed,
  markOrderPaymentPaid,
} from "@/lib/payment/verifyOrderPayment";

export const dynamic = "force-dynamic";

async function findOrderByGatewayIds(params: {
  appOrderId?: string | null;
  razorpayOrderId?: string | null;
}) {
  if (params.appOrderId) {
    const cleanId = cleanOrderIdValue(params.appOrderId);
    const rows = await query<RowDataPacket[]>(
      `SELECT * FROM orders
       WHERE id = ? OR id = ?
       LIMIT 1`,
      [cleanId, `#${cleanId}`]
    );
    if (rows[0]) return rows[0];
  }

  if (params.razorpayOrderId) {
    const rows = await query<RowDataPacket[]>(
      `SELECT * FROM orders
       WHERE payment_method LIKE ?
       LIMIT 1`,
      [`%${params.razorpayOrderId}%`]
    );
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

    const appOrderId =
      paymentEntity?.notes?.appOrderId ||
      orderEntity?.notes?.appOrderId ||
      (paymentEntity?.receipt?.startsWith("rcpt_")
        ? paymentEntity.receipt.replace("rcpt_", "")
        : null) ||
      (orderEntity?.receipt?.startsWith("rcpt_")
        ? orderEntity.receipt.replace("rcpt_", "")
        : null);

    const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id || null;
    const paymentId = paymentEntity?.id || null;

    const dbOrder = await findOrderByGatewayIds({
      appOrderId,
      razorpayOrderId,
    });

    if (dbOrder) {
      const cleanId = cleanOrderIdValue(dbOrder.id);

      if (event === "payment.captured" || event === "order.paid") {
        if (!paymentId || !razorpayOrderId) {
          console.error(`[Razorpay Webhook] Missing payment transaction identifiers on Order #${cleanId}.`);
          return NextResponse.json({ status: "ignored_missing_transaction" });
        }
        if (!isRazorpayLiveModeConfigured()) {
          console.log(`[Razorpay Webhook] Ignoring sandbox capture for Order #${cleanId}.`);
          return NextResponse.json({ status: "ignored_test_mode_payment" });
        }

        const res = await markOrderPaymentPaid({
          orderId: cleanId,
          razorpayPaymentId: paymentId,
          razorpayOrderId,
          source: "Razorpay Webhook",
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
      } else if (
        event === "refund.processed" ||
        event === "refund.created" ||
        event === "payment.refunded"
      ) {
        await execute(
          `UPDATE orders
           SET payment_status = 'refunded',
               updated_at = NOW(3)
           WHERE id = ?`,
          [dbOrder.id]
        );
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
