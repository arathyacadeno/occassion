import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2/promise";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);

    if (auth && auth.role === "admin") {
      const coupons = await query<RowDataPacket[]>(
        `SELECT * FROM coupons ORDER BY active DESC, code ASC`
      );
      return NextResponse.json({ success: true, coupons });
    }

    // Public active coupons (respecting validity window and active linked campaign)
    const coupons = await query<RowDataPacket[]>(
      `SELECT code, discount_type, discount_value, min_order_value, max_discount, start_date, expiry_date
       FROM coupons
       WHERE active = 1
         AND (start_date IS NULL OR start_date <= NOW())
         AND (expiry_date IS NULL OR expiry_date >= NOW())
         AND (campaign_id IS NULL OR EXISTS (SELECT 1 FROM festive_campaigns fc WHERE fc.id = coupons.campaign_id))
       ORDER BY min_order_value ASC`
    );

    return NextResponse.json({ success: true, coupons });
  } catch (error: any) {
    console.error("Coupons GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch coupons" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await request.json();
    const { code, discountType, discountValue, minOrderValue, maxDiscount, expiryDate, usageLimit } = body;

    if (!code || !discountType || discountValue === undefined) {
      return NextResponse.json({ success: false, error: "Code, discount type, and discount value are required" }, { status: 400 });
    }

    const cleanCode = code.trim().toUpperCase();
    const id = "cpn-" + cleanCode.toLowerCase();

    await execute(
      `INSERT INTO coupons (
        id, code, discount_type, discount_value, min_order_value, max_discount, expiry_date, usage_limit, active
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, 1
      )
      ON DUPLICATE KEY UPDATE
        code = VALUES(code),
        discount_type = VALUES(discount_type),
        discount_value = VALUES(discount_value),
        min_order_value = VALUES(min_order_value),
        max_discount = VALUES(max_discount),
        expiry_date = VALUES(expiry_date),
        usage_limit = VALUES(usage_limit),
        active = VALUES(active)`,
      [
        id,
        cleanCode,
        discountType,
        Number(discountValue),
        minOrderValue ? Number(minOrderValue) : 0,
        maxDiscount ? Number(maxDiscount) : null,
        expiryDate || null,
        usageLimit ? Number(usageLimit) : 1000,
      ]
    );

    return NextResponse.json({ success: true, message: `Coupon ${cleanCode} created successfully` });
  } catch (error: any) {
    console.error("Coupon POST error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to create coupon" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { searchParams } = new URL(request.url);
    let id = searchParams.get("id");
    let code = searchParams.get("code");

    if (!id && !code) {
      try {
        const body = await request.json();
        id = body?.id || null;
        code = body?.code || null;
      } catch {
        // empty body
      }
    }

    if (!id && !code) {
      return NextResponse.json({ success: false, error: "Coupon ID or Code is required" }, { status: 400 });
    }

    const cleanCode = code ? code.trim().toUpperCase() : "";
    const cleanId = id ? id.trim() : "";

    await execute(
      `DELETE FROM coupons
       WHERE (id = ? AND ? != '')
          OR (code = ? AND ? != '')`,
      [cleanId, cleanId, cleanCode, cleanCode]
    );

    return NextResponse.json({ success: true, message: "Coupon deleted successfully" });
  } catch (error: any) {
    console.error("Coupon DELETE error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to delete coupon" }, { status: 500 });
  }
}
