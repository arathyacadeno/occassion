import { NextResponse } from "next/server";
import { query } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { resolveContactSettings } from "@/lib/contactSettings";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const rows = await query<RowDataPacket[]>(`SELECT \`key\`, value FROM store_settings`);
    const settingsRows = (rows || []) as unknown as { key: string; value: string }[];

    const settings: Record<string, string> = {
      store_name: "Occasions",
      store_tagline: "Luxury Florist & Celebration Atelier",
      store_logo: "/images/occasions-logo.png",
      header_logo: "/images/occasions-logo.png",
      footer_logo: "/images/occasions-logo.png",
      store_favicon: "",
      brand_description: "Looking for a flower shop in Calicut? Explore beautiful flower bouquets, fresh flower baskets, cakes and gifts with Occasions. Order online for special occasions.",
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

    return NextResponse.json(
      {
        success: true,
        settings,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (err: any) {
    console.error("GET /api/settings error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to load store settings" },
      { status: 500 }
    );
  }
}
