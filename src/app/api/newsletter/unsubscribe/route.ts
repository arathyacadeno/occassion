import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { verifyUnsubscribeToken } from "@/lib/campaignEmail";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");
    const token = searchParams.get("token");

    if (!email || !token) {
      return NextResponse.json(
        { success: false, error: "Missing email or token parameters" },
        { status: 400 }
      );
    }

    const isValid = verifyUnsubscribeToken(email, token);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Invalid or expired unsubscribe link" },
        { status: 403 }
      );
    }

    const sub = await sql`
      SELECT email, is_active FROM newsletter_subscribers WHERE email = ${email.toLowerCase().trim()} LIMIT 1;
    `;

    return NextResponse.json({
      success: true,
      email,
      isActive: sub.length > 0 ? sub[0].is_active : false,
    });
  } catch (err: any) {
    console.error("GET /api/newsletter/unsubscribe error:", err);
    return NextResponse.json({ success: false, error: "Server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const email = (body.email || "").toLowerCase().trim();
    const token = body.token || "";

    if (!email || !token) {
      return NextResponse.json(
        { success: false, error: "Missing email or verification token" },
        { status: 400 }
      );
    }

    const isValid = verifyUnsubscribeToken(email, token);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: "Security verification failed. Invalid token." },
        { status: 403 }
      );
    }

    await sql`
      UPDATE newsletter_subscribers 
      SET is_active = FALSE, unsubscribed_at = NOW() 
      WHERE email = ${email};
    `;

    return NextResponse.json({
      success: true,
      message: "You have been successfully unsubscribed from Occasions promotional newsletters.",
    });
  } catch (err: any) {
    console.error("POST /api/newsletter/unsubscribe error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to process unsubscribe request" },
      { status: 500 }
    );
  }
}
