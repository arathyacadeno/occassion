import { NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { getAuthenticatedUser } from "@/lib/auth/jwt";
import { ensurePushSchema, isAllowedPushEndpoint, PushSubscriptionPayload } from "@/lib/push/server";
import { sql } from "@/lib/db/neon";

export const dynamic = "force-dynamic";

function isValidSubscription(value: unknown): value is PushSubscriptionPayload {
  if (!value || typeof value !== "object") return false;
  const subscription = value as Partial<PushSubscriptionPayload>;
  return (
    typeof subscription.endpoint === "string" &&
    isAllowedPushEndpoint(subscription.endpoint) &&
    !!subscription.keys &&
    typeof subscription.keys.p256dh === "string" &&
    typeof subscription.keys.auth === "string" &&
    subscription.keys.p256dh.length > 0 &&
    subscription.keys.auth.length > 0
  );
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const subscription: unknown = body?.subscription;
    if (!isValidSubscription(subscription)) {
      return NextResponse.json(
        { success: false, error: "A valid browser push subscription is required." },
        { status: 400 }
      );
    }

    await ensurePushSchema();
    const user = getAuthenticatedUser(request);
    await sql`
      INSERT INTO push_subscriptions (
        id, user_id, endpoint, subscription, active, created_at, updated_at, last_seen_at
      ) VALUES (
        ${randomUUID()},
        ${user?.userId || null},
        ${subscription.endpoint},
        CAST(${JSON.stringify(subscription)} AS JSONB),
        TRUE,
        NOW(),
        NOW(),
        NOW()
      )
      ON CONFLICT (endpoint) DO UPDATE SET
        user_id = COALESCE(EXCLUDED.user_id, push_subscriptions.user_id),
        subscription = EXCLUDED.subscription,
        active = TRUE,
        updated_at = NOW(),
        last_seen_at = NOW()
    `;

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Push subscription save failed:", error);
    return NextResponse.json(
      { success: false, error: "Could not save this browser subscription." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  try {
    const body = await request.json();
    const endpoint = typeof body?.endpoint === "string" ? body.endpoint : "";
    if (!endpoint || !isAllowedPushEndpoint(endpoint)) {
      return NextResponse.json(
        { success: false, error: "A valid subscription endpoint is required." },
        { status: 400 }
      );
    }

    await ensurePushSchema();
    await sql`DELETE FROM push_subscriptions WHERE endpoint = ${endpoint}`;
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Push subscription removal failed:", error);
    return NextResponse.json(
      { success: false, error: "Could not remove this browser subscription." },
      { status: 500 }
    );
  }
}
