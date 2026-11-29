import crypto from "crypto";
import { sql } from "@/lib/db/neon";
import { getEmailTransporter, getSenderEmail } from "@/lib/email";
import { generateFestiveEmailHtml, FestiveEmailData } from "@/lib/festiveEmailTemplate";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "https://occasionswithflowers.com";
const TOKEN_SECRET = process.env.JWT_SECRET || "occasions-festive-newsletter-token-secret-2026";

/**
 * Generates a secure, tamper-proof unsubscribe URL with HMAC signature
 */
export function generateUnsubscribeUrl(email: string): string {
  const normalizedEmail = email.toLowerCase().trim();
  const token = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(normalizedEmail)
    .digest("hex")
    .slice(0, 32);

  return `${SITE_URL}/unsubscribe?email=${encodeURIComponent(normalizedEmail)}&token=${token}`;
}

/**
 * Validates the HMAC signature for an unsubscribe request
 */
export function verifyUnsubscribeToken(email: string, token: string): boolean {
  if (!email || !token) return false;
  const normalizedEmail = email.toLowerCase().trim();
  const expectedToken = crypto
    .createHmac("sha256", TOKEN_SECRET)
    .update(normalizedEmail)
    .digest("hex")
    .slice(0, 32);

  return crypto.timingSafeEqual(Buffer.from(token), Buffer.from(expectedToken));
}

/**
 * Sends a single test email of a campaign to a designated preview recipient
 */
export async function sendTestCampaignEmail(
  campaign: FestiveEmailData,
  testRecipient: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const transporter = getEmailTransporter();
  if (!transporter) {
    return {
      success: false,
      error: "Email service not configured. Please ensure EMAIL_USER and EMAIL_PASS are set in .env.local",
    };
  }

  const senderUser = getSenderEmail();
  const unsubscribeUrl = generateUnsubscribeUrl(testRecipient);

  const html = generateFestiveEmailHtml({
    ...campaign,
    subscriberEmail: testRecipient,
    unsubscribeUrl,
  });

  try {
    const info = await transporter.sendMail({
      from: senderUser.includes("<") ? senderUser : `"Occasions with Flowers" <${senderUser}>`,
      to: testRecipient.trim(),
      subject: `[TEST PREVIEW] ${campaign.emailSubject}`,
      html,
    });

    return { success: true, messageId: info.messageId };
  } catch (err: any) {
    console.error("[Festive Campaign] Test email failed:", err);
    return { success: false, error: err.message || "Failed to dispatch test email" };
  }
}

/**
 * Dispatches a campaign to all eligible active newsletter subscribers in rate-limited batches
 */
