import { NextResponse } from "next/server";
import { query } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { fetchActiveDeliveryTiers } from "@/lib/delivery/service";
import {
  DEFAULT_ABOUT_DELIVERY_TIERS,
  parseAboutPageContent,
} from "@/lib/aboutPageContent";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await query<RowDataPacket[]>(
      `SELECT value FROM store_settings
       WHERE \`key\` = ?
       LIMIT 1`,
      ["about_page_content"]
    );
    const rawContent = settings?.[0]?.value;
    const content = parseAboutPageContent(
      typeof rawContent === "string" ? rawContent : undefined
    );
    const configuredTiers = await fetchActiveDeliveryTiers();
    const deliveryTiers = configuredTiers.length
      ? configuredTiers
      : DEFAULT_ABOUT_DELIVERY_TIERS;
    const maxDeliveryKm = Math.max(...deliveryTiers.map((tier) => tier.max_km));

    return NextResponse.json(
      {
        success: true,
        content,
        deliveryTiers,
        maxDeliveryKm,
      },
      {
        headers: {
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      }
    );
  } catch (error) {
    console.error("GET /api/about error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch About Us content" },
      { status: 500 }
    );
  }
}
