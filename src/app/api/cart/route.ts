import { NextResponse } from "next/server";
import { query, execute, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const rows = await query<RowDataPacket[]>(
      `SELECT
        ci.id, ci.product_id, ci.quantity, ci.variant_id, ci.created_at,
        p.name, p.slug, p.price, p.discount_price, p.stock, p.active, p.images
       FROM cart_items ci
       JOIN products p ON ci.product_id = p.id
       WHERE ci.user_id = ?
       ORDER BY ci.created_at DESC`,
      [auth.userId]
    );

    let subtotal = 0;
    const items = rows.map((r: any) => {
      let images = [];
      try {
        images = typeof r.images === "string" ? JSON.parse(r.images) : r.images;
      } catch {
        images = [r.images];
      }

      const numPrice = Number(r.price) || 0;
      const numQty = Number(r.quantity) || 1;
      const itemTotal = numPrice * numQty;
      subtotal += itemTotal;

      return {
        id: r.id,
        productId: r.product_id,
        name: r.name,
        slug: r.slug,
        price: numPrice,
        originalPrice: r.discount_price ? Number(r.discount_price) : null,
        image: images[0] || "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647384/occasions/products/flower-bouquet/flower-bouquet-white-casablanca-lilies.jpg",
        quantity: numQty,
        stock: Number(r.stock) || 0,
        inStock: (Number(r.stock) || 0) >= numQty && Number(r.active) === 1,
        variantId: r.variant_id,
        itemTotal,
      };
    });

    return NextResponse.json({
      success: true,
      items,
      itemCount: items.reduce((sum: number, it: any) => sum + it.quantity, 0),
      subtotal,
    });
  } catch (error: any) {
    console.error("Cart GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch cart" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const { productId, quantity = 1, variantId = null } = body;

    if (!productId) {
      return NextResponse.json({ success: false, error: "Product ID is required" }, { status: 400 });
    }

    const qtyToAdd = Math.max(1, Number(quantity) || 1);

    const txResult = await withTransaction(async (conn) => {
      // 1. Backend validation: Product exists, active, stock
      const [products] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM products WHERE id = ? OR slug = ? LIMIT 1 FOR UPDATE`,
        [productId, productId]
      );
      const product = products[0];

      if (!product) {
        return { status: 404, body: { success: false, error: "Product not found" } };
      }
      if (!product.active) {
        return {
          status: 400,
          body: { success: false, error: "This product is currently unavailable" },
        };
      }
      const currentStock = Number(product.stock) || 0;
      if (currentStock <= 0) {
        return {
          status: 400,
          body: { success: false, error: "Sorry, this product is currently out of stock" },
        };
      }

      // 2. Check existing cart item
      const [existingRows] = await conn.query<RowDataPacket[]>(
        `SELECT id, quantity FROM cart_items
         WHERE user_id = ? AND product_id = ?
         LIMIT 1
         FOR UPDATE`,
        [auth.userId, product.id]
      );
      const existing = existingRows[0];

      let newQty = qtyToAdd;

      if (existing) {
        newQty = Number(existing.quantity) + qtyToAdd;
        if (newQty > currentStock) {
          return {
            status: 400,
            body: {
              success: false,
              error: `Only ${currentStock} items available in stock. You already have ${existing.quantity} in your cart.`,
            },
          };
        }

        await conn.execute(
          `UPDATE cart_items
           SET quantity = ?, updated_at = NOW(3)
           WHERE id = ? AND user_id = ?`,
          [newQty, existing.id, auth.userId]
        );
      } else {
        if (newQty > currentStock) {
          return {
            status: 400,
            body: { success: false, error: `Only ${currentStock} items available in stock` },
          };
        }

        const cartItemId = "cart-" + Math.random().toString(36).substring(2, 10);
        await conn.execute(
          `INSERT INTO cart_items (id, user_id, product_id, quantity, variant_id, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, NOW(3), NOW(3))`,
          [cartItemId, auth.userId, product.id, newQty, variantId]
        );
      }

      return {
        status: 200,
        body: {
          success: true,
          message: `Added ${product.name} to cart`,
          productId: product.id,
          quantity: newQty,
        },
      };
    });

    return NextResponse.json(txResult.body, { status: txResult.status });
  } catch (error: any) {
    console.error("Cart POST error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to add to cart" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    await execute(`DELETE FROM cart_items WHERE user_id = ?`, [auth.userId]);

    return NextResponse.json({ success: true, message: "Cart cleared successfully" });
  } catch (error: any) {
    console.error("Cart clear error:", error);
    return NextResponse.json({ success: false, error: "Failed to clear cart" }, { status: 500 });
  }
}
