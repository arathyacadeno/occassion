import { Resend } from "resend";
import nodemailer from "nodemailer";
import {
  customerWelcomeHtml,
  customerOrderConfirmationHtml,
  customerOrderStatusUpdateHtml,
  customerPaymentConfirmationHtml,
  adminNewOrderAlertHtml,
  adminPaymentNotificationHtml,
  contactNotificationHtml,
  newsletterWelcomeHtml,
  getOrderStatusEmailMeta,
  normalizeOrderStatus,
  OrderEmailData,
  OrderEmailItem,
} from "./emailTemplates";
import { getStoreBrandingSettings, getStoreFaviconUrl } from "./storeSettingsServer";

export type { OrderEmailData, OrderEmailItem };

// Centralized configuration
const DEFAULT_SENDER = "Occasions <noreply@occasionswithflowers.com>";
export const STORE_SUPPORT_EMAIL = (
  process.env.OWNER_EMAIL ||
  process.env.EMAIL_USER ||
  "occassions.flowers@gmail.com"
).trim();
export const STORE_OWNER_EMAIL = (
  process.env.OWNER_EMAIL ||
  process.env.ADMIN_EMAIL ||
  process.env.EMAIL_USER ||
  "occassions.flowers@gmail.com"
).trim();
const EMAIL_ADDRESS_REGEX = /^[^\s@<>()\[\]]+@[^\s@<>()\[\]]+\.[^\s@<>()\[\]]+$/;

function sanitizeSingleLine(value: string): string {
  return value.replace(/[\r\n]+/g, " ").trim();
}

function isValidEmailAddress(email: string): boolean {
  const clean = email.trim();
  if (!clean || /[\r\n]/.test(clean)) return false;
  // Support display format "Name <user@domain.com>" as well as bare "user@domain.com"
  const angleMatch = clean.match(/<([^<>]+)>$/);
  const target = angleMatch ? angleMatch[1].trim() : clean;
  return EMAIL_ADDRESS_REGEX.test(target);
}

/**
 * Returns true only for real deliverable customer email addresses
 * (excludes dummy/synthetic fallbacks like customer@occasions.com or @phone.occasions.in)
 */
export function isRealDeliverableCustomerEmail(email?: string | null): boolean {
  if (!email) return false;
  const clean = email.trim().toLowerCase();
  if (!isValidEmailAddress(clean)) return false;
  if (clean === "customer@occasions.com" || clean.endsWith("@phone.occasions.in")) {
    return false;
  }
  return true;
}

let resendInstance: Resend | null = null;

/**
 * Returns a configured Resend SDK client instance if RESEND_API_KEY is present
 */
export function getResendClient(): Resend | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) return null;
  if (!resendInstance) {
    resendInstance = new Resend(apiKey);
  }
  return resendInstance;
}

/**
 * Returns the configured sender email address
 * Follows RESEND_FROM_EMAIL environment variable, defaulting to verified domain sender.
 */
export function getSenderEmail(): string {
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    process.env.EMAIL_FROM?.trim() ||
    DEFAULT_SENDER;
  return from;
}

/**
 * Backward-compatible Nodemailer Transporter for SMTP fallback
 * (Custom SMTP via EMAIL_HOST or Gmail SMTP via EMAIL_USER / EMAIL_PASS)
 */
export function getEmailTransporter() {
  if (process.env.EMAIL_HOST) {
    const port = Number(process.env.EMAIL_PORT) || 587;
    return nodemailer.createTransport({
      host: process.env.EMAIL_HOST.trim(),
      port,
      secure: port === 465,
      auth: {
        user: (process.env.EMAIL_USER || "").trim(),
        pass: (process.env.EMAIL_PASS || "").replace(/\s+/g, ""),
      },
    });
  }

  const user = process.env.EMAIL_USER || process.env.GMAIL_USER;
  const pass = (process.env.EMAIL_PASS || process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");

  if (!user || !pass) {
    return null;
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: {
      user: user.trim(),
      pass: pass.trim(),
    },
  });
}

/**
 * Options for sending emails
 */
export interface SendEmailOptions {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
  from?: string;
  replyTo?: string | string[];
  headers?: Record<string, string>;
}

