import { query, execute, withTransaction } from "@/lib/db/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { sendWhatsAppToOwner } from "@/lib/whatsapp/service";
import { dispatchOrderEmailsFromDb } from "@/lib/email";
import { isSpecificOrCustomSlot } from "@/lib/delivery/schedule";
import { getRazorpayClient } from "@/lib/payment/razorpay";

export interface MarkOrderPaidInput {
  orderId: string;
  razorpayPaymentId?: string | null;
  razorpayOrderId?: string | null;
  source: string;
}

export interface MarkOrderPaidResult {
  found: boolean;
  alreadyPaid: boolean;
  transitioned: boolean;
  order: any | null;
  whatsappResult: any | null;
}

export function isRazorpayLiveModeConfigured(): boolean {
  const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || "";
  return keyId.startsWith("rzp_live_");
}

export function cleanOrderIdValue(rawId: string | number): string {
  return String(rawId || "").trim().replace(/^#+/, "");
}

export function verifyRazorpayAmountAndCurrency(
  paidPaise: number | string | undefined | null,
  currency: string | undefined | null,
  expectedAmountInr: number | string
): boolean {
  const expectedPaise = Math.round(Number(expectedAmountInr) * 100);
  const actualPaise = Math.round(Number(paidPaise));
  if (!Number.isFinite(expectedPaise) || !Number.isFinite(actualPaise) || expectedPaise <= 0) {
    return false;
  }
  const normalizedCurrency = String(currency || "").toUpperCase().trim();
  if (normalizedCurrency !== "INR") {
    return false;
  }
  return actualPaise === expectedPaise;
}

function mergePaymentMethodMetadata(
  rawPaymentMethod: any,
  updates: {
    razorpay_payment_id?: string | null;
    razorpay_order_id?: string | null;
    server_verification?: {
      status: "verified";
      verified_at: string;
      amount: number;
      currency: "INR";
      source: string;
      mode: "live";
      payment_id: string;
      razorpay_order_id: string;
    };
  }
): string {
  let current: Record<string, any> = {};
  try {
    current =
      typeof rawPaymentMethod === "string"
        ? JSON.parse(rawPaymentMethod || "{}")
        : rawPaymentMethod && typeof rawPaymentMethod === "object"
          ? { ...rawPaymentMethod }
          : {};
  } catch {
    current = {};
  }

  if (updates.razorpay_payment_id) {
    current.razorpay_payment_id = updates.razorpay_payment_id;
  }
  if (updates.razorpay_order_id) {
    current.razorpay_order_id = updates.razorpay_order_id;
  }
  if (updates.server_verification) {
    current.server_verification = updates.server_verification;
  }

  return JSON.stringify(current);
}

/**
 * Atomically marks an order as paid and confirmed ONLY if not already paid.
 * Prevents duplicate payments, duplicate emails, and duplicate WhatsApp alerts.
 */
export async function markOrderPaymentPaid(
  input: MarkOrderPaidInput
): Promise<MarkOrderPaidResult> {
  const cleanId = cleanOrderIdValue(input.orderId);
  if (!cleanId) {
    return {
      found: false,
      alreadyPaid: false,
      transitioned: false,
      order: null,
      whatsappResult: null,
    };
  }

  const hashId = `#${cleanId}`;
  const existingRows = await query<RowDataPacket[]>(
    `SELECT * FROM orders
     WHERE id = ? OR id = ?
     LIMIT 1`,
    [cleanId, hashId]
  );

  const existingOrder = existingRows[0];
  if (!existingOrder) {
    return {
      found: false,
      alreadyPaid: false,
      transitioned: false,
      order: null,
      whatsappResult: null,
    };
  }

  const paymentId = String(input.razorpayPaymentId || "").trim();
  const razorpayOrderId = String(input.razorpayOrderId || "").trim();
  if (!paymentId || !razorpayOrderId) {
    throw new Error("A verified Razorpay payment ID and order ID are required.");
  }
  if (!isRazorpayLiveModeConfigured()) {
    throw new Error("Razorpay test-mode transactions cannot be marked as Paid.");
  }

  let existingPaymentMethod: Record<string, any> = {};
  try {
    existingPaymentMethod =
      typeof existingOrder.payment_method === "string"
        ? JSON.parse(existingOrder.payment_method || "{}")
        : existingOrder.payment_method && typeof existingOrder.payment_method === "object"
          ? { ...existingOrder.payment_method }
          : {};
  } catch {
    existingPaymentMethod = {};
  }

  if (
    existingPaymentMethod.razorpay_order_id &&
    String(existingPaymentMethod.razorpay_order_id) !== razorpayOrderId
  ) {
    throw new Error("Razorpay order ID does not match the order's saved payment attempt.");
  }
  if (
    String(existingOrder.payment_status || "").toLowerCase() === "paid" &&
    existingPaymentMethod.razorpay_payment_id &&
    String(existingPaymentMethod.razorpay_payment_id) !== paymentId
  ) {
    throw new Error("Razorpay payment ID does not match the order's saved payment.");
  }

  const gatewayPayment = await getRazorpayClient().payments.fetch(paymentId);
  if (
    gatewayPayment.id !== paymentId ||
    gatewayPayment.order_id !== razorpayOrderId ||
    gatewayPayment.status !== "captured" ||
    gatewayPayment.captured !== true ||
    !verifyRazorpayAmountAndCurrency(
      gatewayPayment.amount,
      gatewayPayment.currency,
      existingOrder.final_amount
    )
  ) {
    throw new Error("Razorpay transaction is not captured for the exact saved order amount.");
  }

  const updatedPaymentMethodJson = mergePaymentMethodMetadata(
    existingOrder.payment_method,
    {
      razorpay_payment_id: paymentId,
      razorpay_order_id: razorpayOrderId,
      server_verification: {
        status: "verified",
        verified_at: new Date().toISOString(),
        amount: Number(gatewayPayment.amount) / 100,
        currency: "INR",
        source: input.source,
        mode: "live",
        payment_id: paymentId,
        razorpay_order_id: razorpayOrderId,
      },
    }
  );

  const noteTag = `Razorpay: ${paymentId}`;

  if (String(existingOrder.payment_status || "").toLowerCase() === "paid") {
    const verification = existingPaymentMethod.server_verification || {};
    const metadataMatches =
      verification.status === "verified" &&
      verification.mode === "live" &&
      verification.payment_id === paymentId &&
      verification.razorpay_order_id === razorpayOrderId &&
      verifyRazorpayAmountAndCurrency(
        Number(verification.amount) * 100,
        verification.currency,
        existingOrder.final_amount
      );
    if (!metadataMatches) {
      const noteLike = `%${input.razorpayPaymentId || "Razorpay"}%`;
      await execute(
        `UPDATE orders
         SET payment_method = ?,
             notes = CASE
               WHEN notes IS NULL OR notes = '' THEN ?
               WHEN notes LIKE ? THEN notes
               ELSE CONCAT(notes, ' | ', ?)
             END,
             updated_at = NOW(3)
         WHERE id = ?
           AND LOWER(COALESCE(payment_status, '')) = 'paid'`,
        [updatedPaymentMethodJson, noteTag, noteLike, noteTag, existingOrder.id]
      );
    }

    return {
      found: true,
      alreadyPaid: true,
      transitioned: false,
      order: existingOrder,
      whatsappResult: null,
    };
  }

  let updatedTimelineJson: string | null = null;
  try {
    const rawTimeline = existingOrder.tracking_timeline;
    const timeline: any[] =
      typeof rawTimeline === "string"
        ? JSON.parse(rawTimeline || "[]")
        : Array.isArray(rawTimeline)
          ? rawTimeline
          : [];
    if (timeline.length > 0) {
      const hasConfirmedStep = timeline.some((t) => t.status === "confirmed");
      const timeLabel = new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" });
      const mappedTimeline = timeline.map((step) => {
        if (step.status === "pending" || step.status === "pending_payment") {
          return {
            ...step,
            status: "confirmed",
            title: "Payment Verified & Order Confirmed",
            desc: "Online payment confirmed via Razorpay. Our floral studio is preparing your order.",
            time: timeLabel,
            completed: true,
            current: !hasConfirmedStep,
          };
        }
        return step;
      });
      updatedTimelineJson = JSON.stringify(mappedTimeline);
    }
  } catch {
    updatedTimelineJson = null;
  }

  const noteLike = `%${input.razorpayPaymentId || "Razorpay"}%`;
  const transitionData = await withTransaction(async (conn) => {
    const [updateResult] = await conn.execute<ResultSetHeader>(
      `UPDATE orders
       SET payment_status = 'paid',
           order_status = CASE
             WHEN order_status IS NULL OR order_status = '' OR order_status IN ('pending', 'pending_payment') THEN 'confirmed'
             ELSE order_status
           END,
           payment_method = ?,
           tracking_timeline = COALESCE(?, tracking_timeline),
           notes = CASE
             WHEN notes IS NULL OR notes = '' THEN ?
             WHEN notes LIKE ? THEN notes
             ELSE CONCAT(notes, ' | ', ?)
           END,
           updated_at = NOW(3)
       WHERE id = ?
         AND COALESCE(payment_status, '') != 'paid'`,
      [
        updatedPaymentMethodJson,
        updatedTimelineJson,
        noteTag,
        noteLike,
        noteTag,
        existingOrder.id,
      ]
    );

    if (updateResult.affectedRows === 0) {
      return null;
    }

    const [orderRows] = await conn.query<RowDataPacket[]>(
      `SELECT * FROM orders WHERE id = ? LIMIT 1`,
      [existingOrder.id]
    );
    const transitionedOrder = orderRows[0];
    if (!transitionedOrder) {
      return null;
    }

    const [itemRows] = await conn.query<RowDataPacket[]>(
      `SELECT * FROM order_items WHERE order_id = ?`,
      [transitionedOrder.id]
    );

    return {
      order: transitionedOrder,
      orderItems: itemRows,
    };
  });

  if (!transitionData) {
    return {
      found: true,
      alreadyPaid: true,
      transitioned: false,
      order: existingOrder,
      whatsappResult: null,
    };
  }

  const { order, orderItems } = transitionData;

  let deliveryAddr: any = {};
  try {
    deliveryAddr =
      typeof order.delivery_address === "string"
        ? JSON.parse(order.delivery_address || "{}")
        : order.delivery_address || {};
  } catch {}

  let paymentMethod: any = {};
  try {
    paymentMethod =
      typeof order.payment_method === "string"
        ? JSON.parse(order.payment_method || "{}")
        : order.payment_method || {};
  } catch {}

  let whatsappResult: any = null;
  try {
    whatsappResult = await sendWhatsAppToOwner({
      orderId: cleanId,
      customerName: order.customer_name || "Customer",
      customerPhone: order.customer_phone || "",
      customerEmail: order.customer_email || "",
      receiverName: deliveryAddr.receiverName || deliveryAddr.fullName || order.customer_name,
      receiverPhone: deliveryAddr.receiverMobile || deliveryAddr.phone || order.customer_phone,
      houseBuilding: deliveryAddr.houseBuilding || deliveryAddr.house || "",
      street: deliveryAddr.street || "",
      landmark: deliveryAddr.landmark || deliveryAddr.area || "",
      city: deliveryAddr.city || "Kozhikode (Calicut)",
      state: deliveryAddr.state || "Kerala",
      pinCode: deliveryAddr.pinCode || deliveryAddr.pin_code || "",
      deliveryDate: deliveryAddr.deliveryDate || "",
      deliveryTime: deliveryAddr.deliveryTime || "",
      items: (orderItems || []).map((it: any) => ({
        name: it.product_name,
        quantity: it.quantity,
        price: it.product_price,
        subtotal: it.subtotal,
      })),
      subtotal: Number(order.subtotal) || 0,
      deliveryCharge: Number(order.delivery_charge) || 0,
      isCustomDelivery: Boolean(
        deliveryAddr.isCustomDelivery ||
          isSpecificOrCustomSlot(deliveryAddr.deliveryTime)
      ),
      discount: Number(order.discount) || 0,
      finalAmount: Number(order.final_amount) || 0,
      paymentMethod: paymentMethod?.type
        ? `${String(paymentMethod.type).toUpperCase()}`
        : "Razorpay Online",
      paymentStatus: "paid",
      paymentId: input.razorpayPaymentId || undefined,
      notes: order.notes || "",
      createdAt: order.created_at,
    });
  } catch (wpErr) {
    console.warn("WhatsApp admin notification error during order payment verification:", wpErr);
  }

  try {
    await dispatchOrderEmailsFromDb(cleanId, {
      paymentId: input.razorpayPaymentId ? String(input.razorpayPaymentId) : null,
      source: input.source,
    });
  } catch (emailErr: any) {
    console.warn(
      "[Email Service] Non-blocking error sending verified order emails:",
      emailErr?.message || emailErr
    );
  }

  return {
    found: true,
    alreadyPaid: false,
    transitioned: true,
    order,
    whatsappResult,
  };
}

/**
 * Records a gateway-confirmed failure while keeping the existing order available for retry.
 */
export async function markOrderPaymentFailed(params: {
  orderId: string;
  reason: string;
}): Promise<boolean> {
  const cleanId = cleanOrderIdValue(params.orderId);
  if (!cleanId) return false;

  const existingRows = await query<RowDataPacket[]>(
    `SELECT id, payment_status FROM orders
     WHERE id = ? OR id = ?
     LIMIT 1`,
    [cleanId, `#${cleanId}`]
  );
  const existing = existingRows[0];
  if (!existing || existing.payment_status === "paid") {
    return false;
  }

  const updateResult = await execute(
    `UPDATE orders
     SET payment_status = 'failed',
         order_status = CASE
           WHEN order_status IS NULL OR order_status = '' OR order_status = 'pending' THEN 'pending_payment'
           ELSE order_status
         END,
         notes = CASE
           WHEN notes IS NULL OR notes = '' THEN ?
           WHEN notes LIKE ? THEN notes
           ELSE CONCAT(notes, ' | ', ?)
         END,
         updated_at = NOW(3)
     WHERE id = ?
       AND COALESCE(payment_status, '') != 'paid'`,
    [params.reason, `%${params.reason}%`, params.reason, existing.id]
  );

  return updateResult.affectedRows > 0;
}
