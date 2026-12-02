import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import {
  deduplicateUserAddressRows,
  upsertUserSavedAddress,
} from "@/lib/db/addresses";

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    let addresses: any[] = [];

    // 1. Fetch from Neon Postgres and deduplicate any duplicate saved addresses
    const neonRows = await sql`
      SELECT
        id, full_name, phone, house, street, area, city, state, pin_code,
        latitude, longitude, type, is_default, created_at, updated_at
      FROM addresses
      WHERE user_id = ${auth.userId}
      ORDER BY is_default DESC, updated_at DESC
    `;
    if (neonRows && neonRows.length > 0) {
      addresses = await deduplicateUserAddressRows(auth.userId, neonRows);
    }

    // 2. If user has 0 saved addresses, check past orders in Neon for previously used delivery address
    if (addresses.length === 0) {
      const oRows = await sql`
        SELECT delivery_address, customer_name, customer_phone, created_at
        FROM orders
        WHERE user_id = ${auth.userId} AND delivery_address IS NOT NULL
        ORDER BY created_at DESC LIMIT 1
      `;
      const orderWithAddr = oRows[0];

      if (orderWithAddr) {
        let parsedAddr: any = null;
        try {
          parsedAddr = typeof orderWithAddr.delivery_address === "string"
            ? JSON.parse(orderWithAddr.delivery_address)
            : orderWithAddr.delivery_address;
        } catch {}

        if (parsedAddr && (parsedAddr.houseBuilding || parsedAddr.house)) {
          const now = new Date().toISOString();
          const addrId = "addr-auto-" + Math.random().toString(36).substring(2, 9);
          const fullName = (parsedAddr.fullName || orderWithAddr.customer_name || "Customer").trim();
          const phone = (parsedAddr.mobile || parsedAddr.phone || orderWithAddr.customer_phone || "").trim();
          const house = (parsedAddr.houseBuilding || parsedAddr.house || "").trim();
          const street = (parsedAddr.street || "").trim();
          const area = (parsedAddr.landmark || parsedAddr.area || "").trim();
          const city = (parsedAddr.city || "Calicut").trim();
          const state = (parsedAddr.state || "Kerala").trim();
          const pinCode = (parsedAddr.pinCode || parsedAddr.pincode || "673004").trim();

          await sql`
            INSERT INTO addresses (
              id, user_id, full_name, phone, house, street, area, city, state, pin_code,
              type, is_default, created_at, updated_at
            ) VALUES (
              ${addrId}, ${auth.userId}, ${fullName}, ${phone}, ${house}, ${street},
              ${area}, ${city}, ${state}, ${pinCode},
              'Home', 1, ${now}, ${now}
            ) ON CONFLICT (id) DO NOTHING
          `;

          addresses = [{
            id: addrId,
            fullName,
            phone,
            house,
            street,
            area,
            city,
            state,
            pinCode,
            type: "Home",
            isDefault: true,
            createdAt: now,
          }];
        }
      }
    }

    return NextResponse.json({ success: true, addresses });
  } catch (error: any) {
    console.error("Addresses GET error:", error);
    return NextResponse.json({ success: false, error: "Failed to fetch addresses" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const body = await request.json();
    const {
      fullName,
      phone,
      house,
      street,
      area,
      city,
      state,
      pinCode,
      latitude,
      longitude,
      type = "Home",
      isDefault = false,
    } = body;

    if (!fullName || !phone || !house || !pinCode) {
      return NextResponse.json(
        { success: false, error: "Full name, phone, house/building, and PIN code are required" },
        { status: 400 }
      );
    }

    const saved = await upsertUserSavedAddress({
      userId: auth.userId,
      fullName,
      phone,
      house,
      street,
      area,
      city,
      state,
      pinCode,
      latitude,
      longitude,
      type,
      isDefault,
    });

    return NextResponse.json({
      success: true,
      message: saved.deduplicated
        ? "Existing matching address updated"
        : "Address saved successfully",
      deduplicated: saved.deduplicated,
      addressId: saved.addressId,
      address: saved.address,
    });
  } catch (error: any) {
    console.error("Address POST error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to save address" }, { status: 500 });
  }
}
