import { NextResponse } from "next/server";
import { query } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import {
  deduplicateUserAddressRows,
  upsertUserSavedAddress,
  validateAddressInput,
} from "@/lib/db/addresses";

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    let addresses: any[] = [];

    // 1. Fetch from MariaDB and deduplicate any duplicate saved addresses
    const addressRows = await query<RowDataPacket[]>(
      `SELECT
        id, full_name, phone, house, street, area, city, state, pin_code,
        latitude, longitude, type, is_default, created_at, updated_at
       FROM addresses
       WHERE user_id = ?
       ORDER BY is_default DESC, updated_at DESC`,
      [auth.userId]
    );
    if (addressRows && addressRows.length > 0) {
      addresses = await deduplicateUserAddressRows(auth.userId, addressRows);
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

    const validationError = validateAddressInput({ fullName, phone, house, pinCode });
    if (validationError) {
      return NextResponse.json(
        { success: false, error: validationError },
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
