/**
 * Occasions E-Commerce Website - HTML Email Templates
 * Responsive, brand-aligned email templates designed for high deliverability.
 * Style: Elegant floral theme, soft pink (#FDF2F8), rich rose (#BE185D), burgundy (#831843).
 */

const LOGO_URL =
  "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647444/occasions/branding/uploads-pink-rose-bud-logo-icon.png";
const STORE_NAME = "Occasions";
const STORE_URL = "https://occasionswithflowers.com";
const SUPPORT_EMAIL = "occasionswithflowers@gmail.com";
const STORE_PHONE = "+91 86064 64700";
const STORE_ADDRESS = "Near CH Flyover, Kannur Road, Kozhikode (Calicut), Kerala 673001";

/**
 * Standard Email Shell with Header, Footer, and Responsive Container
 */
function emailLayout({
  title,
  preheader,
  content,
}: {
  title: string;
  preheader?: string;
  content: string;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(title)}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td {font-family: Arial, Helvetica, sans-serif !important;}
  </style>
  <![endif]-->
  <style>
    body { margin: 0; padding: 0; background-color: #f8fafc; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; }
    table { border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; display: block; }
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; padding: 12px !important; }
      .content-cell { padding: 20px 16px !important; }
      .mobile-stack { display: block !important; width: 100% !important; }
      .stat-box { margin-bottom: 12px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #f8fafc;">
  ${
    preheader
      ? `<div style="display: none; max-height: 0px; overflow: hidden; font-size: 1px; line-height: 1px; color: #fff; opacity: 0;">${escapeHtml(
          preheader
        )}</div>`
      : ""
  }

  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #f8fafc; padding: 24px 0 36px;">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 600px; max-width: 600px; background-color: #ffffff; border-radius: 20px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05); border: 1px solid #f1f5f9;">
          
          <!-- Brand Header -->
          <tr>
            <td style="background: linear-gradient(135deg, #831843 0%, #be185d 100%); padding: 28px 24px; text-align: center;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    <a href="${STORE_URL}" target="_blank" style="text-decoration: none;">
                      <img src="${LOGO_URL}" alt="${STORE_NAME}" width="54" height="54" style="width: 54px; height: 54px; border-radius: 50%; background: #ffffff; padding: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); margin: 0 auto 10px;" />
                    </a>
                    <div style="font-family: Georgia, 'Times New Roman', serif; color: #ffffff; font-size: 26px; font-weight: 700; letter-spacing: 0.02em; margin: 0;">
                      ${STORE_NAME}
                    </div>
                    <div style="color: #fce7f3; font-size: 12.5px; letter-spacing: 0.08em; text-transform: uppercase; margin-top: 4px; font-weight: 500;">
                      Florist &amp; Event Decor • Calicut
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td class="content-cell" style="padding: 32px 30px; background-color: #ffffff;">
              ${content}
            </td>
          </tr>

          <!-- Store Footer -->
          <tr>
            <td style="background-color: #fdf2f8; padding: 24px 28px; border-top: 1px solid #fce7f3; text-align: center;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center" style="font-size: 13px; color: #831843; font-weight: 600; padding-bottom: 8px;">
                    Handcrafted Floral Arrangements &bull; Fresh Daily in Kozhikode
                  </td>
                </tr>
                <tr>
                  <td align="center" style="font-size: 12px; color: #64748b; line-height: 1.6; padding-bottom: 12px;">
                    ${STORE_ADDRESS}<br/>
                    Phone &amp; WhatsApp: <a href="tel:+918606464700" style="color: #be185d; text-decoration: none; font-weight: 600;">${STORE_PHONE}</a> &bull; Support: <a href="mailto:${SUPPORT_EMAIL}" style="color: #be185d; text-decoration: none; font-weight: 600;">${SUPPORT_EMAIL}</a>
                  </td>
                </tr>
                <tr>
                  <td align="center" style="font-size: 11px; color: #94a3b8; border-top: 1px dashed #fce7f3; padding-top: 10px;">
                    &copy; ${new Date().getFullYear()} ${STORE_NAME}. All rights reserved.
                  </td>
                </tr>
              </table>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function escapeHtml(str?: string | null): string {
  if (!str) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function formatPrice(val: number | string | undefined | null): string {
  const num = Number(val) || 0;
  return `₹${num.toLocaleString("en-IN")}`;
}

export interface OrderEmailItem {
  name: string;
  quantity: number;
  price: number | string;
  subtotal: number | string;
  image?: string | null;
}

export interface OrderEmailData {
  orderId: string;
  customerName: string;
  customerEmail: string;
  customerPhone?: string | null;
  items: OrderEmailItem[];
  subtotal: number;
  deliveryCharge: number;
  discount?: number;
  finalAmount: number;
  paymentMethod: string;
  paymentStatus: "paid" | "pending" | "failed";
  paymentId?: string | null;
  deliveryAddress?: {
    receiverName?: string;
    receiverMobile?: string;
    houseBuilding?: string;
    street?: string;
    landmark?: string;
    city?: string;
    state?: string;
    pinCode?: string;
    deliveryDate?: string;
    deliveryTime?: string;
  } | null;
  notes?: string | null;
  createdAt?: string;
}

/**
 * 1. Customer Order Confirmation Email Template
 */
export function customerOrderConfirmationHtml(data: OrderEmailData): string {
  const isPaid = data.paymentStatus === "paid";
  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 12px 10px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #1e293b;">
        <strong style="color: #0f172a;">${escapeHtml(item.name)}</strong>
      </td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #475569; text-align: center;">
        &times;${item.quantity}
      </td>
      <td style="padding: 12px 10px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #1e293b; text-align: right; font-weight: 600;">
        ${formatPrice(item.subtotal)}
      </td>
    </tr>
  `
    )
    .join("");

  const d = data.deliveryAddress || {};
  const addressFormatted = [d.houseBuilding, d.street, d.landmark, d.city, d.pinCode]
    .filter(Boolean)
    .join(", ");

  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="display: inline-block; background-color: #fdf2f8; color: #be185d; border: 1px solid #fce7f3; font-size: 12px; font-weight: 700; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">
        Order Confirmed
      </div>
      <h2 style="font-family: Georgia, serif; color: #831843; font-size: 24px; margin: 0 0 6px;">
        Thank You for Your Order!
      </h2>
      <p style="color: #64748b; font-size: 14.5px; margin: 0;">
        Hello <strong>${escapeHtml(data.customerName)}</strong>, we are preparing your flowers with love and care.
      </p>
    </div>

    <!-- Order Meta Pill Box -->
    <div style="background-color: #faf5ff; border: 1px solid #f3e8ff; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="font-size: 13.5px; color: #6b21a8;">
            Order ID: <strong style="color: #581c87; font-family: monospace; font-size: 15px;">#${escapeHtml(data.orderId.replace(/^#+/, ""))}</strong>
          </td>
          <td align="right" style="font-size: 13px; color: #6b21a8;">
            Payment: <span style="display: inline-block; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px; text-transform: uppercase; ${isPaid ? "background: #dcfce7; color: #15803d;" : "background: #fef9c3; color: #854d0e;"}">${isPaid ? "PAID" : "COD / PENDING"}</span>
          </td>
        </tr>
      </table>
    </div>

    <!-- Items Table -->
    <div style="margin-bottom: 24px;">
      <h3 style="color: #831843; font-size: 15px; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 10px; border-bottom: 2px solid #fdf2f8; padding-bottom: 6px;">
        Ordered Items
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; border: 1px solid #f1f5f9; border-radius: 10px; overflow: hidden;">
        <thead>
          <tr style="background-color: #f8fafc;">
            <th align="left" style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 700;">Item</th>
            <th align="center" style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 700;">Qty</th>
            <th align="right" style="padding: 10px; font-size: 12px; color: #64748b; text-transform: uppercase; font-weight: 700;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>

    <!-- Price Breakdown -->
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px 20px; margin-bottom: 26px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="padding: 4px 0; font-size: 14px; color: #64748b;">Items Subtotal</td>
          <td align="right" style="padding: 4px 0; font-size: 14px; color: #0f172a; font-weight: 600;">${formatPrice(data.subtotal)}</td>
        </tr>
        <tr>
          <td style="padding: 4px 0; font-size: 14px; color: #64748b;">Delivery Fee</td>
          <td align="right" style="padding: 4px 0; font-size: 14px; color: #0f172a; font-weight: 600;">${data.deliveryCharge > 0 ? formatPrice(data.deliveryCharge) : '<span style="color: #16a34a; font-weight: 700;">FREE</span>'}</td>
        </tr>
        ${
          data.discount && data.discount > 0
            ? `<tr>
          <td style="padding: 4px 0; font-size: 14px; color: #16a34a;">Coupon Discount</td>
          <td align="right" style="padding: 4px 0; font-size: 14px; color: #16a34a; font-weight: 700;">-${formatPrice(data.discount)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding: 10px 0 0; border-top: 1.5px solid #cbd5e1; font-size: 16px; color: #831843; font-weight: 700;">Total Payable</td>
          <td align="right" style="padding: 10px 0 0; border-top: 1.5px solid #cbd5e1; font-size: 19px; color: #be185d; font-weight: 800;">${formatPrice(data.finalAmount)}</td>
        </tr>
      </table>
    </div>

    <!-- Delivery & Recipient Details -->
    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 18px 20px; margin-bottom: 28px;">
      <h3 style="color: #831843; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 10px;">
        Delivery Information
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #334155; line-height: 1.6;">
        <tr>
          <td style="width: 130px; color: #64748b; font-weight: 600;">Recipient:</td>
          <td><strong>${escapeHtml(d.receiverName || data.customerName)}</strong> ${d.receiverMobile ? `(${escapeHtml(d.receiverMobile)})` : ""}</td>
        </tr>
        ${
          addressFormatted
            ? `<tr>
          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-top: 4px;">Address:</td>
          <td style="padding-top: 4px;">${escapeHtml(addressFormatted)}</td>
        </tr>`
            : ""
        }
        ${
          d.deliveryDate
            ? `<tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Scheduled Date:</td>
          <td style="padding-top: 4px;"><strong>${escapeHtml(d.deliveryDate)}</strong> ${d.deliveryTime ? `&bull; ${escapeHtml(d.deliveryTime)}` : ""}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Payment Method:</td>
          <td style="padding-top: 4px;">${escapeHtml(data.paymentMethod)}</td>
        </tr>
      </table>
    </div>

    <!-- Action Buttons -->
    <div style="text-align: center; margin: 30px 0 10px;">
      <a href="${STORE_URL}/track-order?orderId=${encodeURIComponent(data.orderId.replace(/^#+/, ""))}" 
         style="display: inline-block; background: linear-gradient(135deg, #be185d 0%, #831843 100%); color: #ffffff; padding: 13px 32px; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 14.5px; box-shadow: 0 4px 12px rgba(190, 24, 93, 0.25);">
        Track Your Order Status
      </a>
      <div style="margin-top: 14px; font-size: 13px; color: #64748b;">
        Need to make changes? Reach us directly at <a href="mailto:${SUPPORT_EMAIL}" style="color: #be185d; text-decoration: none; font-weight: 600;">${SUPPORT_EMAIL}</a>
      </div>
    </div>
  `;

  return emailLayout({
    title: `Order Confirmation #${data.orderId.replace(/^#+/, "")} - Occasions`,
    preheader: `Thank you! Your Occasions order #${data.orderId.replace(/^#+/, "")} has been confirmed.`,
    content,
  });
}

/**
 * 2. Customer Payment Confirmation Email Template
 */
export function customerPaymentConfirmationHtml(data: {
  orderId: string;
  customerName: string;
  customerEmail: string;
  amount: number;
  paymentId: string;
  paymentMethod?: string;
  items?: OrderEmailItem[];
}): string {
  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="display: inline-block; background-color: #dcfce7; color: #15803d; border: 1px solid #bbf7d0; font-size: 12px; font-weight: 700; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">
        Payment Received &bull; Verified
      </div>
      <h2 style="font-family: Georgia, serif; color: #831843; font-size: 24px; margin: 0 0 6px;">
        Payment Successful
      </h2>
      <p style="color: #64748b; font-size: 14.5px; margin: 0;">
        Hello <strong>${escapeHtml(data.customerName)}</strong>, we have safely received your online payment.
      </p>
    </div>

    <!-- Payment Badge Card -->
    <div style="background-color: #f8fafc; border: 1.5px solid #e2e8f0; border-radius: 14px; padding: 20px; margin-bottom: 24px; text-align: center;">
      <div style="font-size: 13px; color: #64748b; text-transform: uppercase; font-weight: 600; letter-spacing: 0.05em;">Amount Paid</div>
      <div style="font-size: 32px; font-weight: 800; color: #be185d; margin: 6px 0;">${formatPrice(data.amount)}</div>
      <div style="font-size: 12.5px; color: #475569;">
        Transaction / Payment ID: <code style="background: #ffffff; padding: 2px 8px; border-radius: 4px; border: 1px solid #cbd5e1; font-family: monospace; font-size: 12px; color: #0f172a;">${escapeHtml(data.paymentId)}</code>
      </div>
    </div>

    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #334155; line-height: 1.6;">
        <tr>
          <td style="color: #64748b; font-weight: 600; width: 140px;">Order ID:</td>
          <td><strong style="color: #831843;">#${escapeHtml(data.orderId.replace(/^#+/, ""))}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Payment Gateway:</td>
          <td style="padding-top: 4px;">${escapeHtml(data.paymentMethod || "Razorpay Online")}</td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Payment Status:</td>
          <td style="padding-top: 4px;"><strong style="color: #16a34a;">PAID &amp; CONFIRMED</strong></td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin: 28px 0 10px;">
      <a href="${STORE_URL}/track-order?orderId=${encodeURIComponent(data.orderId.replace(/^#+/, ""))}" 
         style="display: inline-block; background: linear-gradient(135deg, #be185d 0%, #831843 100%); color: #ffffff; padding: 13px 32px; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 14.5px;">
        View Order &amp; Delivery Timeline
      </a>
    </div>
  `;

  return emailLayout({
    title: `Payment Receipt for Order #${data.orderId.replace(/^#+/, "")} - Occasions`,
    preheader: `Payment of ${formatPrice(data.amount)} confirmed for order #${data.orderId.replace(/^#+/, "")}.`,
    content,
  });
}

/**
 * 3. Customer Welcome / Registration Confirmation Email Template
 */
export function customerWelcomeHtml(data: { name: string; email: string }): string {
  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="display: inline-block; background-color: #fdf2f8; color: #be185d; border: 1px solid #fce7f3; font-size: 12px; font-weight: 700; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">
        Welcome to the Family
      </div>
      <h2 style="font-family: Georgia, serif; color: #831843; font-size: 24px; margin: 0 0 6px;">
        Welcome to Occasions, ${escapeHtml(data.name)}!
      </h2>
      <p style="color: #64748b; font-size: 14.5px; margin: 0;">
        Your customer account has been successfully created.
      </p>
    </div>

    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 14px; padding: 22px; margin-bottom: 24px;">
      <h3 style="color: #831843; font-size: 15px; margin: 0 0 12px;">What makes Occasions special:</h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #334155; line-height: 1.7;">
        <tr>
          <td style="width: 28px; vertical-align: top; color: #be185d; font-size: 18px;">🌸</td>
          <td style="padding-bottom: 10px;"><strong>Fresh Morning Blooms</strong> &mdash; Fresh botanicals sourced directly from trusted growers daily.</td>
        </tr>
        <tr>
          <td style="width: 28px; vertical-align: top; color: #be185d; font-size: 18px;">🚚</td>
          <td style="padding-bottom: 10px;"><strong>Prompt Calicut Delivery</strong> &mdash; Same-day and early-morning doorstep deliveries across Kozhikode within our 50 km delivery radius.</td>
        </tr>
        <tr>
          <td style="width: 28px; vertical-align: top; color: #be185d; font-size: 18px;">💌</td>
          <td style="padding-bottom: 10px;"><strong>Custom Note Cards</strong> &mdash; Complimentary handwritten message cards with every bouquet and basket.</td>
        </tr>
        <tr>
          <td style="width: 28px; vertical-align: top; color: #be185d; font-size: 18px;">🎂</td>
          <td><strong>Cakes &amp; Add-ons</strong> &mdash; Artisanal cakes and festive gift hampers for every celebration.</td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin: 28px 0 10px;">
      <a href="${STORE_URL}" 
         style="display: inline-block; background: linear-gradient(135deg, #be185d 0%, #831843 100%); color: #ffffff; padding: 13px 32px; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 14.5px; box-shadow: 0 4px 12px rgba(190, 24, 93, 0.25);">
        Explore Fresh Collections
      </a>
    </div>
  `;

  return emailLayout({
    title: `Welcome to Occasions, ${data.name}!`,
    preheader: `Your Occasions account is ready. Discover fresh flowers and artisanal cakes.`,
    content,
  });
}

/**
 * 4. Admin New Order Alert Email Template
 */
export function adminNewOrderAlertHtml(data: OrderEmailData): string {
  const isPaid = data.paymentStatus === "paid";
  const itemsHtml = data.items
    .map(
      (it) => `
    <tr>
      <td style="padding: 8px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #0f172a;">
        <strong>${escapeHtml(it.name)}</strong>
      </td>
      <td align="center" style="padding: 8px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #475569;">
        &times;${it.quantity}
      </td>
      <td align="right" style="padding: 8px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; font-weight: 700; color: #0f172a;">
        ${formatPrice(it.subtotal)}
      </td>
    </tr>
  `
    )
    .join("");

  const d = data.deliveryAddress || {};
  const addressFormatted = [d.houseBuilding, d.street, d.landmark, d.city, d.pinCode]
    .filter(Boolean)
    .join(", ");

  const content = `
    <div style="background-color: #fef2f2; border: 1.5px solid #fecaca; border-radius: 12px; padding: 14px 18px; margin-bottom: 22px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
            <div style="font-size: 12px; font-weight: 800; color: #dc2626; text-transform: uppercase; letter-spacing: 0.05em;">New Order Alert</div>
            <div style="font-size: 20px; font-weight: 800; color: #991b1b; margin-top: 2px;">
              Order #${escapeHtml(data.orderId.replace(/^#+/, ""))}
            </div>
          </td>
          <td align="right">
            <span style="display: inline-block; padding: 6px 12px; border-radius: 6px; font-weight: 800; font-size: 12px; text-transform: uppercase; ${isPaid ? "background: #dcfce7; color: #15803d;" : "background: #fef9c3; color: #854d0e;"}">
              ${isPaid ? "PAID" : "COD / PENDING"}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <!-- Customer Details -->
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
      <h3 style="font-size: 13px; text-transform: uppercase; color: #475569; margin: 0 0 10px; font-weight: 700;">
        Customer Information
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #1e293b; line-height: 1.6;">
        <tr>
          <td style="width: 120px; color: #64748b;">Customer Name:</td>
          <td><strong>${escapeHtml(data.customerName)}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b;">Phone:</td>
          <td><a href="tel:${escapeHtml(data.customerPhone || "")}" style="color: #be185d; text-decoration: none; font-weight: 600;">${escapeHtml(data.customerPhone || "N/A")}</a></td>
        </tr>
        <tr>
          <td style="color: #64748b;">Email:</td>
          <td><a href="mailto:${escapeHtml(data.customerEmail)}" style="color: #be185d; text-decoration: none;">${escapeHtml(data.customerEmail)}</a></td>
        </tr>
      </table>
    </div>

    <!-- Delivery Destination -->
    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
      <h3 style="font-size: 13px; text-transform: uppercase; color: #475569; margin: 0 0 10px; font-weight: 700;">
        Delivery Destination
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #1e293b; line-height: 1.6;">
        <tr>
          <td style="width: 120px; color: #64748b;">Recipient:</td>
          <td><strong>${escapeHtml(d.receiverName || data.customerName)}</strong> ${d.receiverMobile ? `(${escapeHtml(d.receiverMobile)})` : ""}</td>
        </tr>
        <tr>
          <td style="color: #64748b; vertical-align: top;">Address:</td>
          <td>${escapeHtml(addressFormatted || "N/A")}</td>
        </tr>
        <tr>
          <td style="color: #64748b;">Delivery Slot:</td>
          <td><strong style="color: #be185d;">${escapeHtml(d.deliveryDate || "ASAP")}</strong> ${d.deliveryTime ? `&bull; ${escapeHtml(d.deliveryTime)}` : ""}</td>
        </tr>
        ${
          data.notes
            ? `<tr>
          <td style="color: #64748b; vertical-align: top;">Notes:</td>
          <td style="color: #d97706; font-style: italic;">${escapeHtml(data.notes)}</td>
        </tr>`
            : ""
        }
      </table>
    </div>

    <!-- Items -->
    <div style="margin-bottom: 20px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #f1f5f9; border-radius: 10px; overflow: hidden;">
        <thead>
          <tr style="background-color: #f8fafc;">
            <th align="left" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Product</th>
            <th align="center" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Qty</th>
            <th align="right" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>

    <!-- Total -->
    <div style="background-color: #fdf2f8; border: 1.5px solid #fce7f3; border-radius: 10px; padding: 14px 18px; margin-bottom: 26px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="font-size: 15px; font-weight: 700; color: #831843;">Total Order Value</td>
          <td align="right" style="font-size: 20px; font-weight: 800; color: #be185d;">${formatPrice(data.finalAmount)}</td>
        </tr>
      </table>
    </div>

    <!-- Admin CTA -->
    <div style="text-align: center; margin: 26px 0 10px;">
      <a href="${STORE_URL}/admin" 
         style="display: inline-block; background-color: #0f172a; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px;">
        Open Admin Order Manager
      </a>
    </div>
  `;

  return emailLayout({
    title: `[NEW ORDER] #${data.orderId.replace(/^#+/, "")} - ${formatPrice(data.finalAmount)}`,
    preheader: `New order #${data.orderId.replace(/^#+/, "")} placed by ${data.customerName} for ${formatPrice(data.finalAmount)}.`,
    content,
  });
}

/**
 * 5. Admin Payment Notification Email Template
 */
export function adminPaymentNotificationHtml(data: {
  orderId: string;
  customerName: string;
  amount: number;
  paymentId: string;
  paymentMethod?: string;
}): string {
  const content = `
    <div style="background-color: #f0fdf4; border: 1.5px solid #bbf7d0; border-radius: 12px; padding: 14px 18px; margin-bottom: 22px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td>
            <div style="font-size: 12px; font-weight: 800; color: #16a34a; text-transform: uppercase; letter-spacing: 0.05em;">Payment Verified</div>
            <div style="font-size: 20px; font-weight: 800; color: #14532d; margin-top: 2px;">
              Order #${escapeHtml(data.orderId.replace(/^#+/, ""))}
            </div>
          </td>
          <td align="right">
            <span style="font-size: 22px; font-weight: 800; color: #16a34a;">
              ${formatPrice(data.amount)}
            </span>
          </td>
        </tr>
      </table>
    </div>

    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 18px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 14px; color: #1e293b; line-height: 1.6;">
        <tr>
          <td style="width: 140px; color: #64748b;">Customer:</td>
          <td><strong>${escapeHtml(data.customerName)}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b; padding-top: 6px;">Payment ID:</td>
          <td style="padding-top: 6px;"><code style="font-family: monospace; font-size: 13px; background: #f1f5f9; padding: 2px 6px; border-radius: 4px;">${escapeHtml(data.paymentId)}</code></td>
        </tr>
        <tr>
          <td style="color: #64748b; padding-top: 6px;">Payment Method:</td>
          <td style="padding-top: 6px;">${escapeHtml(data.paymentMethod || "Razorpay Online")}</td>
        </tr>
        <tr>
          <td style="color: #64748b; padding-top: 6px;">Status:</td>
          <td style="padding-top: 6px;"><strong style="color: #16a34a;">PAID</strong></td>
        </tr>
      </table>
    </div>

    <div style="text-align: center; margin: 26px 0 10px;">
      <a href="${STORE_URL}/admin" 
         style="display: inline-block; background-color: #0f172a; color: #ffffff; padding: 12px 28px; border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 14px;">
        Open Admin Order Manager
      </a>
    </div>
  `;

  return emailLayout({
    title: `[PAYMENT RECEIVED] #${data.orderId.replace(/^#+/, "")} - ${formatPrice(data.amount)}`,
    preheader: `Payment of ${formatPrice(data.amount)} confirmed for order #${data.orderId.replace(/^#+/, "")}.`,
    content,
  });
}

/**
 * 6. Admin Contact Form Notification Email Template
 */
export function contactNotificationHtml(data: {
  name: string;
  email: string;
  phone?: string | null;
  subject?: string;
  message: string;
}): string {
  const safeName = escapeHtml(data.name);
  const safeEmail = escapeHtml(data.email);
  const safePhone = data.phone ? escapeHtml(data.phone) : "";
  const inquirySubject = data.subject ? data.subject.trim() : "General Website Inquiry";
  const safeSubject = escapeHtml(inquirySubject);
  const safeMessage = escapeHtml(data.message).replace(/\r?\n/g, "<br/>");

  const content = `
    <div style="text-align: center; margin-bottom: 22px;">
      <div style="display: inline-block; background-color: #fdf2f8; color: #be185d; border: 1px solid #fce7f3; font-size: 12px; font-weight: 700; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">
        Customer Inquiry
      </div>
      <h2 style="font-family: Georgia, serif; color: #831843; font-size: 22px; margin: 0 0 6px;">
        New Contact Form Message
      </h2>
      <p style="color: #64748b; font-size: 14px; margin: 0;">
        Submitted via the Occasions website contact page.
      </p>
    </div>

    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden; margin-bottom: 20px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="width: 100%; font-size: 14px;">
        <tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #64748b; width: 125px; border-bottom: 1px solid #e2e8f0;">Name:</td>
          <td style="padding: 12px 16px; color: #0f172a; font-weight: 700; border-bottom: 1px solid #e2e8f0;">${safeName}</td>
        </tr>
        <tr style="background-color: #ffffff;">
          <td style="padding: 12px 16px; font-weight: 600; color: #64748b; border-bottom: 1px solid #e2e8f0;">Email:</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0;">
            <a href="mailto:${encodeURIComponent(data.email)}" style="color: #be185d; text-decoration: none; font-weight: 600;">${safeEmail}</a>
          </td>
        </tr>
        ${
          safePhone
            ? `<tr>
          <td style="padding: 12px 16px; font-weight: 600; color: #64748b; border-bottom: 1px solid #e2e8f0;">Phone:</td>
          <td style="padding: 12px 16px; border-bottom: 1px solid #e2e8f0;">
            <a href="tel:${safePhone}" style="color: #0f172a; text-decoration: none; font-weight: 600;">${safePhone}</a>
          </td>
        </tr>`
            : ""
        }
        <tr style="background-color: ${safePhone ? "#ffffff" : "#f8fafc"};">
          <td style="padding: 12px 16px; font-weight: 600; color: #64748b;">Subject:</td>
          <td style="padding: 12px 16px; color: #0f172a;">${safeSubject}</td>
        </tr>
      </table>
    </div>

    <div style="background-color: #fdf2f8; border-left: 4px solid #be185d; padding: 16px 18px; margin: 20px 0 26px; border-radius: 6px;">
      <div style="margin: 0 0 8px 0; color: #831843; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em;">Message:</div>
      <div style="margin: 0; color: #1e293b; line-height: 1.65; font-size: 14px;">${safeMessage}</div>
    </div>

    <div style="text-align: center; margin: 24px 0 8px;">
      <a href="mailto:${encodeURIComponent(data.email)}?subject=${encodeURIComponent(`Re: ${inquirySubject}`)}" 
         style="display: inline-block; background: linear-gradient(135deg, #be185d 0%, #831843 100%); color: #ffffff; padding: 12px 28px; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 14px;">
        Reply to ${safeName}
      </a>
    </div>
  `;

  return emailLayout({
    title: `[Contact Inquiry] ${data.name} - ${inquirySubject}`,
    preheader: `New message from ${data.name} (${data.email}): ${inquirySubject}`,
    content,
  });
}
