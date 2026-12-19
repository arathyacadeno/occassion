import { NextResponse } from "next/server";
import { getRazorpayClient } from "@/lib/payment/razorpay";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { cleanOrderIdValue } from "@/lib/payment/verifyOrderPayment";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export async function POST(request: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID || process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        { success: false, error: "Razorpay credentials not configured" },
        { status: 401 }
      );
    }

    const body = await request.json().catch(() => ({}));
    const { amount, currency = "INR", receipt, notes } = body;

    if (amount === undefined || amount === null || isNaN(Number(amount))) {
      return NextResponse.json(
        { success: false, error: "Valid amount is required" },
        { status: 400 }
      );
    }

    let amountInPaise = Math.round(Number(amount));

    // Validate minimum amount is at least 100 paise (₹1.00)
    if (amountInPaise < 100) {
      return NextResponse.json(
        { success: false, error: "Amount must be at least 100 paise (₹1.00)" },
        { status: 400 }
      );
    }

    const razorpay = getRazorpayClient();
    const rawAppOrderId = body.appOrderId || body.app_order_id || notes?.appOrderId;
    const cleanAppOrderId = rawAppOrderId ? cleanOrderIdValue(rawAppOrderId) : "";

    let dbOrder: any = null;
    let dbPaymentMethod: Record<string, any> = {};

    if (cleanAppOrderId) {
      const existingRows = await query<RowDataPacket[]>(
        `SELECT * FROM orders
         WHERE id = ? OR id = ?
         LIMIT 1`,
        [cleanAppOrderId, `#${cleanAppOrderId}`]
      );
      dbOrder = existingRows[0] || null;
      if (dbOrder) {
        if (dbOrder.user_id) {
          const auth = getAuthenticatedUser(request);
          if (!auth) {
            return NextResponse.json(
              { success: false, error: "Please sign in to complete payment for this order." },
              { status: 401 }
            );
          }
          if (auth.role !== "admin" && String(auth.userId) !== String(dbOrder.user_id)) {
            return NextResponse.json(
              { success: false, error: "Access denied. This order belongs to another account." },
              { status: 403 }
            );
          }
        }

        if (dbOrder.payment_status === "paid") {
          return NextResponse.json(
            {
              success: false,
              alreadyPaid: true,
              error: "This order has already been paid.",
            },
            { status: 409 }
          );
        }

        // Enforce authoritative server order total from database
        const dbPaise = Math.round(Number(dbOrder.final_amount) * 100);
        if (dbPaise >= 100) {
          amountInPaise = dbPaise;
        }

        try {
          dbPaymentMethod =
            typeof dbOrder.payment_method === "string"
              ? JSON.parse(dbOrder.payment_method || "{}")
              : dbOrder.payment_method || {};
        } catch {
          dbPaymentMethod = {};
        }

        // Reuse existing unpaid Razorpay order if amount matches
        if (dbPaymentMethod.razorpay_order_id) {
          try {
            const existingRzpOrder = await razorpay.orders.fetch(
              dbPaymentMethod.razorpay_order_id
            );
            if (
              existingRzpOrder &&
              existingRzpOrder.status !== "paid" &&
              Number(existingRzpOrder.amount) === amountInPaise
            ) {
              return NextResponse.json({
                success: true,
                key_id: keyId,
                order_id: existingRzpOrder.id,
                id: existingRzpOrder.id,
                amount: existingRzpOrder.amount,
                currency: existingRzpOrder.currency,
                receipt: existingRzpOrder.receipt,
                reused: true,
              });
            }
          } catch {
            // Create a fresh Razorpay order below if fetch fails
          }
        }
      }
    }

    const orderOptions = {
      amount: amountInPaise,
      currency: currency.toUpperCase(),
      receipt: receipt || `rcpt_${cleanAppOrderId || Date.now()}`,
      notes: {
        ...(notes || {}),
        ...(cleanAppOrderId ? { appOrderId: cleanAppOrderId } : {}),
      },
    };

    const order = await razorpay.orders.create(orderOptions);

    if (dbOrder) {
      const updatedMethod = {
        ...dbPaymentMethod,
        razorpay_order_id: order.id,
      };
      await execute(
        `UPDATE orders
         SET payment_method = ?,
             updated_at = NOW(3)
         WHERE id = ?
           AND COALESCE(payment_status, '') != 'paid'`,
        [JSON.stringify(updatedMethod), dbOrder.id]
      ).catch(() => null);
    }

    return NextResponse.json({
      success: true,
      key_id: keyId,
      order_id: order.id,
      id: order.id,
      amount: order.amount,
      currency: order.currency,
      receipt: order.receipt,
    });
  } catch (error: any) {
    console.error("Razorpay create-order error:", error);
    const statusCode = error?.statusCode || 500;
    return NextResponse.json(
      {
        success: false,
        error: error?.message || error?.error?.description || "Failed to create Razorpay order",
      },
      { status: statusCode }
    );
  }
}
