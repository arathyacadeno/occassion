import { NextRequest, NextResponse } from "next/server";
import { query } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { dispatchFestiveCampaign } from "@/lib/campaignEmail";

export const dynamic = "force-dynamic";

/**
 * Automated Cron endpoint to dispatch scheduled campaigns.
 * Evaluates campaigns where status = 'Scheduled' AND scheduled_at <= NOW().
 * Strictly prevents sending drafts (status must be 'Scheduled').
 * Prevents multiple dispatches because dispatchFestiveCampaign marks them as 'Processing' then 'Sent'.
 */
export async function GET(req: NextRequest) {
  try {
    const authHeader = req.headers.get("authorization");
    const cronSecret = process.env.CRON_SECRET;
    const urlSecret = req.nextUrl.searchParams.get("secret");

    if (cronSecret && authHeader !== `Bearer ${cronSecret}` && urlSecret !== cronSecret) {
      return NextResponse.json({ success: false, error: "Unauthorized: Invalid cron secret" }, { status: 401 });
    }

    // Query all scheduled campaigns whose trigger time has arrived
    const scheduled = await query<RowDataPacket[]>(
      `SELECT id, campaign_name, scheduled_at
       FROM festive_campaigns
       WHERE status = 'Scheduled'
         AND scheduled_at IS NOT NULL
         AND scheduled_at <= NOW(3)
       ORDER BY scheduled_at ASC`
    );

    if (scheduled.length === 0) {
      return NextResponse.json({
        success: true,
        message: "No scheduled campaigns are currently due for dispatch.",
        dispatched: 0,
      });
    }

    const results = [];
    for (const c of scheduled) {
      console.log(`[Festive Cron] Dispatching scheduled campaign #${c.id} ("${c.campaign_name}")...`);
      const res = await dispatchFestiveCampaign(c.id);
      results.push({
        id: c.id,
        name: c.campaign_name,
        result: res,
      });
    }

    return NextResponse.json({
      success: true,
      message: `Successfully processed ${scheduled.length} scheduled campaign(s).`,
      dispatched: scheduled.length,
      results,
    });
  } catch (err: any) {
    console.error("[Festive Cron] Error dispatching scheduled campaigns:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to execute campaign cron" },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  return GET(req);
}
