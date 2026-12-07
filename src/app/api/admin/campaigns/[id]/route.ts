import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { syncCampaignCoupon, removeCampaignCoupon } from "@/lib/campaignEmail";

export const dynamic = "force-dynamic";

export async function GET(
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

    const campaign = await sql`
      SELECT * FROM festive_campaigns WHERE id = ${campaignId} LIMIT 1;
    `;

    if (campaign.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }

    // Fetch delivery logs for this campaign
    const logs = await sql`
      SELECT * FROM campaign_email_logs 
      WHERE campaign_id = ${campaignId} 
      ORDER BY sent_at DESC 
      LIMIT 100;
    `;

    const rawCampaign = campaign[0];
    const mappedCampaign = {
      ...rawCampaign,
      id: String(rawCampaign.id),
      name: rawCampaign.campaign_name || rawCampaign.name || "",
      campaign_name: rawCampaign.campaign_name || rawCampaign.name || "",
      subject: rawCampaign.email_subject || rawCampaign.subject || "",
      email_subject: rawCampaign.email_subject || rawCampaign.subject || "",
      heading: rawCampaign.email_heading || rawCampaign.heading || "",
      email_heading: rawCampaign.email_heading || rawCampaign.heading || "",
      message: rawCampaign.email_content || rawCampaign.message || "",
      email_content: rawCampaign.email_content || rawCampaign.message || "",
      discount_percent: rawCampaign.discount_percentage != null ? Number(rawCampaign.discount_percentage) : (rawCampaign.discount_percent != null ? Number(rawCampaign.discount_percent) : null),
      discount_percentage: rawCampaign.discount_percentage != null ? Number(rawCampaign.discount_percentage) : (rawCampaign.discount_percent != null ? Number(rawCampaign.discount_percent) : null),
      email_theme: rawCampaign.email_theme || "clean-white",
      banner_bg: rawCampaign.banner_bg || "#FFFFFF",
      footer_address: rawCampaign.footer_address || null,
      offer_start_date: rawCampaign.offer_start_date || null,
      offer_end_date: rawCampaign.offer_end_date || null,
    };

    return NextResponse.json({
      success: true,
      campaign: mappedCampaign,
      logs,
    });
  } catch (err: any) {
    console.error("GET /api/admin/campaigns/[id] error:", err);
    return NextResponse.json({ success: false, error: "Failed to load campaign" }, { status: 500 });
  }
}

