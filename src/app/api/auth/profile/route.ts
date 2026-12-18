import { NextResponse } from "next/server";
import { query, execute } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
import { getAuthenticatedUser, comparePassword, hashPassword } from "@/lib/auth/jwt";

export async function GET(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const users = await query<RowDataPacket[]>(
      `SELECT id, name, email, phone, role, image, google_id, created_at
       FROM users
       WHERE id = ?
       LIMIT 1`,
      [auth.userId]
    );
    const user = users[0];

    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Get order count and saved addresses count from MariaDB
    const orderCountRes = await query<RowDataPacket[]>(
      `SELECT COUNT(*) as count FROM orders WHERE user_id = ?`,
      [user.id]
    );
    const ordersCount = Number(orderCountRes[0]?.count) || 0;

    const addressCountRes = await query<RowDataPacket[]>(
      `SELECT COUNT(*) as count FROM addresses WHERE user_id = ?`,
      [user.id]
    );
    const addressCount = Number(addressCountRes[0]?.count) || 0;

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        phone: user.phone || "",
        role: user.role,
        image: user.image || null,
        isGoogleUser: !!user.google_id,
        createdAt: user.created_at,
        stats: {
          ordersCount,
          addressCount,
        },
      },
    });
  } catch (error: any) {
    console.error("Profile fetch error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to fetch profile" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const auth = getAuthenticatedUser(request);
    if (!auth) {
      return NextResponse.json({ success: false, error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { name, phone, email, image, currentPassword, newPassword } = body;

    const users = await query<RowDataPacket[]>(
      `SELECT * FROM users WHERE id = ? LIMIT 1`,
      [auth.userId]
    );
    const user = users[0];
    if (!user) {
      return NextResponse.json({ success: false, error: "User not found" }, { status: 404 });
    }

    // Handle password change if requested
    let passwordHash = user.password_hash;
    let updatedEmail = user.email;
    if (email !== undefined) {
      if (typeof email !== "string") {
        return NextResponse.json({ success: false, error: "Enter a valid email address." }, { status: 400 });
      }
      updatedEmail = email.trim().toLowerCase();
      if (
        updatedEmail.length > 254 ||
        !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(updatedEmail)
      ) {
        return NextResponse.json({ success: false, error: "Enter a valid email address." }, { status: 400 });
      }
      if (updatedEmail !== String(user.email || "").toLowerCase()) {
        const conflictingUsers = await query<RowDataPacket[]>(
          `SELECT id
           FROM users
           WHERE LOWER(email) = ?
             AND id != ?
           LIMIT 1`,
          [updatedEmail, user.id]
        );
        if (conflictingUsers.length > 0) {
          return NextResponse.json(
            { success: false, error: "That email address is already associated with another account." },
            { status: 409 }
          );
        }
      }
    }

    if (newPassword) {
      if (!user.password_hash) {
        return NextResponse.json(
          { success: false, error: "Accounts registered via Google do not have a password." },
          { status: 400 }
        );
      }
      if (!currentPassword) {
        return NextResponse.json(
          { success: false, error: "Current password is required to change your password." },
          { status: 400 }
        );
      }
      const isMatch = await comparePassword(currentPassword, user.password_hash);
      if (!isMatch) {
        return NextResponse.json({ success: false, error: "Incorrect current password" }, { status: 400 });
      }
      if (newPassword.length < 6) {
        return NextResponse.json({ success: false, error: "New password must be at least 6 characters" }, { status: 400 });
      }
      passwordHash = await hashPassword(newPassword);
    }

    const updatedName = typeof name === "string" && name.trim() ? name.trim() : user.name;
    const updatedPhone = phone !== undefined && typeof phone === "string" ? phone.trim() : user.phone;
    const updatedImage = image !== undefined ? image : user.image;

    await execute(
      `UPDATE users
       SET name = ?,
           phone = ?,
           email = ?,
           image = ?,
           password_hash = ?,
           updated_at = NOW(3)
       WHERE id = ?`,
      [updatedName, updatedPhone, updatedEmail, updatedImage, passwordHash, user.id]
    );

    return NextResponse.json({
      success: true,
      message: "Profile updated successfully",
      user: {
        id: user.id,
        name: updatedName,
        email: updatedEmail,
        phone: updatedPhone,
        image: updatedImage,
        role: user.role,
      },
    });
  } catch (error: any) {
    if (error?.code === "ER_DUP_ENTRY" || error?.errno === 1062) {
      return NextResponse.json(
        { success: false, error: "That email address is already associated with another account." },
        { status: 409 }
      );
    }
    console.error("Profile update error:", error);
    return NextResponse.json({ success: false, error: error.message || "Failed to update profile" }, { status: 500 });
  }
}
