import { Resend } from "resend";
import nodemailer from "nodemailer";
import {
  customerWelcomeHtml,
  customerOrderConfirmationHtml,
  customerPaymentConfirmationHtml,
  adminNewOrderAlertHtml,
  adminPaymentNotificationHtml,
  OrderEmailData,
} from "./emailTemplates";

// Centralized configuration
const DEFAULT_SENDER = "Occasions <noreply@occasionswithflowers.com>";
export const STORE_SUPPORT_EMAIL = "occasionswithflowers@gmail.com";
export const STORE_OWNER_EMAIL = process.env.OWNER_EMAIL || "occasionswithflowers@gmail.com";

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
 * Backward-compatible Nodemailer Transporter for fallback
 */
export function getEmailTransporter() {
  if (process.env.RESEND_API_KEY) {
    return nodemailer.createTransport({
      host: "smtp.resend.com",
      port: 465,
      secure: true,
      auth: {
        user: "resend",
        pass: process.env.RESEND_API_KEY.trim(),
      },
    });
  }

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
}: SendEmailOptions): Promise<{ success: boolean; messageId?: string; error?: string }> {
  const sender = from || getSenderEmail();
  const replyAddress = replyTo || STORE_SUPPORT_EMAIL;
  const recipients = Array.isArray(to) ? to : [to];

  // Sanitize recipients
  const cleanRecipients = recipients
    .map((r) => (r || "").trim())
    .filter((r) => r.length > 0 && r.includes("@"));

  if (cleanRecipients.length === 0) {
    console.warn("[Email Service] No valid recipients provided for email:", subject);
    return { success: false, error: "No valid recipient email address" };
  }

  // 1. Primary: Resend Official SDK
  const resend = getResendClient();
  if (resend) {
    try {
      const response = await resend.emails.send({
        from: sender,
        to: cleanRecipients,
        replyTo: replyAddress,
        subject,
        html,
        text: text || htmlToPlainText(html),
      });

      if (response.error) {
        console.error(
          `[Resend Email] API Error sending "${subject}" to ${cleanRecipients.join(", ")}:`,
          response.error.message || response.error
        );
        // Fall through to SMTP fallback below if available
      } else if (response.data?.id) {
        console.log(
          `[Resend Email] Dispatched "${subject}" to ${cleanRecipients.join(", ")} (ID: ${response.data.id})`
        );
        return { success: true, messageId: response.data.id };
      }
    } catch (resendErr: any) {
      console.error(
        `[Resend Email] Network/SDK exception sending "${subject}":`,
        resendErr?.message || resendErr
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
        replyTo: Array.isArray(replyAddress) ? replyAddress.join(", ") : replyAddress,
        subject,
        html,
        text: text || htmlToPlainText(html),
      });
      console.log(
        `[SMTP Email Fallback] Dispatched "${subject}" to ${cleanRecipients.join(", ")} (ID: ${info.messageId})`
      );
      return { success: true, messageId: info.messageId };
    } catch (smtpErr: any) {
      console.error(`[SMTP Email Fallback] Error sending "${subject}":`, smtpErr?.message || smtpErr);
      return { success: false, error: smtpErr?.message || "Failed to dispatch email via SMTP" };
    }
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
  if (!email || !email.includes("@")) return { success: false, error: "Invalid email" };

  const html = customerWelcomeHtml({ name, email });
  return sendEmail({
    to: email,
    subject: `Welcome to Occasions, ${name}! 🌸`,
    html,
  });
}

/**
 * Customer Order Confirmation Email
 */
export async function sendCustomerOrderConfirmationEmail(orderData: OrderEmailData) {
  if (!orderData.customerEmail || !orderData.customerEmail.includes("@")) {
    return { success: false, error: "No customer email provided" };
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
  if (!data.customerEmail || !data.customerEmail.includes("@")) {
    return { success: false, error: "No customer email provided" };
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
  const inquirySubject = subject ? subject.trim() : "General Website Inquiry";

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px; border: 1px solid #f1f5f9; border-radius: 16px; background-color: #ffffff;">
      <div style="text-align: center; margin-bottom: 24px; border-bottom: 2px solid #be185d; padding-bottom: 16px;">
        <h1 style="color: #831843; margin: 0; font-size: 22px; font-family: Georgia, serif;">Occasions Florist &amp; Event Decor</h1>
        <p style="color: #64748b; margin: 4px 0 0 0; font-size: 13px; text-transform: uppercase; letter-spacing: 0.05em; font-weight: 600;">New Contact Form Message</p>
      </div>

      <p style="font-size: 15px; color: #1e293b; margin-bottom: 16px;">
        A new inquiry has been submitted through the Occasions website contact form:
      </p>

      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border: 1px solid #f1f5f9; border-radius: 10px; overflow: hidden; margin-bottom: 20px;">
        <tr style="background-color: #f8fafc;">
          <td style="padding: 10px 14px; font-weight: 600; color: #64748b; width: 130px; font-size: 13px; border-bottom: 1px solid #e2e8f0;">Name:</td>
          <td style="padding: 10px 14px; color: #0f172a; font-size: 14px; font-weight: 600; border-bottom: 1px solid #e2e8f0;">${name}</td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; font-weight: 600; color: #64748b; font-size: 13px; border-bottom: 1px solid #e2e8f0;">Email:</td>
          <td style="padding: 10px 14px; color: #0f172a; font-size: 14px; border-bottom: 1px solid #e2e8f0;">
            <a href="mailto:${email}" style="color: #be185d; text-decoration: none; font-weight: 600;">${email}</a>
          </td>
        </tr>
        ${
          phone
            ? `<tr style="background-color: #f8fafc;">
          <td style="padding: 10px 14px; font-weight: 600; color: #64748b; font-size: 13px; border-bottom: 1px solid #e2e8f0;">Phone:</td>
          <td style="padding: 10px 14px; color: #0f172a; font-size: 14px; border-bottom: 1px solid #e2e8f0;">
            <a href="tel:${phone}" style="color: #0f172a; text-decoration: none;">${phone}</a>
          </td>
        </tr>`
            : ""
        }
        <tr ${phone ? "" : 'style="background-color: #f8fafc;"'}>
          <td style="padding: 10px 14px; font-weight: 600; color: #64748b; font-size: 13px;">Subject:</td>
          <td style="padding: 10px 14px; color: #0f172a; font-size: 14px;">${inquirySubject}</td>
        </tr>
      </table>

      <div style="background-color: #fdf2f8; border-left: 4px solid #be185d; padding: 14px 18px; margin: 20px 0; border-radius: 6px;">
        <h4 style="margin: 0 0 6px 0; color: #831843; font-size: 12px; text-transform: uppercase; letter-spacing: 0.05em;">Message:</h4>
        <p style="margin: 0; color: #1e293b; line-height: 1.6; font-size: 14px; white-space: pre-wrap;">${message}</p>
      </div>

      <div style="margin-top: 24px; text-align: center; border-top: 1px solid #f1f5f9; padding-top: 16px;">
        <a href="mailto:${email}?subject=Re: ${encodeURIComponent(inquirySubject)}" 
           style="display: inline-block; background-color: #be185d; color: #ffffff; padding: 10px 24px; border-radius: 9999px; text-decoration: none; font-weight: 600; font-size: 13.5px;">
          Reply to ${name}
        </a>
      </div>
    </div>
  `;

  return sendEmail({
    to: recipient,
    subject: `[Contact Inquiry] ${name} - ${inquirySubject}`,
    html,
    replyTo: email,
  });
}
