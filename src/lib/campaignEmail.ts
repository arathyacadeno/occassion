import crypto from "crypto";
import { sql } from "@/lib/db/neon";
import { sendEmail, getSenderEmail } from "@/lib/email";
import { generateFestiveEmailHtml, FestiveEmailData } from "@/lib/festiveEmailTemplate";
import { getStoreBrandingSettings } from "@/lib/storeSettingsServer";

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

  const tokenBuf = Buffer.from(token);
  const expectedBuf = Buffer.from(expectedToken);
  if (tokenBuf.length !== expectedBuf.length) return false;

  return crypto.timingSafeEqual(tokenBuf, expectedBuf);
}

/**
 * Sends a single test email of a campaign to a designated preview recipient
 */
export async function sendTestCampaignEmail(
  campaign: FestiveEmailData,
  testRecipient: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const unsubscribeUrl = generateUnsubscribeUrl(testRecipient);

  const html = generateFestiveEmailHtml({
    ...campaign,
    subscriberEmail: testRecipient,
    unsubscribeUrl,
  });

  return sendEmail({
    to: testRecipient.trim(),
    subject: `[TEST PREVIEW] ${campaign.emailSubject}`,
    html,
  });
}

export async function syncCampaignCoupon(
  couponCode?: string | null,
  discountPercentage?: number | string | null
) {
  const cleanCode = (couponCode || "").trim().toUpperCase();
  const pct = Number(discountPercentage) || 0;
  if (!cleanCode || pct <= 0) return;

  const id = "cpn-" + cleanCode.toLowerCase();
  try {
    await sql`
      INSERT INTO coupons (
        id, code, discount_type, discount_value, min_order_value, max_discount, expiry_date, usage_limit, active
      ) VALUES (
        ${id}, ${cleanCode}, 'percentage', ${pct}, 0, NULL, NULL, 10000, 1
      )
      ON CONFLICT (id) DO UPDATE SET
        code = EXCLUDED.code,
        discount_type = 'percentage',
        discount_value = EXCLUDED.discount_value,
        min_order_value = 0,
        max_discount = NULL,
        active = 1;
    `;
  } catch (err) {
    console.error(`[Campaign Coupon Sync] Failed syncing coupon ${cleanCode}:`, err);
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

  const branding = await getStoreBrandingSettings();
  await syncCampaignCoupon(c.coupon_code, c.discount_percentage);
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
    emailTheme: c.email_theme || "clean-white",
    bannerBg: c.banner_bg || "#FFFFFF",
    storeName: branding.store_name ? `${branding.store_name} Florist & Event Decor` : undefined,
    storeAddress: c.footer_address || branding.store_address,
    storePhone: branding.store_phone,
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

        const sendResult = await sendEmail({
          to: sub.email,
          subject: c.email_subject,
          html,
          headers: {
            "List-Unsubscribe": `<${unsubscribeUrl}>`,
            "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
          },
        });

        if (sendResult.success) {
          sentCount++;
          await sql`
            INSERT INTO campaign_email_logs (
              campaign_id, subscriber_id, email, delivery_status, sent_at, provider_message_id
            ) VALUES (
              ${campaignId}, ${sub.id}, ${sub.email}, 'sent', NOW(), ${sendResult.messageId || null}
            );
          `;
        } else {
          failedCount++;
          console.error(`[Festive Campaign] Failed sending to ${sub.email}:`, sendResult.error);
          await sql`
            INSERT INTO campaign_email_logs (
              campaign_id, subscriber_id, email, delivery_status, sent_at, error_message
            ) VALUES (
              ${campaignId}, ${sub.id}, ${sub.email}, 'failed', NOW(), ${sendResult.error || 'Send error'}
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
