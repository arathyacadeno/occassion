import { NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import {
  upsertUserSavedAddress,
  validateAddressInput,
} from "@/lib/db/addresses";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const { id } = await params;
    const body = await request.json();
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json({ success: false, error: "Address details are required." }, { status: 400 });
    }

    const existing = await query<RowDataPacket[]>(
      `SELECT * FROM addresses WHERE id = ? AND user_id = ? LIMIT 1`,
      [id, auth.userId]
    );
    if (!existing || existing.length === 0) {
      return NextResponse.json({ success: false, error: "Address not found" }, { status: 404 });
    }

    const current = existing[0];
    const hasField = (field: string) => Object.prototype.hasOwnProperty.call(body, field);
    const stringField = (field: string, currentValue: unknown, fallback = "") => {
      const value = body[field];
      return typeof value === "string" && value.trim()
        ? value
        : String(currentValue ?? fallback);
    };
    const coordinate = (field: "latitude" | "longitude") => {
      if (!hasField(field)) {
        return current[field] === null || current[field] === undefined
          ? null
          : Number(current[field]);
      }
      if (body[field] === null || body[field] === "") return null;
      const value = Number(body[field]);
      return Number.isFinite(value) ? value : null;
    };

    const resolvedFullName = stringField("fullName", current.full_name);
    const resolvedPhone = stringField("phone", current.phone);
    const resolvedHouse = stringField("house", current.house);
    const resolvedPinCode = stringField("pinCode", current.pin_code);

    const validationError = validateAddressInput({
      fullName: resolvedFullName,
      phone: resolvedPhone,
      house: resolvedHouse,
      pinCode: resolvedPinCode,
    });
    if (validationError) {
      return NextResponse.json({ success: false, error: validationError }, { status: 400 });
    }

    const updated = await upsertUserSavedAddress({
      userId: auth.userId,
      addressId: id,
      fullName: resolvedFullName,
      phone: resolvedPhone,
      house: resolvedHouse,
      street: hasField("street") && typeof body.street === "string" ? body.street : String(current.street ?? ""),
      area: hasField("area") && typeof body.area === "string" ? body.area : String(current.area ?? ""),
      city: stringField("city", current.city, "Kozhikode (Calicut)"),
      state: stringField("state", current.state, "Kerala"),
      pinCode: resolvedPinCode,
      latitude: coordinate("latitude"),
      longitude: coordinate("longitude"),
      ...(hasField("type") && typeof body.type === "string" && body.type.trim()
        ? { type: body.type }
        : {}),
      ...(hasField("isDefault") ? { isDefault: Boolean(body.isDefault) } : {}),
    });

    return NextResponse.json({
      success: true,
      message: "Address updated successfully",
      address: updated.address,
    });
  } catch (error: any) {
    console.error("Address PUT error:", error);
    return NextResponse.json({ success: false, error: "Failed to update address" }, { status: 500 });
  }
}

export async function PATCH(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(_request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const { id } = await params;

    const updated = await withTransaction(async (conn) => {
      const [existing] = await conn.query<RowDataPacket[]>(
        `SELECT id FROM addresses WHERE id = ? AND user_id = ? LIMIT 1`,
        [id, auth.userId]
      );
      if (!existing || existing.length === 0) {
        return false;
      }

      await conn.execute(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`, [auth.userId]);
      await conn.execute(
        `UPDATE addresses SET is_default = 1, updated_at = NOW(3) WHERE id = ? AND user_id = ?`,
        [id, auth.userId]
      );
      return true;
    });

    if (!updated) {
      return NextResponse.json({ success: false, error: "Address not found" }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: "Default address updated" });
  } catch (error: any) {
    console.error("Address default set error:", error);
    return NextResponse.json({ success: false, error: "Failed to set default address" }, { status: 500 });
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Authentication required" }, { status: 401 });
    }

    const { id } = await params;
    const deleted = await withTransaction(async (conn) => {
      const [existing] = await conn.query<RowDataPacket[]>(
        `SELECT id, is_default
         FROM addresses
         WHERE id = ? AND user_id = ?
         LIMIT 1`,
        [id, auth.userId]
      );
      if (!existing || existing.length === 0) {
        return false;
      }

      const target = existing[0];
      await conn.execute(`DELETE FROM addresses WHERE id = ? AND user_id = ?`, [id, auth.userId]);

      if (Boolean(target.is_default)) {
        const [nextDefault] = await conn.query<RowDataPacket[]>(
          `SELECT id
           FROM addresses
           WHERE user_id = ?
           ORDER BY updated_at DESC, created_at DESC
           LIMIT 1`,
          [auth.userId]
        );
        if (nextDefault.length > 0) {
          await conn.execute(
            `UPDATE addresses
             SET is_default = 1
             WHERE id = ? AND user_id = ?`,
            [nextDefault[0].id, auth.userId]
          );
        }
      }

      return true;
    });

    if (!deleted) {
      return NextResponse.json(
        { success: false, error: "Address not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ success: true, message: "Address deleted successfully" });
  } catch (error: any) {
    console.error("Address DELETE error:", error);
    return NextResponse.json({ success: false, error: "Failed to delete address" }, { status: 500 });
  }
}
