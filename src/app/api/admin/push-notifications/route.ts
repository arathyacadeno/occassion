import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { sendNotification, setVapidDetails } from "web-push";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { ensurePushSchema, getPushEnvironment, resolveSameOriginUrl } from "@/lib/push/server";
import { sql } from "@/lib/db/neon";

export const dynamic = "force-dynamic";

const STANDARD_SEND_INTERVAL_MS = 24 * 60 * 60 * 1000;
const notificationCategories = new Set([
  "New arrivals",
  "Special offers",
  "Seasonal collections",
  "Festival offers",
  "Store updates",
  "Critical store update",
]);

function isAdmin(request: NextRequest) {
  const auth = getAuthenticatedUser(request);
  return auth?.role === "admin" ? auth : null;
}

function notificationOrigin(request: NextRequest): string {
  return new URL(process.env.NEXT_PUBLIC_APP_URL || request.nextUrl.origin).origin;
}

export async function GET(request: NextRequest) {
  try {
    if (!isAdmin(request)) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    await ensurePushSchema();
    const [subscriberCount, history, latestStandardSend, standardReservation] = await Promise.all([
      sql`
        SELECT COUNT(*)::int AS count
        FROM push_subscriptions
        WHERE active = TRUE
      `,
      sql`
        SELECT
          id, title, message, image_url, click_url, category, emergency,
          emergency_reason, sent_count, success_count, failure_count, status,
          created_by, created_at
        FROM push_notification_history
        ORDER BY created_at DESC
        LIMIT 50
      `,
      sql`
        SELECT created_at
        FROM push_notification_history
        WHERE emergency = FALSE AND success_count > 0
        ORDER BY created_at DESC
        LIMIT 1
      `,
      sql`
        SELECT reserved_until
        FROM push_broadcast_guard
        WHERE guard_key = 'standard'
      `,
    ]);

    const lastStandardSendAt = latestStandardSend[0]?.created_at || null;
    const historyCooldown = lastStandardSendAt
      ? new Date(new Date(lastStandardSendAt).getTime() + STANDARD_SEND_INTERVAL_MS).toISOString()
      : null;
    const guardCooldown = standardReservation[0]?.reserved_until
      ? new Date(standardReservation[0].reserved_until).toISOString()
      : null;
    const cooldowns = [historyCooldown, guardCooldown]
      .filter((value): value is string => Boolean(value))
      .filter((value) => new Date(value).getTime() > Date.now())
      .sort();
    const nextStandardSendAt = cooldowns.length
      ? cooldowns[cooldowns.length - 1]
      : null;

    return NextResponse.json(
      {
        success: true,
        configured: Boolean(getPushEnvironment()),
        activeSubscribers: Number(subscriberCount[0]?.count) || 0,
        history,
        lastStandardSendAt,
        nextStandardSendAt,
      },
      { headers: { "Cache-Control": "no-store" } }
    );
  } catch (error) {
    console.error("Admin push notification history fetch failed:", error);
    return NextResponse.json(
      { success: false, error: "Could not load push notification management." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const auth = isAdmin(request);
    if (!auth) {
      return NextResponse.json(
        { success: false, error: "Forbidden: Admin access required" },
        { status: 403 }
      );
    }

    const config = getPushEnvironment();
    if (!config) {
      return NextResponse.json(
        { success: false, error: "Push notifications are not configured on the server." },
        { status: 503 }
      );
    }

    const body = await request.json();
    const title = typeof body.title === "string" ? body.title.trim() : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const category = typeof body.category === "string" ? body.category.trim() : "";
    const emergencyReason =
      typeof body.emergencyReason === "string" ? body.emergencyReason.trim() : "";
    const isEmergency = body.isEmergency === true;
    const imageInput = typeof body.imageUrl === "string" ? body.imageUrl.trim() : "";
    const clickInput = typeof body.clickUrl === "string" ? body.clickUrl.trim() : "/";

    if (!title || title.length > 100 || !message || message.length > 400) {
      return NextResponse.json(
        { success: false, error: "Enter a title (up to 100 characters) and message (up to 400 characters)." },
        { status: 400 }
      );
    }
    if (!notificationCategories.has(category)) {
      return NextResponse.json(
        { success: false, error: "Choose a valid notification category." },
        { status: 400 }
      );
    }
    if (isEmergency && (category !== "Critical store update" || emergencyReason.length < 25)) {
      return NextResponse.json(
        { success: false, error: "Emergency sends require a critical store update and a reason of at least 25 characters." },
        { status: 400 }
      );
    }
    if (!isEmergency && category === "Critical store update") {
      return NextResponse.json(
        { success: false, error: "Critical store updates must be marked as emergency sends." },
        { status: 400 }
      );
    }
    if (imageInput.length > 1000 || clickInput.length > 500) {
      return NextResponse.json(
        { success: false, error: "The image or click URL is too long." },
        { status: 400 }
      );
    }

    const origin = notificationOrigin(request);
    const imageUrl = imageInput
      ? resolveSameOriginUrl(imageInput, origin, true)
      : null;
    const clickUrl = resolveSameOriginUrl(clickInput || "/", origin);
    if ((imageInput && !imageUrl) || !clickUrl) {
      return NextResponse.json(
        { success: false, error: "Use a secure image URL and a click URL on the Occasions website." },
        { status: 400 }
      );
    }

    await ensurePushSchema();
    if (!isEmergency) {
      const recentStandardSends = await sql`
        SELECT created_at
        FROM push_notification_history
        WHERE emergency = FALSE AND success_count > 0
        ORDER BY created_at DESC
        LIMIT 1
      `;
      const lastSentAt = recentStandardSends[0]?.created_at;
      if (lastSentAt) {
        const nextAllowedAt = new Date(
          new Date(lastSentAt).getTime() + STANDARD_SEND_INTERVAL_MS
        );
        if (Date.now() < nextAllowedAt.getTime()) {
          return NextResponse.json(
            {
              success: false,
              error: `A standard broadcast was already sent recently. You can send another after ${nextAllowedAt.toISOString()}.`,
              nextStandardSendAt: nextAllowedAt.toISOString(),
            },
            { status: 429 }
          );
        }
      }
    }

    const recipients = await sql`
      SELECT id, subscription
      FROM push_subscriptions
      WHERE active = TRUE
    `;
    if (recipients.length === 0) {
      return NextResponse.json(
        { success: false, error: "There are no active push subscribers yet." },
        { status: 409 }
      );
    }

    setVapidDetails(config.subject, config.publicKey, config.privateKey);
    const standardClaimId = randomUUID();
    if (!isEmergency) {
      const reservation = await sql`
        INSERT INTO push_broadcast_guard (guard_key, claim_id, reserved_until)
        VALUES ('standard', ${standardClaimId}, NOW() + INTERVAL '24 hours')
        ON CONFLICT (guard_key) DO UPDATE SET
          claim_id = EXCLUDED.claim_id,
          reserved_until = EXCLUDED.reserved_until
        WHERE push_broadcast_guard.reserved_until <= NOW()
        RETURNING claim_id
      `;
      if (reservation.length === 0) {
        const activeReservation = await sql`
          SELECT reserved_until
          FROM push_broadcast_guard
          WHERE guard_key = 'standard'
        `;
        const nextAllowedAt = activeReservation[0]?.reserved_until
          ? new Date(activeReservation[0].reserved_until).toISOString()
          : new Date(Date.now() + STANDARD_SEND_INTERVAL_MS).toISOString();
        return NextResponse.json(
          {
            success: false,
            error: `A standard broadcast was already sent recently. You can send another after ${nextAllowedAt}.`,
            nextStandardSendAt: nextAllowedAt,
          },
          { status: 429 }
        );
      }
    }

    const payload = JSON.stringify({
      id: randomUUID(),
      title,
      body: message,
      image: imageUrl,
      url: clickUrl,
    });

    let successCount = 0;
    let failureCount = 0;
    const invalidSubscriptionIds: string[] = [];
    const batchSize = 40;
    for (let index = 0; index < recipients.length; index += batchSize) {
      const batch = recipients.slice(index, index + batchSize);
      const results = await Promise.all(
        batch.map(async (recipient) => {
          let subscription = recipient.subscription;
          if (typeof subscription === "string") {
            try {
              subscription = JSON.parse(subscription);
            } catch {
              invalidSubscriptionIds.push(String(recipient.id));
              return false;
            }
          }
          try {
            await sendNotification(
              subscription,
              payload,
              { TTL: 60 * 60 * 24, urgency: "normal" }
            );
            return true;
          } catch (error) {
            const statusCode =
              error && typeof error === "object" && "statusCode" in error
                ? Number(error.statusCode)
                : 0;
            if (statusCode === 400 || statusCode === 404 || statusCode === 410) {
              invalidSubscriptionIds.push(String(recipient.id));
            } else {
              console.warn("Push delivery failed for a subscription:", statusCode || "unknown");
            }
            return false;
          }
        })
      );
      successCount += results.filter(Boolean).length;
      failureCount += results.length - results.filter(Boolean).length;
    }

    if (invalidSubscriptionIds.length > 0) {
      await sql`
        DELETE FROM push_subscriptions
        WHERE id = ANY(${invalidSubscriptionIds})
      `;
    }

    const status =
      successCount === recipients.length
        ? "sent"
        : successCount > 0
          ? "partial"
          : "failed";
    if (!isEmergency && successCount === 0) {
      await sql`
        UPDATE push_broadcast_guard
        SET reserved_until = NOW()
        WHERE guard_key = 'standard' AND claim_id = ${standardClaimId}
      `;
    }
    await sql`
      INSERT INTO push_notification_history (
        id, title, message, image_url, click_url, category, emergency,
        emergency_reason, sent_count, success_count, failure_count, status,
        created_by, created_at
      ) VALUES (
        ${randomUUID()},
        ${title},
        ${message},
        ${imageUrl},
        ${clickUrl},
        ${category},
        ${isEmergency},
        ${isEmergency ? emergencyReason : null},
        ${recipients.length},
        ${successCount},
        ${failureCount},
        ${status},
        ${auth.userId},
        NOW()
      )
    `;

    return NextResponse.json({
      success: successCount > 0,
      sentCount: successCount,
      failedCount: failureCount,
      totalRecipients: recipients.length,
      message:
        successCount > 0
          ? `Notification sent to ${successCount} of ${recipients.length} subscribers.`
          : "The notification could not be delivered to any active subscriber.",
    });
  } catch (error) {
    console.error("Admin push notification send failed:", error);
    return NextResponse.json(
      { success: false, error: "Could not send this push notification." },
      { status: 500 }
    );
  }
}