export async function dispatchFestiveCampaign(campaignId: number): Promise<{
  success: boolean;
  totalRecipients: number;
  sentCount: number;
  failedCount: number;
  error?: string;
}> {
  const transporter = getEmailTransporter();
  if (!transporter) {
    return {
      success: false,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      error: "Email transporter is not available. Please verify EMAIL_USER and EMAIL_PASS.",
    };
  }

  // 1. Fetch Campaign
  const campaignRows = await sql`SELECT * FROM festive_campaigns WHERE id = ${campaignId}`;
  if (!campaignRows || campaignRows.length === 0) {
    return {
      success: false,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      error: "Campaign record not found",
    };
  }

  const c = campaignRows[0];

  // Prevent multiple or duplicate dispatches of the same campaign
  if (c.status === "Processing") {
    return {
      success: false,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      error: "This campaign is already currently being dispatched.",
    };
  }

  if (c.status === "Sent") {
    return {
      success: false,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
      error: "This campaign has already been sent to all subscribers. To send again, please duplicate the campaign.",
    };
  }

  // 2. Fetch Active, Consented Subscribers who have not received this campaign yet
  const subscribers = await sql`
    SELECT s.id, s.email 
    FROM newsletter_subscribers s
    WHERE s.is_active = TRUE 
      AND s.unsubscribed_at IS NULL
      AND NOT EXISTS (
        SELECT 1 FROM campaign_email_logs l 
        WHERE l.campaign_id = ${campaignId} 
          AND l.subscriber_id = s.id 
          AND l.delivery_status = 'sent'
      )
    ORDER BY s.id ASC;
  `;

  const total = subscribers.length;
  if (total === 0) {
    await sql`
      UPDATE festive_campaigns 
      SET status = 'Sent', total_recipients = 0, sent_count = 0, failed_count = 0, updated_at = NOW()
      WHERE id = ${campaignId}
    `;
    return {
      success: true,
      totalRecipients: 0,
      sentCount: 0,
      failedCount: 0,
    };
  }

  // Set status to Processing
  await sql`
    UPDATE festive_campaigns 
    SET status = 'Processing', total_recipients = ${total}, updated_at = NOW()
    WHERE id = ${campaignId}
  `;

  const senderUser = getSenderEmail();
  let sentCount = 0;
  let failedCount = 0;

  const campaignData: FestiveEmailData = {
    campaignName: c.campaign_name,
    festivalType: c.festival_type,
    emailSubject: c.email_subject,
    emailHeading: c.email_heading,
    emailContent: c.email_content,
    bannerImage: c.banner_image,
    discountPercentage: c.discount_percentage,
    couponCode: c.coupon_code,
    ctaText: c.cta_text,
    ctaUrl: c.cta_url,
  };

  // Batch sending (10 emails per chunk with 600ms pause)
  const CHUNK_SIZE = 10;
  for (let i = 0; i < subscribers.length; i += CHUNK_SIZE) {
    const chunk = subscribers.slice(i, i + CHUNK_SIZE);

    await Promise.all(
      chunk.map(async (sub) => {
        const unsubscribeUrl = generateUnsubscribeUrl(sub.email);
        const html = generateFestiveEmailHtml({
          ...campaignData,
          subscriberEmail: sub.email,
          unsubscribeUrl,
        });

        try {
          const info = await transporter.sendMail({
            from: senderUser.includes("<") ? senderUser : `"Occasions with Flowers" <${senderUser}>`,
            to: sub.email,
            subject: c.email_subject,
            html,
            headers: {
              "List-Unsubscribe": `<${unsubscribeUrl}>`,
              "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
            },
          });

          sentCount++;
          await sql`
            INSERT INTO campaign_email_logs (
              campaign_id, subscriber_id, email, delivery_status, sent_at, provider_message_id
            ) VALUES (
              ${campaignId}, ${sub.id}, ${sub.email}, 'sent', NOW(), ${info.messageId || null}
            );
          `;
        } catch (sendErr: any) {
          failedCount++;
          console.error(`[Festive Campaign] Failed sending to ${sub.email}:`, sendErr);
          await sql`
            INSERT INTO campaign_email_logs (
              campaign_id, subscriber_id, email, delivery_status, sent_at, error_message
            ) VALUES (
              ${campaignId}, ${sub.id}, ${sub.email}, 'failed', NOW(), ${sendErr.message || 'Send error'}
            );
          `;
        }
      })
    );

    // Rate-limiting delay between chunks to avoid SMTP throttling
    if (i + CHUNK_SIZE < subscribers.length) {
      await new Promise((resolve) => setTimeout(resolve, 600));
    }
  }

  const finalStatus =
    sentCount === 0 && failedCount > 0
      ? "Failed"
      : failedCount > 0
      ? "Partially Failed"
      : "Sent";

  await sql`
    UPDATE festive_campaigns 
    SET status = ${finalStatus}, 
        sent_count = ${sentCount}, 
        failed_count = ${failedCount}, 
        total_recipients = ${total},
        updated_at = NOW()
    WHERE id = ${campaignId}
  `;

  return {
    success: true,
    totalRecipients: total,
    sentCount,
    failedCount,
  };
}
