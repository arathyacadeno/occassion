import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { query, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { resolveContactSettings } from "@/lib/contactSettings";

export const dynamic = "force-dynamic";

// GET /api/admin/settings
export async function GET(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const rows = await query<RowDataPacket[]>(`SELECT \`key\`, value FROM store_settings`);
    const settingsRows = (rows || []) as unknown as { key: string; value: string }[];

    const settings: Record<string, string> = {
      store_name: "Occasions",
      store_tagline: "Luxury Florist & Celebration Atelier",
      store_logo: "/images/occasions-logo.png",
      header_logo: "/images/occasions-logo.png",
      footer_logo: "/images/occasions-logo.png",
      store_favicon: "",
      brand_description: "Bespoke floral arrangements, fresh bouquets, luxury cakes, and festive decor crafted in Calicut with love and precision.",
      primary_color: "#be185d",
      secondary_color: "#831843",
      store_phone: "",
      store_whatsapp: "",
      store_email: "occassions.flowers@gmail.com",
      store_address: "Mavoor Road, Kozhikode (Calicut), Kerala 673004",
      opening_hours: "Monday — Saturday: 09:00 AM — 6:30 PM\nSunday: 08:00 AM — 10:00 AM",
      currency_symbol: "₹",
      show_ifa_membership: "true",
    };

    for (const row of settingsRows) {
      settings[row.key] = row.value;
    }
    Object.assign(settings, resolveContactSettings(settings));

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (err: any) {
    console.error("GET /api/admin/settings error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to fetch settings" },
      { status: 500 }
    );
  }
}

// PUT /api/admin/settings
export async function PUT(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const { settings } = body;

    if (!settings || typeof settings !== "object") {
      return NextResponse.json(
        { success: false, error: "Settings object is required" },
        { status: 400 }
      );
    }

    // Write to MariaDB as single source of truth
    await withTransaction(async (conn) => {
      for (const [key, value] of Object.entries(settings)) {
        if (typeof value === "string") {
          await conn.execute(
            `INSERT INTO store_settings (\`key\`, value)
             VALUES (?, ?)
             ON DUPLICATE KEY UPDATE value = VALUES(value)`,
            [key, value]
          );
        }
      }
    });

    try {
      revalidatePath("/", "layout");
      revalidatePath("/favicon.ico");
    } catch {
      // non-blocking
    }

    return NextResponse.json({
      success: true,
      message: "Settings updated successfully",
      settings,
    });
  } catch (err: any) {
    console.error("PUT /api/admin/settings error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to update settings" },
      { status: 500 }
    );
  }
}
