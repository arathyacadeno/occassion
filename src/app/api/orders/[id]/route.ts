import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { dispatchOrderStatusUpdateEmailFromDb } from "@/lib/email";
import { normalizeOrderStatus } from "@/lib/emailTemplates";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const cleanId = id.trim().replace(/^#+/, "");
    const hashId = `#${cleanId}`;
    const auth = getAuthenticatedUser(request);

    const neonOrders = await sql`
      SELECT * FROM orders 
      WHERE id = ${cleanId} OR id = ${hashId} OR id = ${id}
      LIMIT 1
    `;

    if (!neonOrders || neonOrders.length === 0) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    const order = neonOrders[0];
    const items = await sql`
      SELECT 
        oi.*,
        COALESCE(c.name, p.category_id, 'Floral & Gifts') as category,
        ft.name AS subcategory
      FROM order_items oi
      LEFT JOIN products p ON oi.product_id = p.id OR oi.product_id = p.slug
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN flower_types ft ON p.flower_type_id = ft.id OR p.flower_type_id = ft.slug
      WHERE oi.order_id = ${order.id}
    `;

    // Security / Ownership check:
    if (auth?.role === "admin") {
      // Authorized administrator - full access to view order details
    } else if (order.user_id) {
      if (!auth) {
        return NextResponse.json(
          { success: false, error: "Please sign in to view this order", requiresAuth: true },
          { status: 401 }
        );
      }
      if (String(auth.userId) !== String(order.user_id)) {
        return NextResponse.json(
          { success: false, error: "Access denied. You do not have permission to view this order." },
          { status: 403 }
        );
      }
    }

    const deliveryAddress =
      typeof order.delivery_address === "string"
        ? JSON.parse(order.delivery_address || "{}")
        : order.delivery_address || {};
    const paymentMethod =
      typeof order.payment_method === "string"
        ? JSON.parse(order.payment_method || "{}")
        : order.payment_method || {};
    const trackingTimeline =
      typeof order.tracking_timeline === "string"
        ? JSON.parse(order.tracking_timeline || "[]")
        : order.tracking_timeline || [];

    // Extract Razorpay payment reference if recorded in notes
    let rzpPaymentId = paymentMethod.razorpay_payment_id || null;
    let rzpOrderId = paymentMethod.razorpay_order_id || null;
    if (!rzpPaymentId && typeof order.notes === "string") {
      const match = order.notes.match(/Razorpay:\s*(pay_[A-Za-z0-9]+)/i);
      if (match) {
        rzpPaymentId = match[1];
      }
    }
    if (!rzpOrderId && typeof order.notes === "string") {
      const match = order.notes.match(/(order_[A-Za-z0-9]+)/i);
      if (match) {
        rzpOrderId = match[1];
      }
    }

    return NextResponse.json({
      success: true,
      order: {
        ...order,
        deliveryAddress,
        paymentMethod: {
          ...paymentMethod,
          razorpay_payment_id: rzpPaymentId || paymentMethod.razorpay_payment_id || null,
          razorpay_order_id: rzpOrderId || paymentMethod.razorpay_order_id || null,
        },
        trackingTimeline,
        items,
      },
    });
  } catch (error: any) {
    console.error("Order GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch order" }, { status: 500 });
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const auth = getAuthenticatedUser(request);
    const body = await request.json().catch(() => ({}));
    const { action, status } = body;

    const cleanId = String(id).trim().replace(/^#+/, "");
    const neonOrders = await sql`
      SELECT * FROM orders 
      WHERE id = ${cleanId} OR id = ${"#" + cleanId} OR id = ${id}
      LIMIT 1
    `;
    if (!neonOrders || neonOrders.length === 0) {
      return NextResponse.json({ success: false, error: "Order not found" }, { status: 404 });
    }

    const order = neonOrders[0];
    const now = new Date().toISOString();

    // Customer cancellation
    if (action === "cancel") {
      if (auth && auth.role !== "admin" && order.user_id && order.user_id !== auth.userId) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
      }

      if (order.order_status !== "pending" && order.order_status !== "pending_payment" && order.order_status !== "confirmed") {
        return NextResponse.json(
          {
            success: false,
            error: `Order cannot be cancelled because it is already ${order.order_status.replace(/_/g, " ")}.`,
          },
          { status: 400 }
        );
      }

      // Restore stock for items & update order in Neon PostgreSQL
      const items = await sql`SELECT product_id, quantity FROM order_items WHERE order_id = ${id}`;

      let timeline: any[] = [];
      try {
        timeline = JSON.parse(order.tracking_timeline || "[]");
      } catch {
        timeline = [];
      }
      timeline.push({
        status: "cancelled",
        title: "Order Cancelled",
        time: new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit" }),
        date: "Today",
        completed: true,
        current: true,
        desc: "Order was cancelled by customer. Any charged amount will be refunded within 3-5 business days.",
      });

      const txQueries: any[] = [
        ...items.map((item) => sql`UPDATE products SET stock = stock + ${item.quantity} WHERE id = ${item.product_id}`),
        sql`
          UPDATE orders
          SET order_status = 'cancelled',
              payment_status = CASE WHEN payment_status = 'paid' THEN 'refunded' ELSE payment_status END,
              tracking_timeline = ${JSON.stringify(timeline)},
              updated_at = ${now}
          WHERE id = ${id}
        `,
      ];

      await sql.transaction(txQueries);

      return NextResponse.json({
        success: true,
        message: "Order cancelled successfully and stock restored",
        status: "cancelled",
      });
    }

    // Customer / Gateway payment failure reporting
    if (action === "fail" || action === "payment_failed") {
      if (auth && auth.role !== "admin" && order.user_id && order.user_id !== auth.userId) {
        return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 403 });
      }

      // If already paid, do not overwrite with failed
      if (order.payment_status === "paid") {
        return NextResponse.json({ success: false, error: "Order is already paid" }, { status: 400 });
      }

      const failNotes = body.notes || "Payment failed or cancelled during transaction";
      const updatedRows = await sql`
        UPDATE orders
        SET payment_status = CASE
              WHEN COALESCE(payment_status, '') = 'failed' THEN 'failed'
              ELSE 'pending'
            END,
            order_status = CASE
              WHEN order_status IS NULL OR order_status = '' OR order_status = 'pending' THEN 'pending_payment'
              ELSE order_status
            END,
            notes = CASE
              WHEN notes IS NULL OR notes = '' THEN ${failNotes}
              ELSE notes || E'\n' || ${failNotes}
            END,
            updated_at = ${now}
        WHERE id = ${id}
          AND COALESCE(payment_status, '') != 'paid'
        RETURNING payment_status, order_status
      `;
      if (updatedRows.length === 0) {
        return NextResponse.json(
          {
            success: false,
            error: "The order payment status changed. Refresh the order before retrying.",
          },
          { status: 409 }
        );
      }
      const updatedPaymentStatus = updatedRows[0].payment_status;
      const updatedOrderStatus = updatedRows[0].order_status;

      return NextResponse.json({
        success: true,
        message:
          updatedPaymentStatus === "failed"
            ? "Payment failed. The existing order is available for retry."
            : "Order kept as Payment Pending for retry",
        paymentStatus: updatedPaymentStatus,
        orderStatus: updatedOrderStatus,
      });
    }

    // Admin status update (fulfillment status only; payment status is automatic and determined strictly by verified transactions)
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    // Only verified paid orders may enter fulfillment.
    const paymentNorm = (order.payment_status || "pending").toLowerCase().trim();
    if (
      paymentNorm !== "paid" &&
      paymentNorm !== "success" &&
      status !== "cancelled" &&
      status !== "pending" &&
      status !== "pending_payment"
    ) {
      return NextResponse.json(
        {
          success: false,
          error: `Cannot update fulfillment status to '${status}'. Payment must be verified before fulfillment.`,
        },
        { status: 400 }
      );
    }

    const validStatuses = [
      "pending",
      "confirmed",
      "preparing",
      "processing",
      "shipped",
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];
    const normalizedInputStatus = status ? normalizeOrderStatus(status) : "";
    const previousStatus = normalizeOrderStatus(order.order_status);
    const newStatus =
      normalizedInputStatus && validStatuses.includes(normalizedInputStatus)
        ? normalizedInputStatus
        : previousStatus;

    // Update tracking timeline to mark steps up to newStatus as completed only if status was provided
    let timeline: any[] = [];
    try {
      timeline = JSON.parse(order.tracking_timeline || "[]");
    } catch {
      timeline = [];
    }

    if (normalizedInputStatus && validStatuses.includes(normalizedInputStatus)) {
      const statusOrder = [
        "pending",
        "confirmed",
        "preparing",
        "processing",
        "shipped",
        "out_for_delivery",
        "delivered",
      ];
      const canonicalTimelineStatus =
        newStatus === "processing"
          ? "preparing"
          : newStatus === "shipped"
          ? "out_for_delivery"
          : newStatus;
      const targetIdx = statusOrder.indexOf(
        statusOrder.includes(newStatus) ? newStatus : canonicalTimelineStatus
      );

      if (targetIdx !== -1) {
        timeline = timeline.map((step: any) => {
          const stepIdx = statusOrder.indexOf(step.status);
          if (stepIdx !== -1) {
            return {
              ...step,
              completed: stepIdx <= targetIdx,
              current: stepIdx === targetIdx,
            };
          }
          return step;
        });
      }
    }

    // Atomic transition: update & notify ONLY if status actually changed (prevents duplicate notifications)
    let didStatusChange = false;
    if (newStatus !== previousStatus) {
      const updatedRows = await sql`
        UPDATE orders
        SET order_status = ${newStatus},
            tracking_timeline = ${JSON.stringify(timeline)},
            updated_at = ${now}
        WHERE id = ${order.id}
          AND LOWER(REPLACE(REPLACE(TRIM(COALESCE(order_status, '')), ' ', '_'), '-', '_')) != ${newStatus}
        RETURNING id
      `;
      didStatusChange = Boolean(updatedRows && updatedRows.length > 0);
    }

    let emailNotificationResult: {
      sent: boolean;
      messageId?: string;
      error?: string;
      skippedDuplicate?: boolean;
    } | null = null;

    if (didStatusChange) {
      // Dispatch Customer-Only Order Status Email Notification via Resend (never sent to admin)
      try {
        emailNotificationResult = await dispatchOrderStatusUpdateEmailFromDb(cleanId, newStatus);
      } catch (emailErr: any) {
        console.warn("[Order Status Email] Non-blocking dispatch error:", emailErr?.message || emailErr);
      }
    }

    return NextResponse.json({
      success: true,
      message: didStatusChange
        ? `Order fulfillment status updated to ${newStatus}`
        : `Order fulfillment status is already ${newStatus}`,
      orderStatus: newStatus,
      paymentStatus: order.payment_status,
      statusChanged: didStatusChange,
      emailNotification: emailNotificationResult,
    });
  } catch (error: any) {
    console.error("Order PATCH error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to update order" }, { status: 500 });
  }
}
