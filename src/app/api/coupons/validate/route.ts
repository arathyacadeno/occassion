import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2/promise";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { code, subtotal } = body;

    if (!code) {
      return NextResponse.json({ success: false, error: "Coupon code is required" }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const amount = Number(subtotal) || 0;

    const rows = await query<RowDataPacket[]>(
      `SELECT * FROM coupons WHERE UPPER(code) = ? LIMIT 1`,
      [cleanCode]
    );
    const coupon = rows[0];

    if (!coupon) {
      return NextResponse.json({ success: false, error: "Invalid coupon code" }, { status: 404 });
    }

    if (!coupon.active) {
      return NextResponse.json({ success: false, error: "This coupon is no longer active" }, { status: 400 });
    }

    if (coupon.campaign_id) {
      const campCheck = await query<RowDataPacket[]>(
        `SELECT id FROM festive_campaigns WHERE id = ? LIMIT 1`,
        [coupon.campaign_id]
      );
      if (campCheck.length === 0) {
        await execute(`DELETE FROM coupons WHERE id = ?`, [coupon.id]).catch(() => null);
        return NextResponse.json(
          { success: false, error: "This campaign coupon is no longer valid" },
          { status: 404 }
        );
      }
    }

    const now = new Date();
    if (coupon.start_date && new Date(coupon.start_date) > now) {
      const startLabel = new Date(coupon.start_date).toLocaleDateString("en-IN", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      });
      return NextResponse.json(
        { success: false, error: `This offer starts on ${startLabel} and is not active yet.` },
        { status: 400 }
      );
    }

    if (coupon.expiry_date && new Date(coupon.expiry_date) < now) {
      return NextResponse.json({ success: false, error: "This coupon has expired" }, { status: 400 });
    }

    const usageLimit = Number(coupon.usage_limit) || 1000;
    const timesUsed = Number(coupon.times_used) || 0;
    if (coupon.usage_limit && timesUsed >= usageLimit) {
      return NextResponse.json({ success: false, error: "Coupon usage limit reached" }, { status: 400 });
    }

    const minOrderVal = Number(coupon.min_order_value) || 0;
    if (amount < minOrderVal) {
      return NextResponse.json(
        {
          success: false,
          error: `Minimum order value of ₹${minOrderVal} required for this coupon. Your subtotal is ₹${amount}.`,
        },
        { status: 400 }
      );
    }

    let discount = 0;
    const discVal = Number(coupon.discount_value) || 0;
    const maxDisc = coupon.max_discount ? Number(coupon.max_discount) : null;

    if (coupon.discount_type === "percentage") {
      discount = Math.round((amount * discVal) / 100);
      if (maxDisc && discount > maxDisc) {
        discount = maxDisc;
      }
    } else {
      // Fixed discount
      discount = discVal;
    }

    // Ensure discount does not exceed subtotal
    discount = Math.min(discount, amount);

    return NextResponse.json({
      success: true,
      valid: true,
      code: coupon.code,
      discountType: coupon.discount_type,
      discountValue: discVal,
      discount,
      message: `Coupon applied! You saved ₹${discount}`,
    });
  } catch (error: any) {
    console.error("Coupon validate error:", error);
    return NextResponse.json({ success: false, error: "Failed to validate coupon" }, { status: 500 });
  }
}
