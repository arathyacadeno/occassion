import { sql } from "@/lib/db/neon";
import { sendWhatsAppToOwner } from "@/lib/whatsapp/service";
import { dispatchOrderEmailsFromDb } from "@/lib/email";
import { isSpecificOrCustomSlot } from "@/lib/delivery/schedule";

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
  const normalizedCurrency = String(currency || "INR").toUpperCase().trim();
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
  const existingRows = await sql`
    SELECT * FROM orders
    WHERE id = ${cleanId} OR id = ${hashId}
    LIMIT 1
  `;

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

  const updatedPaymentMethodJson = mergePaymentMethodMetadata(
    existingOrder.payment_method,
    {
      razorpay_payment_id: input.razorpayPaymentId || null,
      razorpay_order_id: input.razorpayOrderId || null,
      server_verification: {
        status: "verified",
        verified_at: new Date().toISOString(),
        amount: Number(existingOrder.final_amount),
        currency: "INR",
        source: input.source,
      },
    }
  );

  const noteTag = input.razorpayPaymentId
    ? `Razorpay: ${input.razorpayPaymentId}`
    : `${input.source}`;

  if (existingOrder.payment_status === "paid") {
    // Keep payment metadata synced if missing, without re-sending notifications
    if (
      (input.razorpayPaymentId && !String(existingOrder.notes || "").includes(input.razorpayPaymentId)) ||
      (input.razorpayPaymentId && !String(existingOrder.payment_method || "").includes(input.razorpayPaymentId))
    ) {
      await sql`
        UPDATE orders
        SET payment_method = ${updatedPaymentMethodJson},
            notes = CASE
              WHEN notes IS NULL OR notes = '' THEN ${noteTag}
              WHEN notes LIKE ${"%" + (input.razorpayPaymentId || "Razorpay") + "%"} THEN notes
              ELSE notes || ' | ' || ${noteTag}
            END,
            updated_at = NOW()
        WHERE id = ${existingOrder.id}
      `;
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

  const transitionedRows = await sql`
    UPDATE orders
    SET payment_status = 'paid',
        order_status = CASE
          WHEN order_status IS NULL OR order_status = '' OR order_status IN ('pending', 'pending_payment') THEN 'confirmed'
          ELSE order_status
        END,
        payment_method = ${updatedPaymentMethodJson},
        tracking_timeline = COALESCE(${updatedTimelineJson}, tracking_timeline),
        notes = CASE
          WHEN notes IS NULL OR notes = '' THEN ${noteTag}
          WHEN notes LIKE ${"%" + (input.razorpayPaymentId || "Razorpay") + "%"} THEN notes
          ELSE notes || ' | ' || ${noteTag}
        END,
        updated_at = NOW()
    WHERE id = ${existingOrder.id}
      AND COALESCE(payment_status, '') != 'paid'
    RETURNING *
  `;

  if (!transitionedRows || transitionedRows.length === 0) {
    return {
      found: true,
      alreadyPaid: true,
      transitioned: false,
      order: existingOrder,
      whatsappResult: null,
    };
  }

  const order = transitionedRows[0];
  const orderItems = await sql`SELECT * FROM order_items WHERE order_id = ${order.id}`;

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

  const existingRows = await sql`
    SELECT id, payment_status FROM orders
    WHERE id = ${cleanId} OR id = ${"#" + cleanId}
    LIMIT 1
  `;
  const existing = existingRows[0];
  if (!existing || existing.payment_status === "paid") {
    return false;
  }

  const updatedRows = await sql`
    UPDATE orders
    SET payment_status = 'failed',
        order_status = CASE
          WHEN order_status IS NULL OR order_status = '' OR order_status = 'pending' THEN 'pending_payment'
          ELSE order_status
        END,
        notes = CASE
          WHEN notes IS NULL OR notes = '' THEN ${params.reason}
          WHEN notes LIKE ${"%" + params.reason + "%"} THEN notes
          ELSE notes || ' | ' || ${params.reason}
        END,
        updated_at = NOW()
    WHERE id = ${existing.id}
      AND COALESCE(payment_status, '') != 'paid'
    RETURNING id
  `;

  return updatedRows.length > 0;
}
