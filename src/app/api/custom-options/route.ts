import { NextRequest, NextResponse } from "next/server";
import { getAllCustomOptions } from "@/lib/customOptionsServer";

export const dynamic = "force-dynamic";

const NO_CACHE_HEADERS = {
  "Cache-Control": "no-store, no-cache, must-revalidate, proxy-revalidate",
  Pragma: "no-cache",
  Expires: "0",
};

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const includeAll = searchParams.get("all") === "true";
    const options = await getAllCustomOptions(includeAll);

    return NextResponse.json(
      {
        success: true,
        options,
      },
      { headers: NO_CACHE_HEADERS }
    );
  } catch (error: any) {
    console.error("GET /api/custom-options error:", error);
    return NextResponse.json(
      {
        success: false,
        error: error?.message || "Failed to load custom options",
      },
      { status: 500, headers: NO_CACHE_HEADERS }
    );
  }
}
