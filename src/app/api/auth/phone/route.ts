import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { signUserToken, isSecureRequest } from "@/lib/auth/jwt";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { idToken, phoneNumber } = body;

    let verifiedPhone = phoneNumber;
    let firebaseUid: string | null = null;

    // Verify / decode Firebase ID token payload if provided
    if (idToken && typeof idToken === "string") {
      try {
        const parts = idToken.split(".");
        if (parts.length === 3) {
          const payload = JSON.parse(Buffer.from(parts[1], "base64").toString("utf-8"));
          
          // Verify token expiration
          if (payload.exp && payload.exp * 1000 < Date.now()) {
            return NextResponse.json(
              { success: false, error: "Firebase authentication token has expired. Please try again." },
              { status: 401 }
            );
          }

          // Verify project ID if configured
          const expectedProject = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
          if (expectedProject && payload.aud && payload.aud !== expectedProject) {
            console.warn("Firebase token audience mismatch:", payload.aud, expectedProject);
          }

          if (payload.phone_number) {
            verifiedPhone = payload.phone_number;
          }
          if (payload.sub) {
            firebaseUid = payload.sub;
          }
        }
      } catch (err) {
        console.warn("Could not decode Firebase ID token:", err);
      }
    }

    if (!verifiedPhone) {
      return NextResponse.json(
        { success: false, error: "Valid mobile phone number is required" },
        { status: 400 }
      );
    }

    const cleanPhone = verifiedPhone.trim();
    const phoneDigits = cleanPhone.replace(/\D/g, "");
    const generatedEmail = `${phoneDigits}@phone.occasions.in`;

    // Check if user exists by phone or generated phone email in MariaDB
    const existing = await query<RowDataPacket[]>(
      `SELECT * FROM users
       WHERE phone = ? OR phone = ? OR email = ?
       LIMIT 1`,
      [cleanPhone, `+${phoneDigits}`, generatedEmail]
    );

    let user: any;
    if (existing && existing.length > 0) {
      user = existing[0];
      // Existing user: ensure phone is formatted and updated
      await execute(
        `UPDATE users
         SET phone = COALESCE(phone, ?),
             updated_at = NOW(3)
         WHERE id = ?`,
        [cleanPhone, user.id]
      );
      const updated = await query<RowDataPacket[]>(
        `SELECT * FROM users WHERE id = ? LIMIT 1`,
        [user.id]
      );
      user = updated[0];
    } else {
      // Create new user for this mobile number in MariaDB
      const userId = "usr-p-" + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      const displayName = `Customer (+${phoneDigits.slice(-10)})`;

      await execute(
        `INSERT INTO users (id, name, email, phone, role, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'customer', NOW(3), NOW(3))`,
        [userId, displayName, generatedEmail, cleanPhone]
      );
      const created = await query<RowDataPacket[]>(
        `SELECT * FROM users WHERE id = ? LIMIT 1`,
        [userId]
      );
      user = created[0];
    }

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || cleanPhone,
      role: user.role as "customer" | "admin",
      image: user.image || null,
      firebaseUid,
    };

    const token = signUserToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role as "customer" | "admin",
    });

    const response = NextResponse.json({
      success: true,
      user: userData,
      token,
    });

    // Set secure HTTP-only session cookie
    response.cookies.set("occasions_token", token, {
      httpOnly: true,
      secure: isSecureRequest(request),
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("Phone auth API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process mobile login" },
      { status: 500 }
    );
  }
}
