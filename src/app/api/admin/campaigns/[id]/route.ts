import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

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

    return NextResponse.json({
      success: true,
      campaign: campaign[0],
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
          banner_image, discount_percentage, coupon_code, cta_text, cta_url, status,
          created_at, updated_at
        ) VALUES (
          ${c.campaign_name + " (Copy)"}, ${c.festival_type}, ${c.email_subject}, ${c.email_heading},
          ${c.email_content}, ${c.banner_image}, ${c.discount_percentage}, ${c.coupon_code},
          ${c.cta_text}, ${c.cta_url}, 'Draft', NOW(), NOW()
        )
        RETURNING *;
      `;
      return NextResponse.json({
        success: true,
        campaign: cloned[0],
        message: "Campaign duplicated successfully as draft!",
      });
    }

    const {
      campaign_name,
      festival_type,
      email_subject,
      email_heading,
      email_content,
      banner_image,
      discount_percentage,
      coupon_code,
      cta_text,
      cta_url,
      scheduled_at,
      status,
    } = body;

    const updated = await sql`
      UPDATE festive_campaigns 
      SET campaign_name = COALESCE(${campaign_name?.trim()}, campaign_name),
          festival_type = COALESCE(${festival_type?.trim()}, festival_type),
          email_subject = COALESCE(${email_subject?.trim()}, email_subject),
          email_heading = COALESCE(${email_heading?.trim()}, email_heading),
          email_content = COALESCE(${email_content?.trim()}, email_content),
          banner_image = ${banner_image !== undefined ? banner_image : null},
          discount_percentage = ${discount_percentage !== undefined ? (discount_percentage ? parseInt(discount_percentage, 10) : null) : null},
          coupon_code = ${coupon_code !== undefined ? (coupon_code ? coupon_code.trim().toUpperCase() : null) : null},
          cta_text = COALESCE(${cta_text?.trim()}, cta_text),
          cta_url = COALESCE(${cta_url?.trim()}, cta_url),
          scheduled_at = ${scheduled_at ? new Date(scheduled_at).toISOString() : null},
          status = COALESCE(${status}, status),
          updated_at = NOW()
      WHERE id = ${campaignId}
      RETURNING *;
    `;

    if (updated.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }

    return NextResponse.json({
      success: true,
      campaign: updated[0],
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
