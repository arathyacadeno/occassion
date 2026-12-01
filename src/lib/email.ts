import { Resend } from "resend";
import nodemailer from "nodemailer";
import {
  customerWelcomeHtml,
  customerOrderConfirmationHtml,
  customerPaymentConfirmationHtml,
  adminNewOrderAlertHtml,
  adminPaymentNotificationHtml,
  contactNotificationHtml,
  OrderEmailData,
  OrderEmailItem,
} from "./emailTemplates";

export type { OrderEmailData, OrderEmailItem };

// Centralized configuration
const DEFAULT_SENDER = "Occasions <noreply@occasionswithflowers.com>";
export const STORE_SUPPORT_EMAIL = "occasionswithflowers@gmail.com";
export const STORE_OWNER_EMAIL = (process.env.OWNER_EMAIL || "occasionswithflowers@gmail.com").trim();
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
  const recipient = STORE_OWNER_EMAIL;
  const inquirySubject = subject ? sanitizeSingleLine(subject) : "General Website Inquiry";
  const html = contactNotificationHtml({
    name,
    email,
    phone,
    subject: inquirySubject,
    message,
  });

  return sendEmail({
    to: recipient,
    subject: `[Contact Inquiry] ${sanitizeSingleLine(name)} - ${inquirySubject}`,
    html,
    replyTo: email,
  });
}