/**
 * Centralized, reusable email sending service.
 * Primary: Resend SDK (https://resend.com)
 * Fallback: Nodemailer SMTP
 */
export async function sendEmail({
  to,
  subject,
  html,
  text,
  from,
  replyTo,
  headers,
}: SendEmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const sender = sanitizeSingleLine(from || getSenderEmail());
  const safeSubject = sanitizeSingleLine(subject);
  const rawReplyTo = replyTo || STORE_SUPPORT_EMAIL;
  const replyList = (Array.isArray(rawReplyTo) ? rawReplyTo : [rawReplyTo])
    .map((r) => (r || "").trim())
    .filter((r) => isValidEmailAddress(r));
  const safeReplyTo = replyList.length > 0 ? replyList : [STORE_SUPPORT_EMAIL];

  const recipients = Array.isArray(to) ? to : [to];

  // Sanitize & validate recipients
  const cleanRecipients = recipients
    .map((r) => (r || "").trim())
    .filter((r) => isValidEmailAddress(r));

  if (cleanRecipients.length === 0) {
    console.warn("[Email Service] No valid recipients provided for email:", safeSubject);
    return { success: false, error: "No valid recipient email address" };
  }

  let lastError: string | undefined;

  // 1. Primary: Resend Official SDK
  const resend = getResendClient();
  if (resend) {
    try {
      const response = await resend.emails.send({
        from: sender,
        to: cleanRecipients,
        replyTo: safeReplyTo,
        subject: safeSubject,
        html,
        text: text || htmlToPlainText(html),
        ...(headers ? { headers } : {}),
      });

      if (response.error) {
        lastError = response.error.message || "Resend API error";
        console.error(
          `[Resend Email] API Error sending "${safeSubject}" to ${cleanRecipients.join(", ")}:`,
          lastError
        );
        // Fall through to SMTP fallback below if available
      } else if (response.data?.id) {
        console.log(
          `[Resend Email] Dispatched "${safeSubject}" to ${cleanRecipients.join(", ")} (ID: ${response.data.id})`
        );
        return { success: true, messageId: response.data.id };
      }
    } catch (resendErr: any) {
      lastError = resendErr?.message || "Resend network error";
      console.error(
        `[Resend Email] Network/SDK exception sending "${safeSubject}":`,
        lastError
      );
      // Fall through to SMTP fallback below
    }
  }

  // 2. Fallback: SMTP Transporter (Nodemailer)
  const transporter = getEmailTransporter();
  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: sender,
        to: cleanRecipients.join(", "),
        replyTo: safeReplyTo.join(", "),
        subject: safeSubject,
        html,
        text: text || htmlToPlainText(html),
        ...(headers ? { headers } : {}),
      });
      console.log(
        `[SMTP Email Fallback] Dispatched "${safeSubject}" to ${cleanRecipients.join(", ")} (ID: ${info.messageId})`
      );
      return { success: true, messageId: info.messageId };
    } catch (smtpErr: any) {
      lastError = smtpErr?.message || "Failed to dispatch email via SMTP";
      console.error(`[SMTP Email Fallback] Error sending "${safeSubject}":`, lastError);
      return { success: false, error: lastError };
    }
  }

  if (lastError) {
    return { success: false, error: lastError };
  }

  // If no credentials configured
  console.warn(
    `[Email Service] Neither RESEND_API_KEY nor SMTP credentials configured. Email to ${cleanRecipients.join(", ")} was skipped safely.`
  );
  return { success: false, error: "Email credentials not configured" };
}

/**
 * Strips HTML tags to generate a basic plaintext email preview
 */
function htmlToPlainText(html: string): string {
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<br\s*[\/]?>/gi, "\n")
    .replace(/<\/p>/gi, "\n\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#039;/g, "'")
    .trim();
}

// =========================================================================
// Workflows: Customer Emails
// =========================================================================

/**
 * Customer Registration Confirmation / Welcome Email
 */
