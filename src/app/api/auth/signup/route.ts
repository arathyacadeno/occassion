import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { hashPassword, signUserToken, isSecureRequest } from "@/lib/auth/jwt";
import { sendCustomerRegistrationEmail } from "@/lib/email";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, email, phone, password, confirmPassword } = body;

    // 1. Validation
    if (!name || !name.trim()) {
      return NextResponse.json({ success: false, error: "Full Name is required" }, { status: 400 });
    }

    const cleanEmail = (email || "").trim().toLowerCase();
    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    if (!cleanEmail || !emailRegex.test(cleanEmail)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address (e.g. name@gmail.com)" },
        { status: 400 }
      );
    }

    const domain = cleanEmail.split("@")[1] || "";
    const typoDomains = [
      "gail.com", "gamil.com", "gmial.com", "gmai.com", "gmaill.com", "gmil.com", "gmaul.com", "gmal.com",
      "yaho.com", "yaho.co", "hotmial.com", "outlok.com", "outloo.com"
    ];
    if (typoDomains.includes(domain)) {
      return NextResponse.json(
        { success: false, error: `Invalid email domain "@${domain}". Did you mean "@gmail.com"?` },
        { status: 400 }
      );
    }

    const validProviders = [
      "gmail.com", "yahoo.com", "yahoo.in", "yahoo.co.in", 
      "outlook.com", "hotmail.com", "live.com", "icloud.com", 
      "occasions.in"
    ];
    if (!validProviders.includes(domain)) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address ending with @gmail.com" },
        { status: 400 }
      );
    }

    if (!password || password.length < 6) {
      return NextResponse.json({ success: false, error: "Password must be at least 6 characters long" }, { status: 400 });
    }
    if (confirmPassword !== undefined && password !== confirmPassword) {
      return NextResponse.json({ success: false, error: "Passwords do not match" }, { status: 400 });
    }

    const cleanName = name.trim();
    const cleanPhone = (phone || "").trim();

    // 2. Check if user already exists in MariaDB
    const existing = await query<RowDataPacket[]>(
      `SELECT id FROM users WHERE LOWER(email) = ? LIMIT 1`,
      [cleanEmail]
    );
    if (existing && existing.length > 0) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }

    // 3. Create user in MariaDB
    const userId = "usr-" + Math.random().toString(36).substring(2, 10) + Date.now().toString(36);
    const passwordHash = await hashPassword(password);

    await execute(
      `INSERT INTO users (id, name, email, phone, password_hash, role, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, 'customer', NOW(3), NOW(3))`,
      [userId, cleanName, cleanEmail, cleanPhone, passwordHash]
    );

    // Dispatch welcome email asynchronously via Resend
    sendCustomerRegistrationEmail({
      name: cleanName,
      email: cleanEmail,
    }).catch((emailErr) => {
      console.warn("[Email Service] Failed to send welcome email to new customer:", emailErr?.message || emailErr);
    });

    const user = {
      id: userId,
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      role: "customer" as const,
    };

    const token = signUserToken({
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });

    const response = NextResponse.json(
      {
        success: true,
        message: "Account created successfully",
        user,
        token,
      },
      { status: 201 }
    );

    // Set cookie for automatic session persistence
    response.cookies.set("occasions_token", token, {
      httpOnly: true,
      secure: isSecureRequest(request),
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60, // 7 days
      path: "/",
    });

    return response;
  } catch (error: any) {
    if (error?.code === "ER_DUP_ENTRY" || error?.errno === 1062) {
      return NextResponse.json(
        { success: false, error: "An account with this email already exists. Please sign in." },
        { status: 409 }
      );
    }
    console.error("Signup error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to create account" },
      { status: 500 }
    );
  }
}
