import { NextResponse } from "next/server";
import { getStoreFaviconUrl } from "@/lib/storeSettingsServer";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export async function GET() {
  const faviconUrl = await getStoreFaviconUrl();
  if (!faviconUrl) {
    return new NextResponse(null, { status: 204 });
  }

  try {
    const imgRes = await fetch(faviconUrl, { cache: "no-store" });
    if (imgRes.ok) {
      const buffer = await imgRes.arrayBuffer();
      const contentType = imgRes.headers.get("content-type") || "image/png";
      return new NextResponse(buffer, {
        status: 200,
        headers: {
          "Content-Type": contentType,
          "Cache-Control": "no-store, no-cache, must-revalidate, max-age=0",
        },
      });
    }
  } catch {
    // Fall back to redirect if remote fetch is unavailable
  }

  return NextResponse.redirect(faviconUrl, { status: 307 });
}
