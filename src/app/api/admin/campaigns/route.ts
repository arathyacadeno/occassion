import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { getAuthenticatedUser } from "@/lib/auth/jwt";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    // 1. Fetch campaigns
    const campaigns = await sql`
      SELECT * FROM festive_campaigns 
      ORDER BY created_at DESC;
    `;

    // 2. Fetch stats
    const activeSubscribersCount = await sql`
      SELECT COUNT(*)::int AS count 
      FROM newsletter_subscribers 
      WHERE is_active = TRUE AND unsubscribed_at IS NULL;
    `;

    const totalSubscribersCount = await sql`
      SELECT COUNT(*)::int AS count 
      FROM newsletter_subscribers;
    `;

    const scheduledCount = await sql`
      SELECT COUNT(*)::int AS count 
      FROM festive_campaigns 
      WHERE status = 'Scheduled';
    `;

    const sentCount = await sql`
      SELECT COUNT(*)::int AS count 
      FROM festive_campaigns 
      WHERE status = 'Sent';
    `;

    return NextResponse.json({
      success: true,
      campaigns,
      stats: {
        activeSubscribers: activeSubscribersCount[0]?.count || 0,
        totalSubscribers: totalSubscribersCount[0]?.count || 0,
        totalCampaigns: campaigns.length,
        scheduledCampaigns: scheduledCount[0]?.count || 0,
        sentCampaigns: sentCount[0]?.count || 0,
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

    if (!campaign_name || !festival_type || !email_subject || !email_heading || !email_content) {
      return NextResponse.json(
        { success: false, error: "Please fill in all required campaign fields." },
        { status: 400 }
      );
    }

    const campaignStatus = status || (scheduled_at ? "Scheduled" : "Draft");

    const inserted = await sql`
      INSERT INTO festive_campaigns (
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
        created_at,
        updated_at
      ) VALUES (
        ${campaign_name.trim()},
        ${festival_type.trim()},
        ${email_subject.trim()},
        ${email_heading.trim()},
        ${email_content.trim()},
        ${banner_image || null},
        ${discount_percentage ? parseInt(discount_percentage, 10) : null},
        ${coupon_code ? coupon_code.trim().toUpperCase() : null},
        ${cta_text ? cta_text.trim() : 'Shop Festive Collection'},
        ${cta_url ? cta_url.trim() : 'https://occasionswithflowers.com'},
        ${scheduled_at ? new Date(scheduled_at).toISOString() : null},
        ${campaignStatus},
        NOW(),
        NOW()
      )
      RETURNING *;
    `;

    return NextResponse.json({
      success: true,
      campaign: inserted[0],
      message: "Festive campaign created successfully!",
    });
  } catch (err: any) {
    console.error("POST /api/admin/campaigns error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to create campaign" },
      { status: 500 }
    );
  }
}