export async function sendCustomerRegistrationEmail({
  name,
  email,
}: {
  name: string;
  email: string;
}) {
  if (!isValidEmailAddress(email || "")) return { success: false, error: "Invalid email" };

  const html = customerWelcomeHtml({ name, email });
  return sendEmail({
    to: email,
    subject: `Welcome to Occasions, ${sanitizeSingleLine(name)}! 🌸`,
    html,
  });
}

/**
 * Customer Order Confirmation Email
 */
export async function sendCustomerOrderConfirmationEmail(orderData: OrderEmailData) {
  if (!isValidEmailAddress(orderData.customerEmail || "")) {
    return { success: false, error: "No valid customer email provided" };
  }

  const cleanId = orderData.orderId.replace(/^#+/, "");
  const html = customerOrderConfirmationHtml(orderData);
  return sendEmail({
    to: orderData.customerEmail,
    subject: `Order Confirmed: #${cleanId} - Occasions Florist`,
    html,
  });
}

/**
 * Customer Successful Payment Confirmation Email
 */
export async function sendCustomerPaymentConfirmationEmail(data: {
  orderId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentId: string;
  paymentMethod?: string;
  items?: any[];
}) {
  if (!isValidEmailAddress(data.customerEmail || "")) {
    return { success: false, error: "No valid customer email provided" };
  }

  const cleanId = data.orderId.replace(/^#+/, "");
  const html = customerPaymentConfirmationHtml(data);
  return sendEmail({
    to: data.customerEmail,
    subject: `Payment Successful for Order #${cleanId} - Occasions`,
    html,
  });
}

// =========================================================================
// Workflows: Admin Emails
// =========================================================================

/**
 * Admin New Order Notification
 */
export async function sendAdminNewOrderNotification(orderData: OrderEmailData) {
  const adminEmail = STORE_OWNER_EMAIL;
  const cleanId = orderData.orderId.replace(/^#+/, "");
  const html = adminNewOrderAlertHtml(orderData);

  return sendEmail({
    to: adminEmail,
    subject: `🌸 [New Order #${cleanId}] ${orderData.customerName} - ₹${orderData.finalAmount}`,
    html,
  });
}

/**
 * Admin Successful Payment Notification
 */
export async function sendAdminPaymentNotification(data: {
  orderId: string;
  customerName: string;
  amount: number;
  paymentId: string;
  paymentMethod?: string;
}) {
  const adminEmail = STORE_OWNER_EMAIL;
  const cleanId = data.orderId.replace(/^#+/, "");
  const html = adminPaymentNotificationHtml(data);

  return sendEmail({
    to: adminEmail,
    subject: `💳 [Payment Verified] Order #${cleanId} - ₹${data.amount}`,
    html,
  });
}

/**
 * Contact Form Inquiry Notification (Preserves original signature for backward compatibility)
 */
export async function sendContactNotification({
  name,
  email,
  phone,
  subject,
  message,
}: {
  name: string;
  email: string;
  phone?: string | null;
  subject?: string;
  message: string;
}) {
  let dbStoreEmail = "";
  try {
    const branding = await getStoreBrandingSettings();
    if (branding?.store_email && isValidEmailAddress(branding.store_email)) {
      dbStoreEmail = branding.store_email.trim();
    }
  } catch {
    dbStoreEmail = "";
  }

  const recipient = dbStoreEmail || STORE_OWNER_EMAIL;
  const inquirySubject = subject ? sanitizeSingleLine(subject) : "General Website Inquiry";
  const html = contactNotificationHtml({
    name,
    email,
    phone,
    subject: inquirySubject,
    message,
  });

  const result = await sendEmail({
    to: recipient,
    subject: `[Contact Inquiry] ${sanitizeSingleLine(name)} - ${inquirySubject}`,
    html,
    replyTo: email,
  });

  return { ...result, recipient };
}

// Track recently dispatched order notifications in-memory to prevent rapid duplicate bursts
const recentOrderEmailDispatches = new Map<string, number>();
const ORDER_EMAIL_DEDUP_WINDOW_MS = 10 * 60 * 1000;

function parseOrderItemCustomizationData(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed)
        ? (parsed as Record<string, unknown>)
        : {};
    } catch {
      return {};
    }
  }
  return value && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {};
}

function getStringField(value: unknown): string {
  return typeof value === "string" || typeof value === "number" ? String(value) : "";
}

/**
 * Queries actual committed order, order_items, and registered customer record from PostgreSQL
 * and builds OrderEmailData with zero hardcoded order/customer data.
 */
export async function getOrderEmailDataFromDb(
  orderId: string,
  paymentId?: string | null
): Promise<OrderEmailData | null> {
  const cleanOrderId = String(orderId || "").trim().replace(/^#+/, "");
  if (!cleanOrderId) return null;

  const { sql } = await import("./db/neon");

  const orderRows = await sql`
    SELECT * FROM orders
    WHERE id = ${cleanOrderId} OR id = ${"#" + cleanOrderId}
    LIMIT 1
  `;

  if (!orderRows || orderRows.length === 0) {
    return null;
  }

  const order: any = orderRows[0];
  const orderItems = await sql`
    SELECT * FROM order_items
    WHERE order_id = ${order.id}
    ORDER BY id ASC
  `;

  let registeredUser: any = null;
  if (order.user_id) {
    try {
      const userRows = await sql`
        SELECT name, email, phone FROM users
        WHERE id = ${order.user_id}
        LIMIT 1
      `;
      registeredUser = userRows?.[0] || null;
    } catch (userErr: any) {
      console.warn(
        `[Order Email] Could not fetch registered user ${order.user_id}:`,
        userErr?.message || userErr
      );
    }
  }

  let deliveryAddr: any = {};
  try {
    deliveryAddr =
      typeof order.delivery_address === "string"
        ? JSON.parse(order.delivery_address || "{}")
        : order.delivery_address || {};
  } catch {
    deliveryAddr = {};
  }

  let paymentMethodRaw: any = {};
  try {
    paymentMethodRaw =
      typeof order.payment_method === "string"
        ? JSON.parse(order.payment_method || "{}")
        : order.payment_method || {};
  } catch {
    paymentMethodRaw = {};
  }

  const pmType = String(paymentMethodRaw?.type || "").toUpperCase();
  const paymentMethodLabel =
    pmType === "COD"
      ? "Cash on Delivery (COD)"
      : paymentMethodRaw?.label
      ? String(paymentMethodRaw.label)
      : pmType
      ? `${pmType} Online`
      : "Online Payment";

  const paymentStatusNorm = String(order.payment_status || "pending").toLowerCase();
  const normalizedStatus: "paid" | "pending" | "failed" =
    paymentStatusNorm === "paid" || paymentStatusNorm === "success"
      ? "paid"
      : paymentStatusNorm === "failed"
      ? "failed"
      : "pending";

  const customerEmail = isRealDeliverableCustomerEmail(registeredUser?.email)
    ? String(registeredUser.email).trim()
    : isRealDeliverableCustomerEmail(order.customer_email)
    ? String(order.customer_email).trim()
    : "";

  const customerName =
    String(order.customer_name || registeredUser?.name || "Customer").trim() || "Customer";

  const customerPhone = String(
    order.customer_phone ||
      registeredUser?.phone ||
      deliveryAddr?.receiverMobile ||
      deliveryAddr?.senderMobile ||
      ""
  ).trim();
  const senderAddress = [
    deliveryAddr?.senderHouseBuilding,
    deliveryAddr?.senderStreet,
    deliveryAddr?.senderLandmark,
    deliveryAddr?.senderCity,
    deliveryAddr?.senderState,
    deliveryAddr?.senderPinCode ? `PIN: ${deliveryAddr.senderPinCode}` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const items = (orderItems || []).map((it: any) => {
    const customizationData = parseOrderItemCustomizationData(it.customization_data);
    const customMeta = parseOrderItemCustomizationData(customizationData.customMeta);
    const cakeCustomization =
      "cakeMessage" in customizationData ||
      "cakeColor" in customizationData ||
      "additionalInstructions" in customizationData;
    const otherOptions = [
      customMeta.weightLabel ? `Weight: ${getStringField(customMeta.weightLabel)}` : "",
      customMeta.selectedHeight ? `Height: ${getStringField(customMeta.selectedHeight)}` : "",
      customMeta.flowerName ? `Flower: ${getStringField(customMeta.flowerName)}` : "",
      customMeta.flowerQty ? `Flower Quantity: ${getStringField(customMeta.flowerQty)}` : "",
    ].filter(Boolean);

    return {
      name: String(it.product_name || "Floral Arrangement"),
      quantity: Number(it.quantity) || 1,
      price: Number(it.product_price) || 0,
      subtotal: Number(it.subtotal) || 0,
      image: it.product_image || null,
      ...(cakeCustomization
        ? {
            customization: {
              cakeMessage: getStringField(customizationData.cakeMessage) || null,
              cakeColor: getStringField(customizationData.cakeColor) || null,
              additionalInstructions:
                getStringField(customizationData.additionalInstructions) || null,
              otherOptions,
            },
          }
        : {}),
    };
  });
  const serverVerification =
    paymentMethodRaw?.server_verification &&
    typeof paymentMethodRaw.server_verification === "object"
      ? paymentMethodRaw.server_verification
      : {};

  return {
    orderId: cleanOrderId,
    customerName,
    customerEmail,
    customerPhone,
    items,
    subtotal: Number(order.subtotal) || 0,
    deliveryCharge: Number(order.delivery_charge) || 0,
    discount: Number(order.discount) || 0,
    finalAmount: Number(order.final_amount) || 0,
    paymentMethod: paymentMethodLabel,
    paymentStatus: normalizedStatus,
    paymentId: paymentId || null,
    orderStatus: String(order.order_status || "pending"),
    senderAddress,
    paymentVerification: {
      status: String(serverVerification.status || ""),
      verifiedAt: String(serverVerification.verified_at || ""),
      amount: Number(serverVerification.amount) || 0,
      currency: String(serverVerification.currency || "INR"),
      source: String(serverVerification.source || ""),
    },
    deliveryAddress: {
      receiverEmail: String(deliveryAddr?.receiverEmail || ""),
      receiverName: String(deliveryAddr?.receiverName || deliveryAddr?.fullName || customerName),
      receiverMobile: String(deliveryAddr?.receiverMobile || deliveryAddr?.phone || customerPhone),
      houseBuilding: String(deliveryAddr?.houseBuilding || deliveryAddr?.house || ""),
      street: String(deliveryAddr?.street || ""),
      landmark: String(deliveryAddr?.landmark || deliveryAddr?.area || ""),
      city: String(deliveryAddr?.city || "Kozhikode (Calicut)"),
      state: String(deliveryAddr?.state || "Kerala"),
      pinCode: String(deliveryAddr?.pinCode || deliveryAddr?.pin_code || ""),
      deliveryDate: String(deliveryAddr?.deliveryDate || ""),
      deliveryTime: String(deliveryAddr?.deliveryTime || ""),
      deliveryDistanceKm:
        deliveryAddr?.distance_km === undefined || deliveryAddr?.distance_km === null
          ? undefined
          : Number(deliveryAddr.distance_km),
      deliveryInstructions: String(
        deliveryAddr?.deliveryInstructions ||
          deliveryAddr?.instructions ||
          deliveryAddr?.specialInstructions ||
          ""
      ),
    },
    notes: order.notes ? String(order.notes) : "",
    createdAt: order.created_at ? String(order.created_at) : undefined,
  };
}

/**
 * Fetches persisted order + customer data from DB and dispatches:
 * 1. One Admin New Order Notification email
 * 2. One Customer Order Confirmation email
 * Never throws or rolls back the order if email delivery fails.
 */
export async function dispatchOrderEmailsFromDb(
  orderId: string,
  options?: { paymentId?: string | null; source?: string }
): Promise<{
  adminSent: boolean;
  customerSent: boolean;
  skippedDuplicate?: boolean;
}> {
  const cleanOrderId = String(orderId || "").trim().replace(/^#+/, "");
  const source = options?.source || "Order Event";

  try {
    const orderData = await getOrderEmailDataFromDb(cleanOrderId, options?.paymentId);
    if (!orderData) {
      console.warn(`[Order Email] (${source}) Order #${cleanOrderId} not found in database; skipping emails.`);
      return { adminSent: false, customerSent: false };
    }

    const dedupKey = `${cleanOrderId}:${orderData.paymentStatus}`;
    const nowMs = Date.now();
    const lastSentAt = recentOrderEmailDispatches.get(dedupKey);
    if (lastSentAt && nowMs - lastSentAt < ORDER_EMAIL_DEDUP_WINDOW_MS) {
      console.log(`[Order Email] (${source}) Skipping duplicate email dispatch for #${cleanOrderId}.`);
      return { adminSent: false, customerSent: false, skippedDuplicate: true };
    }
    recentOrderEmailDispatches.set(dedupKey, nowMs);

    // Prune stale in-memory dedup keys periodically
    if (recentOrderEmailDispatches.size > 500) {
      for (const [k, ts] of recentOrderEmailDispatches.entries()) {
        if (nowMs - ts > ORDER_EMAIL_DEDUP_WINDOW_MS) recentOrderEmailDispatches.delete(k);
      }
    }

    type EmailDispatchResult = { success: boolean; messageId?: string; error?: string };

    const verifiedAmountPaise = Math.round(
      Number(orderData.paymentVerification?.amount || 0) * 100
    );
    const orderAmountPaise = Math.round(Number(orderData.finalAmount || 0) * 100);
    const shouldNotifyAdmin =
      orderData.paymentStatus === "paid" &&
      orderData.paymentVerification?.status === "verified" &&
      String(orderData.paymentVerification.currency || "").toUpperCase() === "INR" &&
      verifiedAmountPaise > 0 &&
      verifiedAmountPaise === orderAmountPaise;
    const adminPromise: Promise<EmailDispatchResult> = shouldNotifyAdmin
      ? sendAdminNewOrderNotification(orderData)
      : Promise.resolve({ success: false, error: "Skipped: payment is not verified" });
    const customerPromise: Promise<EmailDispatchResult> = orderData.customerEmail
      ? sendCustomerOrderConfirmationEmail(orderData)
      : Promise.resolve({ success: false, error: "No valid customer email on order/account" });

    const [adminResult, customerResult] = await Promise.allSettled([adminPromise, customerPromise]);

    const adminVal: EmailDispatchResult =
      adminResult.status === "fulfilled"
        ? adminResult.value
        : { success: false, error: String(adminResult.reason?.message || "Admin email exception") };
    const customerVal: EmailDispatchResult =
      customerResult.status === "fulfilled"
        ? customerResult.value
        : { success: false, error: String(customerResult.reason?.message || "Customer email exception") };

    console.log(
      `[Order Email] (${source}) Order #${cleanOrderId} -> Admin: ${
        adminVal.success ? `sent (${adminVal.messageId})` : `failed (${adminVal.error})`
      } | Customer (${orderData.customerEmail || "none"}): ${
        customerVal.success ? `sent (${customerVal.messageId})` : `failed (${customerVal.error})`
      }`
    );

    await Promise.allSettled([
      recordOrderEmailLog({
        orderId: cleanOrderId,
        eventType: "initial_order_admin",
        orderStatus: shouldNotifyAdmin ? "confirmed" : "pending",
        recipientEmail: STORE_OWNER_EMAIL,
        deliveryStatus: !shouldNotifyAdmin ? "skipped" : adminVal.success ? "sent" : "failed",
        messageId: adminVal.messageId,
        errorMessage: adminVal.error,
      }),
      recordOrderEmailLog({
        orderId: cleanOrderId,
        eventType: "initial_order_customer",
        orderStatus: orderData.paymentStatus === "paid" ? "confirmed" : "pending",
        recipientEmail: orderData.customerEmail || "",
        deliveryStatus: customerVal.success ? "sent" : "failed",
        messageId: customerVal.messageId,
        errorMessage: customerVal.error,
      }),
    ]);

    return {
      adminSent: Boolean(adminVal.success),
      customerSent: Boolean(customerVal.success),
    };
  } catch (err: any) {
    console.error(`[Order Email] (${source}) Unexpected error dispatching emails for #${cleanOrderId}:`, err?.message || err);
    return { adminSent: false, customerSent: false };
  }
}

let orderEmailLogsTableReady = false;

/**
 * Safely persists an audit record of email notification status and errors
 */
async function recordOrderEmailLog(entry: {
  orderId: string;
  eventType: string;
  orderStatus: string;
  recipientEmail: string;
  deliveryStatus: "sent" | "failed" | "skipped";
  messageId?: string;
  errorMessage?: string;
}) {
  try {
    const { sql } = await import("./db/neon");
    if (!orderEmailLogsTableReady) {
      await sql`
        CREATE TABLE IF NOT EXISTS order_email_logs (
          id SERIAL PRIMARY KEY,
          order_id TEXT NOT NULL,
          event_type TEXT NOT NULL,
          order_status TEXT NOT NULL,
          recipient_email TEXT,
          delivery_status TEXT NOT NULL,
          provider_message_id TEXT,
          error_message TEXT,
          created_at TIMESTAMPTZ DEFAULT NOW()
        )
      `;
      orderEmailLogsTableReady = true;
    }

    await sql`
      INSERT INTO order_email_logs (
        order_id, event_type, order_status, recipient_email,
        delivery_status, provider_message_id, error_message
      ) VALUES (
        ${entry.orderId},
        ${entry.eventType},
        ${entry.orderStatus},
        ${entry.recipientEmail || ""},
        ${entry.deliveryStatus},
        ${entry.messageId || null},
        ${entry.errorMessage || null}
      )
    `;
  } catch (logErr: any) {
    console.warn("[Order Email Log] Could not persist email log row:", logErr?.message || logErr);
  }
}

/**
 * Dispatches an automated order status update email strictly to the customer's registered email address.
 * Does NOT send status-update emails to the admin.
 */
export async function dispatchOrderStatusUpdateEmailFromDb(
  orderId: string,
  newStatus: string
): Promise<{
  sent: boolean;
  messageId?: string;
  error?: string;
  skippedDuplicate?: boolean;
}> {
  const cleanOrderId = String(orderId || "").trim().replace(/^#+/, "");
  const normStatus = normalizeOrderStatus(newStatus);

  try {
    const dedupKey = `${cleanOrderId}:status:${normStatus}`;
    const nowMs = Date.now();
    const lastSentAt = recentOrderEmailDispatches.get(dedupKey);
    if (lastSentAt && nowMs - lastSentAt < ORDER_EMAIL_DEDUP_WINDOW_MS) {
      console.log(
        `[Order Status Email] Skipping duplicate '${normStatus}' email dispatch for #${cleanOrderId}.`
      );
      return { sent: false, skippedDuplicate: true };
    }
    recentOrderEmailDispatches.set(dedupKey, nowMs);

    const orderData = await getOrderEmailDataFromDb(cleanOrderId);
    if (!orderData) {
      const msg = `Order #${cleanOrderId} not found in database`;
      console.warn(`[Order Status Email] ${msg}`);
      return { sent: false, error: msg };
    }

    if (!orderData.customerEmail || !isRealDeliverableCustomerEmail(orderData.customerEmail)) {
      const msg = "No valid customer registered email on order/account";
      console.warn(`[Order Status Email] Order #${cleanOrderId} (${normStatus}): ${msg}`);
      await recordOrderEmailLog({
        orderId: cleanOrderId,
        eventType: "status_update_customer",
        orderStatus: normStatus,
        recipientEmail: orderData.customerEmail || "",
        deliveryStatus: "skipped",
        errorMessage: msg,
      });
      return { sent: false, error: msg };
    }

    const meta = getOrderStatusEmailMeta(cleanOrderId, normStatus);
    const html = customerOrderStatusUpdateHtml({
      ...orderData,
      orderStatus: normStatus,
    });

    // Strictly send ONLY to customer email (never admin)
    const result = await sendEmail({
      to: orderData.customerEmail,
      subject: meta.subject,
      html,
    });

    console.log(
      `[Order Status Email] Order #${cleanOrderId} -> status='${meta.label}' -> Customer (${orderData.customerEmail}): ${
        result.success ? `sent (${result.messageId})` : `failed (${result.error})`
      }`
    );

    await recordOrderEmailLog({
      orderId: cleanOrderId,
      eventType: "status_update_customer",
      orderStatus: normStatus,
      recipientEmail: orderData.customerEmail,
      deliveryStatus: result.success ? "sent" : "failed",
      messageId: result.messageId,
      errorMessage: result.error,
    });

    return {
      sent: Boolean(result.success),
      messageId: result.messageId,
      error: result.error,
    };
  } catch (err: any) {
    const errMsg = err?.message || "Unexpected error sending status update email";
    console.error(`[Order Status Email] Order #${cleanOrderId} (${normStatus}) error:`, errMsg);
    await recordOrderEmailLog({
      orderId: cleanOrderId,
      eventType: "status_update_customer",
      orderStatus: normStatus,
      recipientEmail: "",
      deliveryStatus: "failed",
      errorMessage: errMsg,
    });
    return { sent: false, error: errMsg };
  }
}

/**
 * Sends a customized floral welcome/thank-you email directly from the store Gmail (occassions.flowers@gmail.com)
 * when a user registers via the Newsletter section.
 */
export async function sendNewsletterWelcomeEmail(
  email: string,
  unsubscribeUrl?: string
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (!isRealDeliverableCustomerEmail(cleanEmail)) {
    return { success: false, error: "Invalid deliverable email address" };
  }

  let logoUrl = "";
  try {
    logoUrl = await getStoreFaviconUrl();
  } catch {
    logoUrl = "";
  }

  const storeGmail = (
    process.env.EMAIL_USER ||
    process.env.GMAIL_USER ||
    process.env.OWNER_EMAIL ||
    "occassions.flowers@gmail.com"
  ).trim();
  const gmailFrom = `Occassions - Do it with flowers <${storeGmail}>`;

  const html = newsletterWelcomeHtml({
    email: cleanEmail,
    unsubscribeUrl,
    logoUrl: logoUrl || undefined,
  });

  const text = [
    "Welcome to Occassions - Do it with flowers!",
    "",
    "Hello Flower Lover!",
    "Thank you for subscribing to our newsletter. We're delighted to have you as part of our floral family!",
    "",
    "At Occassions, we believe every moment becomes more beautiful with flowers. From elegant bouquets to beautiful floral arrangements, we're here to make your special moments memorable.",
    "",
    "What to Expect:",
    "- Fresh Roses, Flower Baskets, Sunflowers",
    "- Latest flower collections",
    "- Special occasion decorations",
    "- Seasonal offers",
    "- New arrivals and updates",
    "",
    "Explore Our Collections: https://occasionswithflowers.com/flowers",
    "",
    "Occassions - Do it with flowers.",
    `Contact: ${storeGmail}`,
    "Website: https://occasionswithflowers.com",
    unsubscribeUrl ? `Unsubscribe: ${unsubscribeUrl}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const subject = "Welcome to Occassions! \uD83C\uDF38 Let's Make Every Moment Special";
  const headers = unsubscribeUrl
    ? {
        "List-Unsubscribe": `<${unsubscribeUrl}>`,
        "List-Unsubscribe-Post": "List-Unsubscribe=One-Click",
      }
    : undefined;

  // Prefer Gmail SMTP first so the email arrives directly from occassions.flowers@gmail.com
  const transporter = getEmailTransporter();
  if (transporter) {
    try {
      const info = await transporter.sendMail({
        from: gmailFrom,
        to: cleanEmail,
        replyTo: storeGmail,
        subject,
        html,
        text,
        ...(headers ? { headers } : {}),
      });
      console.log(
        `[Newsletter Welcome Gmail] Sent from ${storeGmail} to ${cleanEmail} (ID: ${info.messageId})`
      );
      return { success: true, messageId: info.messageId };
    } catch (smtpErr: any) {
      console.error(
        `[Newsletter Welcome Gmail] SMTP failed for ${cleanEmail}, falling back to Resend:`,
        smtpErr?.message || smtpErr
      );
    }
  }

  return sendEmail({
    to: cleanEmail,
    replyTo: storeGmail,
    subject,
    html,
    text,
    ...(headers ? { headers } : {}),
  });
}
