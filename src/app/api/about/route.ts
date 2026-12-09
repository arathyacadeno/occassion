import { NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { fetchActiveDeliveryTiers } from "@/lib/delivery/service";
import {
  DEFAULT_ABOUT_DELIVERY_TIERS,
  parseAboutPageContent,
} from "@/lib/aboutPageContent";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const settings = await sql`
      SELECT value FROM store_settings
      WHERE key = ${"about_page_content"}
      LIMIT 1
    `;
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