export async function PUT(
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

    // Check if duplicate request
    if (body.action === "duplicate") {
      const orig = await sql`SELECT * FROM festive_campaigns WHERE id = ${campaignId}`;
      if (orig.length === 0) {
        return NextResponse.json({ success: false, error: "Original campaign not found" }, { status: 404 });
      }
      const c = orig[0];
      const cloned = await sql`
        INSERT INTO festive_campaigns (
          campaign_name, festival_type, email_subject, email_heading, email_content,
          banner_image, discount_percentage, coupon_code, cta_text, cta_url,
          email_theme, banner_bg, footer_address, offer_start_date, offer_end_date,
          status, created_at, updated_at
        ) VALUES (
          ${c.campaign_name + " (Copy)"}, ${c.festival_type}, ${c.email_subject}, ${c.email_heading},
          ${c.email_content}, ${c.banner_image}, ${c.discount_percentage}, ${c.coupon_code},
          ${c.cta_text}, ${c.cta_url}, ${c.email_theme || "clean-white"}, ${c.banner_bg || "#FFFFFF"},
          ${c.footer_address || null}, ${c.offer_start_date || null}, ${c.offer_end_date || null},
          'Draft', NOW(), NOW()
        )
        RETURNING *;
      `;
      return NextResponse.json({
        success: true,
        campaign: cloned[0],
        message: "Campaign duplicated successfully as draft!",
      });
    }

    // Accept both camelCase and snake_case parameters
    const campaign_name = (body.campaign_name || body.name || "").trim() || undefined;
    const festival_type = (body.festival_type || "").trim() || undefined;
    const email_subject = (body.email_subject || body.subject || "").trim() || undefined;
    const email_heading = (body.email_heading || body.heading || "").trim() || undefined;
    const email_content = (body.email_content || body.message || body.content || "").trim() || undefined;
    const banner_image = body.banner_image;
    const discount_percentage = body.discount_percentage !== undefined
      ? body.discount_percentage
      : body.discount_percent;
    const coupon_code = body.coupon_code !== undefined
      ? (body.coupon_code ? String(body.coupon_code).trim().toUpperCase() : null)
      : undefined;
    const cta_text = (body.cta_text || "").trim() || undefined;
    const cta_url = (body.cta_url || "").trim() || undefined;
    const prevRows = await sql`SELECT coupon_code, offer_start_date, offer_end_date FROM festive_campaigns WHERE id = ${campaignId} LIMIT 1`;
    if (prevRows.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }
    const previousCouponCode = prevRows[0].coupon_code;

    const email_theme = (body.email_theme || "").trim() || undefined;
    const banner_bg = (body.banner_bg || "").trim() || undefined;
    const footer_address = body.footer_address !== undefined
      ? (body.footer_address ? String(body.footer_address).trim() : null)
      : undefined;
    const offer_start_date = body.offer_start_date !== undefined
      ? (body.offer_start_date ? String(body.offer_start_date).trim() : null)
      : undefined;
    const offer_end_date = body.offer_end_date !== undefined
      ? (body.offer_end_date ? String(body.offer_end_date).trim() : null)
      : undefined;
    const effectiveStart = offer_start_date !== undefined ? offer_start_date : prevRows[0].offer_start_date;
    const effectiveEnd = offer_end_date !== undefined ? offer_end_date : prevRows[0].offer_end_date;
    if (effectiveStart && effectiveEnd && effectiveEnd < effectiveStart) {
      return NextResponse.json(
        { success: false, error: "Offer end date must be on or after the offer start date." },
        { status: 400 }
      );
    }
    const scheduled_at = body.scheduled_at;
    const status = body.status;

    const updated = await sql`
      UPDATE festive_campaigns 
      SET campaign_name = COALESCE(${campaign_name || null}, campaign_name),
          festival_type = COALESCE(${festival_type || null}, festival_type),
          email_subject = COALESCE(${email_subject || null}, email_subject),
          email_heading = COALESCE(${email_heading || null}, email_heading),
          email_content = COALESCE(${email_content || null}, email_content),
          banner_image = ${banner_image !== undefined ? (banner_image ? String(banner_image).trim() : null) : sql`banner_image`},
          discount_percentage = ${discount_percentage !== undefined ? (discount_percentage ? parseInt(discount_percentage, 10) : null) : sql`discount_percentage`},
          coupon_code = ${coupon_code !== undefined ? coupon_code : sql`coupon_code`},
          cta_text = COALESCE(${cta_text || null}, cta_text),
          cta_url = COALESCE(${cta_url || null}, cta_url),
          email_theme = COALESCE(${email_theme || null}, email_theme),
          banner_bg = COALESCE(${banner_bg || null}, banner_bg),
          footer_address = ${footer_address !== undefined ? footer_address : sql`footer_address`},
          offer_start_date = ${offer_start_date !== undefined ? offer_start_date : sql`offer_start_date`},
          offer_end_date = ${offer_end_date !== undefined ? offer_end_date : sql`offer_end_date`},
          scheduled_at = ${scheduled_at !== undefined ? (scheduled_at ? new Date(scheduled_at).toISOString() : null) : sql`scheduled_at`},
          status = COALESCE(${status || null}, status),
          updated_at = NOW()
      WHERE id = ${campaignId}
      RETURNING *;
    `;

    if (updated.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }

    const saved = updated[0];
    await syncCampaignCoupon({
      campaignId: Number(saved.id),
      couponCode: saved.coupon_code,
      discountPercentage: saved.discount_percentage,
      offerStartDate: saved.offer_start_date,
      offerEndDate: saved.offer_end_date,
      previousCouponCode,
    });
    const mappedSaved = {
      ...saved,
      id: String(saved.id),
      name: saved.campaign_name,
      subject: saved.email_subject,
      heading: saved.email_heading,
      message: saved.email_content,
      discount_percent: saved.discount_percentage,
    };

    return NextResponse.json({
      success: true,
      campaign: mappedSaved,
      message: "Campaign updated successfully!",
    });
  } catch (err: any) {
    console.error("PUT /api/admin/campaigns/[id] error:", err);
    return NextResponse.json({ success: false, error: err.message || "Failed to update campaign" }, { status: 500 });
  }
}

export async function DELETE(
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

    const existing = await sql`SELECT id, coupon_code FROM festive_campaigns WHERE id = ${campaignId} LIMIT 1`;
    if (existing.length > 0) {
      await removeCampaignCoupon(campaignId, existing[0].coupon_code);
    }

    await sql`DELETE FROM festive_campaigns WHERE id = ${campaignId}`;

    return NextResponse.json({
      success: true,
      message: "Campaign deleted successfully",
    });
  } catch (err: any) {
    console.error("DELETE /api/admin/campaigns/[id] error:", err);
    return NextResponse.json({ success: false, error: "Failed to delete campaign" }, { status: 500 });
  }
}
