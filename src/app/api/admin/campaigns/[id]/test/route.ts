import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { sendTestCampaignEmail } from "@/lib/campaignEmail";
import { getStoreBrandingSettings } from "@/lib/storeSettingsServer";

export const dynamic = "force-dynamic";

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const { id } = await context.params;
    const campaignId = parseInt(id, 10);
    if (isNaN(campaignId)) {
      return NextResponse.json({ success: false, error: "Invalid campaign ID" }, { status: 400 });
    }

    const body = await req.json();
    const testEmail = (body.testEmail || "").trim();

    if (!testEmail || !/^\S+@\S+\.\S+$/.test(testEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid recipient email address for testing." },
        { status: 400 }
      );
    }

    const campaignRows = await query<RowDataPacket[]>(
      `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
      [campaignId]
    );

    if (campaignRows.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }

    const c = campaignRows[0];
    const branding = await getStoreBrandingSettings();

    const result = await sendTestCampaignEmail(
      {
        campaignName: c.campaign_name,
        festivalType: c.festival_type,
        emailSubject: c.email_subject,
        emailHeading: c.email_heading,
        emailContent: c.email_content,
        bannerImage: c.banner_image,
        discountPercentage: c.discount_percentage,
        couponCode: c.coupon_code,
        ctaText: c.cta_text,
        ctaUrl: c.cta_url,
        emailTheme: c.email_theme || "clean-white",
        bannerBg: c.banner_bg || "#FFFFFF",
        offerStartDate: c.offer_start_date || null,
        offerEndDate: c.offer_end_date || null,
        storeName: branding.store_name ? `${branding.store_name} Florist & Event Decor` : undefined,
        storeAddress: c.footer_address || branding.store_address,
        storePhone: branding.store_phone,
      },
      testEmail
    );

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to send test email" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Test email successfully sent to ${testEmail}!`,
      messageId: result.messageId,
    });
  } catch (err: any) {
    console.error("POST /api/admin/campaigns/[id]/test error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to send test email" },
      { status: 500 }
    );
  }
}
