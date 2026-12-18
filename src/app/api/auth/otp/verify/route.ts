import { NextResponse } from "next/server";
import { query, execute, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { signUserToken, isSecureRequest } from "@/lib/auth/jwt";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const phoneNumber = body.phoneNumber || body.phone;
    const { otp, name } = body;

    if (!phoneNumber || !otp) {
      return NextResponse.json(
        { success: false, error: "Mobile number and OTP are required." },
        { status: 400 }
      );
    }

    const cleanPhone = phoneNumber.replace(/\D/g, "").slice(-10);
    const cleanOtp = otp.toString().trim();

    if (cleanPhone.length !== 10) {
      return NextResponse.json(
        { success: false, error: "Invalid mobile number format." },
        { status: 400 }
      );
    }

    // Check OTP record in MariaDB
    const otpRecords = await query<RowDataPacket[]>(
      `SELECT * FROM phone_otps WHERE phone = ? LIMIT 1`,
      [cleanPhone]
    );
    const otpRecord = otpRecords[0];

    if (!otpRecord) {
      return NextResponse.json(
        { success: false, error: "No active OTP request found. Please request a new OTP." },
        { status: 400 }
      );
    }

    // Check expiration
    if (Date.now() > Number(otpRecord.expires_at)) {
      await execute(`DELETE FROM phone_otps WHERE phone = ?`, [cleanPhone]);
      return NextResponse.json(
        { success: false, error: "OTP has expired. Please click 'Resend OTP'." },
        { status: 400 }
      );
    }

    // Verify OTP code
    if (otpRecord.otp !== cleanOtp) {
      return NextResponse.json(
        { success: false, error: "Incorrect verification code. Please check and try again." },
        { status: 400 }
      );
    }

    const fullPhone = `+91${cleanPhone}`;
    const generatedEmail = `${cleanPhone}@phone.occasions.in`;

    // Consume OTP and create/update user atomically so OTP is not lost if user operation fails
    const user: any = await withTransaction(async (conn) => {
      await conn.execute(`DELETE FROM phone_otps WHERE phone = ?`, [cleanPhone]);

      const [existing] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM users
         WHERE phone = ? OR phone = ? OR phone = ? OR email = ?
         LIMIT 1`,
        [fullPhone, cleanPhone, `+91 ${cleanPhone}`, generatedEmail]
      );

      if (existing && existing.length > 0) {
        const currentUser = existing[0];
        await conn.execute(
          `UPDATE users
           SET phone = COALESCE(phone, ?),
               updated_at = NOW(3)
           WHERE id = ?`,
          [fullPhone, currentUser.id]
        );
        const [updated] = await conn.query<RowDataPacket[]>(
          `SELECT * FROM users WHERE id = ? LIMIT 1`,
          [currentUser.id]
        );
        return updated[0];
      }

      const userId = "usr-p-" + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
      const displayName =
        name && typeof name === "string" && name.trim()
          ? name.trim()
          : `Customer (${cleanPhone})`;

      await conn.execute(
        `INSERT INTO users (id, name, email, phone, role, created_at, updated_at)
         VALUES (?, ?, ?, ?, 'customer', NOW(3), NOW(3))`,
        [userId, displayName, generatedEmail, fullPhone]
      );
      const [created] = await conn.query<RowDataPacket[]>(
        `SELECT * FROM users WHERE id = ? LIMIT 1`,
        [userId]
      );
      return created[0];
    });

    const userData = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone || fullPhone,
      role: user.role as "customer" | "admin",
      image: user.image || null,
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

    // Set secure HTTP-only cookie
    response.cookies.set("occasions_token", token, {
      httpOnly: true,
      secure: isSecureRequest(request),
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });

    return response;
  } catch (error: any) {
    console.error("OTP verification error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to verify OTP. Please try again." },
      { status: 500 }
    );
  }
}
