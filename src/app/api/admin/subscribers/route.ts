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

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";
    const status = searchParams.get("status") || "all";
    const exportCsv = searchParams.get("export") === "csv";

    let subscribers = await sql`
      SELECT id, email, is_active, subscribed_at, consent_at, unsubscribed_at, source
      FROM newsletter_subscribers
      ORDER BY subscribed_at DESC;
    `;

    // Filter in-memory or by query
    if (search) {
      const q = search.toLowerCase();
      subscribers = subscribers.filter((s) => s.email.toLowerCase().includes(q));
    }
    if (status === "active") {
      subscribers = subscribers.filter((s) => s.is_active);
    } else if (status === "unsubscribed") {
      subscribers = subscribers.filter((s) => !s.is_active);
    }

    if (exportCsv) {
      const header = "ID,Email,Status,Subscribed At,Consent At,Unsubscribed At,Source\n";
      const rows = subscribers
        .map(
          (s) =>
            `${s.id},"${s.email}",${s.is_active ? "Active" : "Unsubscribed"},"${s.subscribed_at || ""}",` +
            `"${s.consent_at || ""}","${s.unsubscribed_at || ""}","${s.source || "footer"}"`
        )
        .join("\n");

      return new NextResponse(header + rows, {
        status: 200,
        headers: {
          "Content-Type": "text/csv; charset=utf-8",
          "Content-Disposition": `attachment; filename="occasions-subscribers-${new Date().toISOString().slice(0, 10)}.csv"`,
        },
      });
    }

    return NextResponse.json({
      success: true,
      subscribers,
      totalCount: subscribers.length,
    });
  } catch (err: any) {
    console.error("GET /api/admin/subscribers error:", err);
    return NextResponse.json({ success: false, error: "Failed to load subscribers" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const auth = getAuthenticatedUser(req);
    if (!auth || auth.role !== "admin") {
      return NextResponse.json({ success: false, error: "Forbidden: Admin access required" }, { status: 403 });
    }

    const body = await req.json();
    const action = body.action;

    // Toggle active status
    if (action === "toggle-status") {
      const id = parseInt(body.id, 10);
      const sub = await sql`SELECT is_active FROM newsletter_subscribers WHERE id = ${id}`;
      if (sub.length === 0) {
        return NextResponse.json({ success: false, error: "Subscriber not found" }, { status: 404 });
      }
      const newStatus = !sub[0].is_active;
      await sql`
        UPDATE newsletter_subscribers 
        SET is_active = ${newStatus}, 
            unsubscribed_at = ${newStatus ? null : sql`NOW()`}
        WHERE id = ${id};
      `;
      return NextResponse.json({
        success: true,
        message: `Subscriber marked as ${newStatus ? "Active" : "Unsubscribed"}`,
      });
    }

    // Manual add or CSV bulk add
    const email = (body.email || "").toLowerCase().trim();
    if (!email || !/^\S+@\S+\.\S+$/.test(email)) {
      return NextResponse.json({ success: false, error: "Invalid email format" }, { status: 400 });
    }

    await sql`
      INSERT INTO newsletter_subscribers (email, is_active, subscribed_at, consent_at, source)
      VALUES (${email}, TRUE, NOW(), NOW(), 'admin-import')
      ON CONFLICT (email) DO UPDATE 
      SET is_active = TRUE, unsubscribed_at = NULL, consent_at = NOW();
    `;

    return NextResponse.json({
      success: true,
      message: `Subscriber ${email} added successfully!`,
    });
  } catch (err: any) {
    console.error("POST /api/admin/subscribers error:", err);
    return NextResponse.json({ success: false, error: err.message || "Failed to update subscriber" }, { status: 500 });
  }
}
