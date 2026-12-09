import { NextResponse } from "next/server";
import { getFaqItems } from "@/lib/faqContent.server";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const faqs = await getFaqItems();
    return NextResponse.json(
      { success: true, faqs },
      { headers: { "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0" } }
    );
  } catch (error) {
    console.error("GET /api/faq error:", error);
    return NextResponse.json(
      { success: false, error: "Failed to fetch FAQ content" },
      { status: 500 }
    );
  }
}
