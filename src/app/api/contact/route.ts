import { NextResponse } from "next/server";
import { execute } from "@/lib/db/mysql";
import { sendContactNotification } from "@/lib/email";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { name, email, phone, subject, message } = body;

    if (!name || !name.trim()) {
      return NextResponse.json(
        { success: false, error: "Please provide your full name" },
        { status: 400 }
      );
    }

    if (!email || !email.trim() || !email.includes("@")) {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address" },
        { status: 400 }
      );
    }

    if (!message || !message.trim()) {
      return NextResponse.json(
        { success: false, error: "Please enter your message" },
        { status: 400 }
      );
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim();
    const cleanPhone = phone ? phone.trim() : null;
    const cleanSubject = subject ? subject.trim() : "General Inquiry";
    const cleanMessage = message.trim();

    // 1. Persist inquiry into MariaDB database
    const inquiryId = "inq-" + Date.now() + "-" + Math.random().toString(36).substring(2, 7);
    const createdAt = new Date().toISOString();

    await execute(
      `INSERT INTO contact_inquiries (id, name, email, phone, subject, message, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [inquiryId, cleanName, cleanEmail, cleanPhone, cleanSubject, cleanMessage, createdAt]
    );

    // 2. Dispatch email notification to live Occasions store email (e.g. occassions.flowers@gmail.com)
    let emailSent = false;
    let emailError: string | undefined;
    try {
      const emailResult = await sendContactNotification({
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        subject: cleanSubject,
        message: cleanMessage,
      });
      emailSent = Boolean(emailResult?.success);
      if (!emailSent) {
        emailError = emailResult?.error || "Email delivery failed";
        console.error("[Contact API] Notification dispatch failed:", emailError);
      }
    } catch (emailErr: any) {
      emailError = emailErr?.message || "Email dispatch exception";
      console.error("Error dispatching contact email:", emailErr);
    }

    if (!emailSent) {
      return NextResponse.json(
        {
          success: false,
          error:
            "Your inquiry was saved, but we could not forward it to our email right now. Please WhatsApp or call us directly.",
          inquiryId,
          emailSent: false,
          emailError,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      success: true,
      inquiryId,
      emailSent: true,
      message:
        "Thank you for reaching out! Your message has been sent to Occasions, and our floral team in Calicut will respond shortly.",
    });
  } catch (error: any) {
    console.error("Contact API error:", error);
    return NextResponse.json(
      { success: false, error: error.message || "Failed to process message" },
      { status: 500 }
    );
  }
}
