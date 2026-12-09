import { NextResponse } from "next/server";
import { getLegalPageContent } from "@/lib/legalPageContent.server";
import type { LegalPageKey } from "@/lib/legalPageContent";

export const dynamic = "force-dynamic";

const LEGAL_PAGE_KEYS: LegalPageKey[] = ["privacy-policy", "terms-of-service"];

export async function GET(request: Request) {
  const page = new URL(request.url).searchParams.get("page");
  if (!page || !LEGAL_PAGE_KEYS.includes(page as LegalPageKey)) {
    return NextResponse.json(
      { success: false, error: "A valid legal page is required" },
      { status: 400 }
    );
  }

  try {
    const content = await getLegalPageContent(page as LegalPageKey);
    return NextResponse.json(
      { success: true, content },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/legal-content error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch legal page content" },
      { status: 500 }
    );
  }
}
