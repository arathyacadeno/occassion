import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { signUserToken, isSecureRequest } from "@/lib/auth/jwt";
import { sendCustomerRegistrationEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    let email = body.email;
    let name = body.name;
    let image = body.image || body.picture;
    let googleId = body.googleId || body.sub;

    // If client sent Google JWT credential directly (from Google Identity Services)
    if (body.credential && typeof body.credential === "string") {
      try {
        const parts = body.credential.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf-8"));
          email = payload.email || email;
          name = payload.name || name;
          image = payload.picture || image;
          googleId = payload.sub || googleId;
        }
      } catch (e) {
        console.warn("Could not decode credential JWT payload:", e);
      }
    }

    if (!email || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Valid Google email is required" },
        { status: 400 }
      );
    }

    const cleanEmail = email.trim().toLowerCase();
    const cleanName = (name || cleanEmail.split("@")[0]).trim();
    const cleanGoogleId = googleId ? String(googleId) : null;
    const cleanImage = image || null;

    // Check if user already exists in MariaDB
    const existing = await query<RowDataPacket[]>(
      `SELECT * FROM users WHERE LOWER(email) = ? LIMIT 1`,
      [cleanEmail]
    );

    let user: any;
    if (existing && existing.length > 0) {
      user = existing[0];
      // Existing user: Link Google ID / image if not set
      await execute(
        `UPDATE users
         SET google_id = COALESCE(google_id, ?),
             image = COALESCE(?, image),
             updated_at = NOW(3)
         WHERE id = ?`,
        [cleanGoogleId, cleanImage, user.id]
      );
      const updated = await query<RowDataPacket[]>(
        `SELECT * FROM users WHERE id = ? LIMIT 1`,
        [user.id]
      );
      user = updated[0];
    } else {
      // New user: Automatic account creation in MariaDB
      const userId = "usr-g-" + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      await execute(
        `INSERT INTO users (id, name, email, phone, google_id, image, role, created_at, updated_at)
         VALUES (?, ?, ?, '', ?, ?, 'customer', NOW(3), NOW(3))`,
        [userId, cleanName, cleanEmail, cleanGoogleId, cleanImage]
      );
      const created = await query<RowDataPacket[]>(
        `SELECT * FROM users WHERE id = ? LIMIT 1`,
        [userId]
      );
      user = created[0];

      // Send welcome email for newly registered Google customer
      sendCustomerRegistrationEmail({
        name: cleanName,
        email: cleanEmail,
      }).catch((emailErr) => {
        console.warn("[Email Service] Failed to send welcome email to new Google user:", emailErr?.message || emailErr);
      });
    }

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || "",
      role: user.role as "customer" | "admin",
      image: user.image || null,
    };

    const token = signUserToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json({
      success: true,
      message: "Successfully signed in with Google",
      user: userData,
      token,
    });

    response.cookies.set("occasions_token", token, {
      httpOnly: true,
      secure: isSecureRequest(request),
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Google Auth error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to authenticate with Google" },
      { status: 500 }
    );
  }
}
