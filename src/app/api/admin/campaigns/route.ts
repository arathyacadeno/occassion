import { NextRequest, NextResponse } from "next/server";
import { query, withTransaction } from "@/lib/db/mysql";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { syncCampaignCoupon } from "@/lib/campaignEmail";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    // 1. Fetch campaigns
    const campaigns = await query<RowDataPacket[]>(
      `SELECT * FROM festive_campaigns
       ORDER BY created_at DESC`
    );

    const mappedCampaigns = (campaigns as any[]).map((c) => ({
      ...c,
      id: String(c.id),
      name: c.campaign_name || c.name || "",
      campaign_name: c.campaign_name || c.name || "",
      subject: c.email_subject || c.subject || "",
      email_subject: c.email_subject || c.subject || "",
      heading: c.email_heading || c.heading || "",
      email_heading: c.email_heading || c.heading || "",
      message: c.email_content || c.message || "",
      email_content: c.email_content || c.message || "",
      discount_percent: c.discount_percentage != null ? Number(c.discount_percentage) : (c.discount_percent != null ? Number(c.discount_percent) : null),
      discount_percentage: c.discount_percentage != null ? Number(c.discount_percentage) : (c.discount_percent != null ? Number(c.discount_percent) : null),
      email_theme: c.email_theme || "clean-white",
      banner_bg: c.banner_bg || "#FFFFFF",
      footer_address: c.footer_address || null,
      offer_start_date: c.offer_start_date || null,
      offer_end_date: c.offer_end_date || null,
    }));

    // 2. Fetch stats
    const activeSubscribersCount = await query<RowDataPacket[]>(
      `SELECT COUNT(*) AS count
       FROM newsletter_subscribers
       WHERE is_active = 1 AND unsubscribed_at IS NULL`
    );

    const totalSubscribersCount = await query<RowDataPacket[]>(
      `SELECT COUNT(*) AS count
       FROM newsletter_subscribers`
    );

    const scheduledCount = await query<RowDataPacket[]>(
      `SELECT COUNT(*) AS count
       FROM festive_campaigns
       WHERE status = 'Scheduled'`
    );

    const sentCount = await query<RowDataPacket[]>(
      `SELECT COUNT(*) AS count
       FROM festive_campaigns
       WHERE status = 'Sent'`
    );

    return NextResponse.json({
      success: true,
      campaigns: mappedCampaigns,
      stats: {
        activeSubscribers: Number(activeSubscribersCount[0]?.count) || 0,
        totalSubscribers: Number(totalSubscribersCount[0]?.count) || 0,
        totalCampaigns: mappedCampaigns.length,
        scheduledCampaigns: Number(scheduledCount[0]?.count) || 0,
        sentCampaigns: Number(sentCount[0]?.count) || 0,
      },
    });
  } catch (err: any) {
    console.error("GET /api/admin/campaigns error:", err);
    return NextResponse.json({ success: false, error: "Failed to load campaigns" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();

    // Accept both camelCase and snake_case parameters
    const rawName = (body.campaign_name || body.name || "").trim();
    const rawFestival = (body.festival_type || "Festive Special").trim();
    const rawSubject = (body.email_subject || body.subject || "").trim();
    const rawHeading = (body.email_heading || body.heading || "").trim();
    const rawContent = (body.email_content || body.message || body.content || "").trim();
    const banner_image = (body.banner_image || "").trim() || null;
    const discount_percentage = body.discount_percentage !== undefined
      ? body.discount_percentage
      : body.discount_percent;
    const coupon_code = (body.coupon_code || "").trim() || null;
    const cta_text = (body.cta_text || "Shop Festive Collection").trim();
    const cta_url = (body.cta_url || "https://occasionswithflowers.com").trim();
    const email_theme = (body.email_theme || "clean-white").trim();
    const banner_bg = (body.banner_bg || "#FFFFFF").trim();
    const footer_address = (body.footer_address || "").trim() || null;
    const offer_start_date = (body.offer_start_date || "").trim() || null;
    const offer_end_date = (body.offer_end_date || "").trim() || null;
    const scheduled_at = body.scheduled_at;

    if (offer_start_date && offer_end_date && offer_end_date < offer_start_date) {
      return NextResponse.json(
        { success: false, error: "Offer end date must be on or after the offer start date." },
        { status: 400 }
      );
    }
    const status = body.status;

    // Save as Draft explicitly bypasses mandatory field requirements
    const isDraft = body.asDraft === true;

    // Auto-derive campaign_name if empty
    const resolvedName = rawName || `${rawFestival} - ${rawHeading || rawSubject || "Special Campaign"}`;

    if (!isDraft) {
      // Validate all required fields for active / scheduled campaigns:
      // Festival / Occasion, Email Subject Line, Email Hero Heading, and Promotional Message are required.
      // Campaign Name is auto-derived from Festival & Heading if omitted.
      // Banner Image, Discount, Coupon, CTA text, and CTA url are strictly optional.
      const missingFields: string[] = [];
      if (!rawFestival) missingFields.push("Festival / Occasion");
      if (!rawSubject) missingFields.push("Email Subject Line");
      if (!rawHeading) missingFields.push("Email Hero Heading");
      if (!rawContent) missingFields.push("Promotional Message");
      if (!resolvedName) missingFields.push("Campaign Name");

      if (missingFields.length > 0) {
        return NextResponse.json(
          {
            success: false,
            error: `Please fill in required field: ${missingFields.join(", ")}.`,
            missingFields,
          },
          { status: 400 }
        );
      }
    }

    const campaignStatus = isDraft
      ? "Draft"
      : (scheduled_at ? "Scheduled" : (status || "Draft"));

    const finalName = resolvedName || "Untitled Festive Campaign";
    const finalSubject = rawSubject || `${rawFestival} Festive Greetings`;
    const finalHeading = rawHeading || `${rawFestival} Celebration`;
    const finalContent = rawContent || "";

    const saved = await withTransaction(async (conn) => {
      const [insertRes] = await conn.execute<ResultSetHeader>(
        `INSERT INTO festive_campaigns (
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
          email_theme,
          banner_bg,
          footer_address,
          offer_start_date,
          offer_end_date,
          scheduled_at,
          status,
          created_at,
          updated_at
        ) VALUES (
          ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(3), NOW(3)
        )`,
        [
          finalName,
          rawFestival,
          finalSubject,
          finalHeading,
          finalContent,
          banner_image || null,
          discount_percentage ? parseInt(discount_percentage, 10) : null,
          coupon_code ? coupon_code.trim().toUpperCase() : null,
          cta_text || "Shop Festive Collection",
          cta_url || "https://occasionswithflowers.com",
          email_theme,
          banner_bg,
          footer_address,
          offer_start_date,
          offer_end_date,
          scheduled_at ? new Date(scheduled_at) : null,
          campaignStatus,
        ]
      );

      const [rows] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1`,
        [insertRes.insertId]
      );
      return rows[0];
    });
    await syncCampaignCoupon({
      campaignId: Number(saved.id),
      couponCode: saved.coupon_code,
      discountPercentage: saved.discount_percentage,
      offerStartDate: saved.offer_start_date,
      offerEndDate: saved.offer_end_date,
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
      message: isDraft ? "Campaign saved as draft successfully!" : "Festive campaign created successfully!",
    });
  } catch (err: any) {
    console.error("POST /api/admin/campaigns error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create campaign" },
      { status: 500 }
    );
  }
}
