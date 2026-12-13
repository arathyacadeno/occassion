import { NextResponse } from "next/server";
import { getPushEnvironment } from "@/lib/push/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const config = getPushEnvironment();
  if (!config) {
    return NextResponse.json(
      { success: false, error: "Push notifications are not configured." },
      { status: 503, headers: { "Cache-Control": "no-store" } }
    );
  }

  return NextResponse.json(
    { success: true, publicKey: config.publicKey },
    { headers: { "Cache-Control": "no-store" } }
  );
}
