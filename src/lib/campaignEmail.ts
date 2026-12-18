import crypto from "crypto";
import { query, execute, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";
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

function parseOfferBoundary(dateStr?: string | null, boundary: "start" | "end" = "start"): string | null {
  if (!dateStr || !String(dateStr).trim()) return null;
  const raw = String(dateStr).trim();
  const dt = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T${boundary === "start" ? "00:00:00.000" : "23:59:59.999"}+05:30`)
    : new Date(raw);
  if (isNaN(dt.getTime())) return null;
  return dt.toISOString();
}

export async function syncCampaignCoupon(params: {
  campaignId?: number | null;
  couponCode?: string | null;
  discountPercentage?: number | string | null;
  offerStartDate?: string | null;
  offerEndDate?: string | null;
  previousCouponCode?: string | null;
}) {
  const cleanCode = (params.couponCode || "").trim().toUpperCase();
  const prevCode = (params.previousCouponCode || "").trim().toUpperCase();
  const pct = Number(params.discountPercentage) || 0;
  const campaignId = params.campaignId ? Number(params.campaignId) : null;

  try {
    if (prevCode && prevCode !== cleanCode) {
      await execute(`DELETE FROM coupons WHERE UPPER(code) = ?`, [prevCode]);
    }

    if (!cleanCode || pct <= 0) {
      if (campaignId) {
        await execute(`DELETE FROM coupons WHERE campaign_id = ?`, [campaignId]);
      }
      return;
    }

    if (campaignId) {
      await execute(
        `DELETE FROM coupons WHERE campaign_id = ? AND UPPER(code) != ?`,
        [campaignId, cleanCode]
      );
    }

    const startIso = parseOfferBoundary(params.offerStartDate, "start");
    const endIso = parseOfferBoundary(params.offerEndDate, "end");
    const startDateVal = startIso ? new Date(startIso) : null;
    const id = "cpn-" + cleanCode.toLowerCase();

    await execute(
      `INSERT INTO coupons (
        id, code, discount_type, discount_value, min_order_value, max_discount, start_date, expiry_date, campaign_id, usage_limit, active
      ) VALUES (
        ?, ?, 'percentage', ?, 0, NULL, ?, ?, ?, 10000, 1
      )
      ON DUPLICATE KEY UPDATE
        code = VALUES(code),
        discount_type = 'percentage',
        discount_value = VALUES(discount_value),
        min_order_value = 0,
        max_discount = NULL,
        start_date = VALUES(start_date),
        expiry_date = VALUES(expiry_date),
        campaign_id = VALUES(campaign_id),
        active = 1`,
      [id, cleanCode, pct, startDateVal, endIso, campaignId]
    );
  } catch (err) {
    console.error(`[Campaign Coupon Sync] Failed syncing coupon ${cleanCode}:`, err);
  }
}

export async function removeCampaignCoupon(campaignId: number, couponCode?: string | null) {
  try {
    await execute(`DELETE FROM coupons WHERE campaign_id = ?`, [campaignId]);
    const cleanCode = (couponCode || "").trim().toUpperCase();
    if (cleanCode) {
      const other = await query<RowDataPacket[]>(
        `SELECT id FROM festive_campaigns
         WHERE id != ? AND UPPER(COALESCE(coupon_code, '')) = ?
         LIMIT 1`,
        [campaignId, cleanCode]
      );
      if (other.length === 0) {
        await execute(`DELETE FROM coupons WHERE UPPER(code) = ?`, [cleanCode]);
      }
    }
  } catch (err) {
    console.error(`[Campaign Coupon Cleanup] Failed removing coupon for campaign #${campaignId}:`, err);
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

  // 1 & 2. Atomically lock campaign, verify status, fetch eligible subscribers, and mark Processing
  const prep = await withTransaction(async (conn) => {
    const [campaignRows] = await conn.query<RowDataPacket[]>(
      `SELECT * FROM festive_campaigns WHERE id = ? LIMIT 1 FOR UPDATE`,
      [campaignId]
    );
    if (!campaignRows || campaignRows.length === 0) {
      return {
        proceed: false as const,
        result: {
          success: false,
          totalRecipients: 0,
          sentCount: 0,
          failedCount: 0,
          error: "Campaign record not found",
        },
      };
    }

    const campaign = campaignRows[0];

    // Prevent multiple or duplicate dispatches of the same campaign
    if (campaign.status === "Processing") {
      return {
        proceed: false as const,
        result: {
          success: false,
          totalRecipients: 0,
          sentCount: 0,
          failedCount: 0,
          error: "This campaign is already currently being dispatched.",
        },
      };
    }

    if (campaign.status === "Sent") {
      return {
        proceed: false as const,
        result: {
          success: false,
          totalRecipients: 0,
          sentCount: 0,
          failedCount: 0,
          error:
            "This campaign has already been sent to all subscribers. To send again, please duplicate the campaign.",
        },
      };
    }

    // Fetch Active, Consented Subscribers who have not received this campaign yet
    const [subs] = await conn.query<RowDataPacket[]>(
      `SELECT s.id, s.email
       FROM newsletter_subscribers s
       WHERE s.is_active = 1
         AND s.unsubscribed_at IS NULL
         AND NOT EXISTS (
           SELECT 1 FROM campaign_email_logs l
           WHERE l.campaign_id = ?
             AND l.subscriber_id = s.id
             AND l.delivery_status = 'sent'
         )
       ORDER BY s.id ASC`,
      [campaignId]
    );

    const totalCount = subs.length;
    if (totalCount === 0) {
      await conn.execute(
        `UPDATE festive_campaigns
         SET status = 'Sent', total_recipients = 0, sent_count = 0, failed_count = 0, updated_at = NOW(3)
         WHERE id = ?`,
        [campaignId]
      );
      return {
        proceed: false as const,
        result: {
          success: true,
          totalRecipients: 0,
          sentCount: 0,
          failedCount: 0,
        },
      };
    }

    await conn.execute(
      `UPDATE festive_campaigns
       SET status = 'Processing', total_recipients = ?, updated_at = NOW(3)
       WHERE id = ?`,
      [totalCount, campaignId]
    );

    return {
      proceed: true as const,
      c: campaign,
      subscribers: subs,
      total: totalCount,
    };
  });

  if (!prep.proceed) {
    return prep.result;
  }

  const { c, subscribers, total } = prep;

  const senderUser = getSenderEmail();
  let sentCount = 0;
  let failedCount = 0;

  const branding = await getStoreBrandingSettings();
  await syncCampaignCoupon({
    campaignId: Number(c.id),
    couponCode: c.coupon_code,
    discountPercentage: c.discount_percentage,
    offerStartDate: c.offer_start_date,
    offerEndDate: c.offer_end_date,
  });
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
    offerStartDate: c.offer_start_date || null,
    offerEndDate: c.offer_end_date || null,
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
          await execute(
            `INSERT INTO campaign_email_logs (
              campaign_id, subscriber_id, email, delivery_status, sent_at, provider_message_id
            ) VALUES (
              ?, ?, ?, 'sent', NOW(3), ?
            )`,
            [campaignId, sub.id, sub.email, sendResult.messageId || null]
          );
        } else {
          failedCount++;
          console.error(`[Festive Campaign] Failed sending to ${sub.email}:`, sendResult.error);
          await execute(
            `INSERT INTO campaign_email_logs (
              campaign_id, subscriber_id, email, delivery_status, sent_at, error_message
            ) VALUES (
              ?, ?, ?, 'failed', NOW(3), ?
            )`,
            [campaignId, sub.id, sub.email, sendResult.error || "Send error"]
          );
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

  await execute(
    `UPDATE festive_campaigns
     SET status = ?,
         sent_count = ?,
         failed_count = ?,
         total_recipients = ?,
         updated_at = NOW(3)
     WHERE id = ?`,
    [finalStatus, sentCount, failedCount, total, campaignId]
  );

  return {
    success: true,
    totalRecipients: total,
    sentCount,
    failedCount,
  };
}
