import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { upsertUserSavedAddress } from "@/lib/db/addresses";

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

    const existing = await sql`
      SELECT * FROM addresses WHERE id = ${id} AND user_id = ${auth.userId} LIMIT 1
    `;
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

    await upsertUserSavedAddress({
      userId: auth.userId,
      addressId: id,
      fullName: stringField("fullName", current.full_name),
      phone: stringField("phone", current.phone),
      house: stringField("house", current.house),
      street: stringField("street", current.street),
      area: stringField("area", current.area),
      city: stringField("city", current.city, "Kozhikode (Calicut)"),
      state: stringField("state", current.state, "Kerala"),
      pinCode: stringField("pinCode", current.pin_code),
      latitude: coordinate("latitude"),
      longitude: coordinate("longitude"),
      ...(hasField("type") && typeof body.type === "string" && body.type.trim()
        ? { type: body.type }
        : {}),
      ...(hasField("isDefault") ? { isDefault: Boolean(body.isDefault) } : {}),
    });

    return NextResponse.json({ success: true, message: "Address updated successfully" });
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

    await sql`UPDATE addresses SET is_default = 0 WHERE user_id = ${auth.userId}`;
    await sql`UPDATE addresses SET is_default = 1 WHERE id = ${id} AND user_id = ${auth.userId}`;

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
    const deleted = await sql`
      DELETE FROM addresses
      WHERE id = ${id} AND user_id = ${auth.userId}
      RETURNING id
    `;
    if (deleted.length === 0) {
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
