import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db/neon";
import { sendNewsletterWelcomeEmail } from "@/lib/email";
import { generateUnsubscribeUrl } from "@/lib/campaignEmail";

export const dynamic = "force-dynamic";

// Email regex pattern for strict validation
const EMAIL_REGEX = /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?)+$/;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const rawEmail = body.email;
    const source = (body.source || "footer").trim().slice(0, 100);

    if (!rawEmail || typeof rawEmail !== "string") {
      return NextResponse.json(
        { success: false, error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const email = rawEmail.toLowerCase().trim();

    if (!EMAIL_REGEX.test(email) || email.length > 255) {
      return NextResponse.json(
        { success: false, error: "Please enter a valid email address." },
        { status: 400 }
      );
    }

    // Check if email already exists
    const existing = await sql`
      SELECT id, email, is_active, unsubscribed_at 
      FROM newsletter_subscribers 
      WHERE email = ${email}
      LIMIT 1;
    `;

    if (existing.length > 0) {
      const sub = existing[0];
      if (sub.is_active) {
        return NextResponse.json(
          {
            success: true,
            alreadySubscribed: true,
            emailSent: false,
            message: "Already registered! We will contact you through email whenever new updates arrive.",
          },
          { status: 200 }
        );
      }

      // Reactivate previously unsubscribed user without sending a duplicate welcome email
      await sql`
        UPDATE newsletter_subscribers 
        SET is_active = TRUE, 
            consent_at = NOW(), 
            unsubscribed_at = NULL, 
            source = ${source}
        WHERE id = ${sub.id};
      `;

      return NextResponse.json({
        success: true,
        alreadySubscribed: false,
        emailSent: false,
        message: "Thank you for choosing Occasions. If there are any new updates, we will contact you through email.",
      });
    }

    // Insert new subscriber atomically (ON CONFLICT prevents race-condition duplicate rows or emails)
    const inserted = await sql`
      INSERT INTO newsletter_subscribers (
        email, is_active, subscribed_at, consent_at, source
      ) VALUES (
        ${email}, TRUE, NOW(), NOW(), ${source}
      )
      ON CONFLICT (email) DO NOTHING
      RETURNING id;
    `;

    if (inserted.length === 0) {
      return NextResponse.json(
        {
          success: true,
          alreadySubscribed: true,
          emailSent: false,
          message: "Already registered! We will contact you through email whenever new updates arrive.",
        },
        { status: 200 }
      );
    }

    let emailSent = false;
    try {
      const unsubscribeUrl = generateUnsubscribeUrl(email);
      const mailRes = await sendNewsletterWelcomeEmail(email, unsubscribeUrl);
      emailSent = Boolean(mailRes.success);
      if (!mailRes.success) {
        console.error("Newsletter welcome email failed:", mailRes.error);
      }
    } catch (mailErr) {
      console.error("Newsletter welcome email exception:", mailErr);
    }

    return NextResponse.json({
      success: true,
      alreadySubscribed: false,
      emailSent,
      message: "Thank you for choosing Occasions. If there are any new updates, we will contact you through email.",
    });
  } catch (err: any) {
    console.error("POST /api/newsletter/subscribe error:", err);
    return NextResponse.json(
      { success: false, error: "Failed to process subscription. Please try again." },
      { status: 500 }
    );
  }
}
