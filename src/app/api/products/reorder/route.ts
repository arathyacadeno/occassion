import { NextResponse } from "next/server";
import { withTransaction } from "@/lib/db/mysql";
import { requireAdminAuth } from "@/lib/auth/jwt";

export const dynamic = "force-dynamic";

export async function PUT(request: Request) {
  return handleReorder(request);
}

export async function POST(request: Request) {
  return handleReorder(request);
}

async function handleReorder(request: Request) {
  try {
    const authResult = await requireAdminAuth(request);
    if (!authResult.ok || !authResult.user) {
      return NextResponse.json(
        { success: false, error: authResult.error || "Forbidden: Admin access required" },
        { status: authResult.status }
      );
    }

    const body = await request.json();
    const orders = body.orders || body.products || body.productOrders;

    if (!Array.isArray(orders) || orders.length === 0) {
      return NextResponse.json({ success: false, error: "Missing or invalid orders array" }, { status: 400 });
    }

    const updates: { targetId: string; orderNum: number }[] = [];
    for (const item of orders) {
      if (!item) continue;
      const targetId = item.id || item.productId || item.slug;
      const orderNum = item.display_order ?? item.displayOrder ?? item.order;
      if (targetId && orderNum !== undefined && !isNaN(Number(orderNum))) {
        updates.push({ targetId: String(targetId), orderNum: Number(orderNum) });
      }
    }

    await withTransaction(async (conn) => {
      for (const u of updates) {
        await conn.execute(
          "UPDATE products SET display_order = ?, updated_at = NOW(3) WHERE id = ? OR slug = ?",
          [u.orderNum, u.targetId, u.targetId]
        );
      }
    });

    return NextResponse.json({
      success: true,
      message: `Updated display order for ${orders.length} products successfully`,
    });
  } catch (error: any) {
    console.error("Product reorder API error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to update product order" }, { status: 500 });
  }
}
