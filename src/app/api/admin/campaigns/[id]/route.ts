import { NextRequest, NextResponse } from "next/server";
import { query, execute, withTransaction } from "@/lib/db/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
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

    const campaign = await query<RowDataPacket[]>(
      `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
      [campaignId]
    );

    if (campaign.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }

    // Fetch delivery logs for this campaign
    const logs = await query<RowDataPacket[]>(
      `SELECT * FROM campaign_email_logs
       WHERE campaign_id = ?
       ORDER BY sent_at DESC
       LIMIT 100`,
      [campaignId]
    );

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
      const clonedCampaign = await withTransaction(async (conn) => {
        const [orig] = await conn.query<RowDataPacket[]>(
          `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
          [campaignId]
        );
        if (orig.length === 0) {
          return null;
        }
        const c = orig[0];
        const [insertRes] = await conn.execute<ResultSetHeader>(
          `INSERT INTO festive_campaigns (
            campaign_name, festival_type, email_subject, email_heading, email_content,
            banner_image, discount_percentage, coupon_code, cta_text, cta_url,
            email_theme, banner_bg, footer_address, offer_start_date, offer_end_date,
            status, created_at, updated_at
          ) VALUES (
            ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'Draft', NOW(3), NOW(3)
          )`,
          [
            `${c.campaign_name} (Copy)`,
            c.festival_type,
            c.email_subject,
            c.email_heading,
            c.email_content,
            c.banner_image,
            c.discount_percentage,
            c.coupon_code,
            c.cta_text,
            c.cta_url,
            c.email_theme || "clean-white",
            c.banner_bg || "#FFFFFF",
            c.footer_address || null,
            c.offer_start_date || null,
            c.offer_end_date || null,
          ]
        );
        const [rows] = await conn.query<RowDataPacket[]>(
          `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
          [insertRes.insertId]
        );
        return rows[0];
      });

      if (!clonedCampaign) {
        return NextResponse.json({ success: false, error: "Original campaign not found" }, { status: 404 });
      }
      return NextResponse.json({
        success: true,
        campaign: clonedCampaign,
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
    const prevRows = await query<RowDataPacket[]>(
      `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
      [campaignId]
    );
    if (prevRows.length === 0) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }
    const existingCampaign = prevRows[0];
    const previousCouponCode = existingCampaign.coupon_code;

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
    const effectiveStart = offer_start_date !== undefined ? offer_start_date : existingCampaign.offer_start_date;
    const effectiveEnd = offer_end_date !== undefined ? offer_end_date : existingCampaign.offer_end_date;
    if (effectiveStart && effectiveEnd && effectiveEnd < effectiveStart) {
      return NextResponse.json(
        { success: false, error: "Offer end date must be on or after the offer start date." },
        { status: 400 }
      );
    }
    const scheduled_at = body.scheduled_at;
    const status = body.status;

    const saved = await withTransaction(async (conn) => {
      const [updateRes] = await conn.execute<ResultSetHeader>(
        `UPDATE festive_campaigns
         SET campaign_name = COALESCE(?, campaign_name),
             festival_type = COALESCE(?, festival_type),
             email_subject = COALESCE(?, email_subject),
             email_heading = COALESCE(?, email_heading),
             email_content = COALESCE(?, email_content),
             banner_image = ?,
             discount_percentage = ?,
             coupon_code = ?,
             cta_text = COALESCE(?, cta_text),
             cta_url = COALESCE(?, cta_url),
             email_theme = COALESCE(?, email_theme),
             banner_bg = COALESCE(?, banner_bg),
             footer_address = ?,
             offer_start_date = ?,
             offer_end_date = ?,
             scheduled_at = ?,
             status = COALESCE(?, status),
             updated_at = NOW(3)
         WHERE id = ?`,
        [
          campaign_name || null,
          festival_type || null,
          email_subject || null,
          email_heading || null,
          email_content || null,
          banner_image !== undefined
            ? banner_image
              ? String(banner_image).trim()
              : null
            : existingCampaign.banner_image,
          discount_percentage !== undefined
            ? discount_percentage
              ? parseInt(discount_percentage, 10)
              : null
            : existingCampaign.discount_percentage,
          coupon_code !== undefined ? coupon_code : existingCampaign.coupon_code,
          cta_text || null,
          cta_url || null,
          email_theme || null,
          banner_bg || null,
          footer_address !== undefined ? footer_address : existingCampaign.footer_address,
          offer_start_date !== undefined ? offer_start_date : existingCampaign.offer_start_date,
          offer_end_date !== undefined ? offer_end_date : existingCampaign.offer_end_date,
          scheduled_at !== undefined
            ? scheduled_at
              ? new Date(scheduled_at)
              : null
            : existingCampaign.scheduled_at,
          status || null,
          campaignId,
        ]
      );

      if (updateRes.affectedRows === 0) {
        return null;
      }

      const [rows] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
        [campaignId]
      );
      return rows[0] || null;
    });

    if (!saved) {
      return NextResponse.json({ success: false, error: "Campaign not found" }, { status: 404 });
    }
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

    const existing = await query<RowDataPacket[]>(
      `SELECT id, coupon_code FROM festive_campaigns WHERE id = ? LIMIT 1`,
      [campaignId]
    );
    if (existing.length > 0) {
      await removeCampaignCoupon(campaignId, existing[0].coupon_code);
    }

    await execute(`DELETE FROM festive_campaigns WHERE id = ?`, [campaignId]);

    return NextResponse.json({
      success: true,
      message: "Campaign deleted successfully",
    });
  } catch (err: any) {
    console.error("DELETE /api/admin/campaigns/[id] error:", err);
    return NextResponse.json({ success: false, error: "Failed to delete campaign" }, { status: 500 });
  }
}
