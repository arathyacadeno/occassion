import { NextRequest, NextResponse } from "next/server";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { dispatchFestiveCampaign } from "@/lib/campaignEmail";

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

    const result = await dispatchFestiveCampaign(campaignId);

    if (!result.success) {
      return NextResponse.json(
        { success: false, error: result.error || "Failed to dispatch campaign" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Campaign dispatch completed: ${result.sentCount} sent, ${result.failedCount} failed out of ${result.totalRecipients} recipients.`,
      result,
    });
  } catch (err: any) {
    console.error("POST /api/admin/campaigns/[id]/send error:", err);
    return NextResponse.json(
      { success: false, error: err.message || "Failed to send campaign" },
      { status: 500 }
    );
  }
}
