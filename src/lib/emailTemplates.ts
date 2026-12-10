/**
 * Occasions E-Commerce Website - HTML Email Templates
 * Responsive, brand-aligned email templates designed for high deliverability.
 * Style: Elegant floral theme, soft pink (#FDF2F8), rich rose (#BE185D), burgundy (#831843).
 */

const LOGO_URL =
  "https://res.cloudinary.com/hm2hbrdd/image/upload/v1796575752/occasions/branding/stylized-pink-gradient-rose-icon-750188.png";
const STORE_NAME = "Occasions";
const STORE_URL = "https://occasionswithflowers.com";
const SUPPORT_EMAIL = "occassions.flowers@gmail.com";
const STORE_PHONE = "+91 86064 64700";
const STORE_ADDRESS = "Near Y.M.C.A Junction, Opp. Seiken Chambers, Kannur Road, (Calicut -1) 673001";

/**
 * Standard Email Shell with Header, Footer, and Responsive Container
 */
function emailLayout({
  title,
  preheader,
  content,
  logoUrl,
}: {
  title: string;
  preheader?: string;
  content: string;
  logoUrl?: string;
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
                      <img src="${logoUrl || LOGO_URL}" alt="${STORE_NAME}" width="54" height="54" style="width: 54px; height: 54px; border-radius: 50%; background: #ffffff; padding: 4px; box-shadow: 0 2px 8px rgba(0,0,0,0.15); margin: 0 auto 10px;" />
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
  customization?: {
    cakeMessage?: string | null;
    cakeColor?: string | null;
    additionalInstructions?: string | null;
    otherOptions?: string[];
  };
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
  orderStatus?: string;
  paymentVerification?: {
    status?: string;
    verifiedAt?: string;
    amount?: number;
    currency?: string;
    source?: string;
  };
  senderAddress?: string;
  deliveryAddress?: {
    receiverEmail?: string;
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
    deliveryDistanceKm?: number | string;
    deliveryInstructions?: string;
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
  const addressParts = [d.houseBuilding, d.street, d.landmark, d.city, d.state]
    .filter(Boolean)
    .join(", ");
  const fullAddress = d.pinCode
    ? addressParts
      ? `${addressParts} - ${d.pinCode}`
      : `Pincode: ${d.pinCode}`
    : addressParts;

  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="display: inline-block; background-color: #fdf2f8; color: #be185d; border: 1px solid #fce7f3; font-size: 12px; font-weight: 700; padding: 4px 14px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 8px;">
        Order Confirmed
      </div>
      <h2 style="font-family: Georgia, serif; color: #831843; font-size: 24px; margin: 0 0 8px;">
        Thank You for Choosing Occasions!
      </h2>
      <p style="color: #475569; font-size: 14.5px; line-height: 1.6; margin: 0;">
        Dear <strong>${escapeHtml(data.customerName)}</strong>, thank you for placing your order with <strong>Occasions</strong>! Our floral artisans are preparing your order with fresh blooms and utmost care.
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
            Payment: <span style="display: inline-block; padding: 2px 8px; border-radius: 6px; font-weight: 700; font-size: 11px; text-transform: uppercase; ${isPaid ? "background: #dcfce7; color: #15803d;" : "background: #fef9c3; color: #854d0e;"}">${isPaid ? "PAID" : "CASH ON DELIVERY"}</span>
          </td>
        </tr>
        ${
          data.paymentId
            ? `<tr>
          <td colspan="2" style="padding-top: 6px; font-size: 12px; color: #6b21a8;">
            Transaction ID: <code style="background: #ffffff; padding: 1px 6px; border-radius: 4px; border: 1px solid #e9d5ff; color: #581c87;">${escapeHtml(data.paymentId)}</code>
          </td>
        </tr>`
            : ""
        }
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
          <td style="padding: 10px 0 0; border-top: 1.5px solid #cbd5e1; font-size: 16px; color: #831843; font-weight: 700;">Total Amount</td>
          <td align="right" style="padding: 10px 0 0; border-top: 1.5px solid #cbd5e1; font-size: 19px; color: #be185d; font-weight: 800;">${formatPrice(data.finalAmount)}</td>
        </tr>
      </table>
    </div>

    <!-- Delivery & Recipient Details -->
    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 18px 20px; margin-bottom: 24px;">
      <h3 style="color: #831843; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 10px;">
        Delivery Information
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #334155; line-height: 1.6;">
        <tr>
          <td style="width: 130px; color: #64748b; font-weight: 600;">Recipient:</td>
          <td><strong>${escapeHtml(d.receiverName || data.customerName)}</strong> ${d.receiverMobile ? `(${escapeHtml(d.receiverMobile)})` : ""}</td>
        </tr>
        ${
          fullAddress
            ? `<tr>
          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-top: 4px;">Delivery Address:</td>
          <td style="padding-top: 4px;">${escapeHtml(fullAddress)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Delivery Date:</td>
          <td style="padding-top: 4px;"><strong>${escapeHtml(d.deliveryDate || "Standard Same-Day / Next Available")}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Delivery Time:</td>
          <td style="padding-top: 4px;"><strong>${escapeHtml(d.deliveryTime || "Standard Delivery Slot")}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Payment Method:</td>
          <td style="padding-top: 4px;">${escapeHtml(data.paymentMethod)}</td>
        </tr>
      </table>
    </div>

    <!-- Thank-You Note -->
    <div style="background-color: #fdf2f8; border: 1px solid #fce7f3; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px; text-align: center;">
      <p style="margin: 0; font-size: 13.5px; color: #831843; line-height: 1.6;">
        Thank you once again for trusting <strong>Occasions</strong> with your special moments. We look forward to brightening your day!
      </p>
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
  const paymentStatusLabel = isPaid
    ? "Paid"
    : data.paymentStatus === "failed"
    ? "Failed"
    : "Pending";
  const itemsHtml = data.items
    .map(
      (it) => {
        const customizationRows = [
          it.customization?.cakeMessage
            ? `<div style="font-size: 12px; color: #92400e; margin-top: 3px;">Cake Message: ${escapeHtml(it.customization.cakeMessage)}</div>`
            : "",
          it.customization?.cakeColor
            ? `<div style="font-size: 12px; color: #475569; margin-top: 2px;">Cake Colour: ${escapeHtml(it.customization.cakeColor)}</div>`
            : "",
          it.customization?.additionalInstructions
            ? `<div style="font-size: 12px; color: #475569; margin-top: 2px;">Instructions: ${escapeHtml(it.customization.additionalInstructions)}</div>`
            : "",
          ...(it.customization?.otherOptions || []).map(
            (option) => `<div style="font-size: 12px; color: #475569; margin-top: 2px;">${escapeHtml(option)}</div>`
          ),
        ].join("");

        return `
    <tr>
      <td style="padding: 9px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #0f172a;">
        <strong>${escapeHtml(it.name)}</strong>
        ${customizationRows}
      </td>
      <td align="right" style="padding: 9px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #475569;">
        ${formatPrice(it.price)}
      </td>
      <td align="center" style="padding: 9px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; color: #475569;">
        &times;${it.quantity}
      </td>
      <td align="right" style="padding: 9px 10px; border-bottom: 1px solid #f1f5f9; font-size: 13.5px; font-weight: 700; color: #0f172a;">
        ${formatPrice(it.subtotal)}
      </td>
    </tr>
  `;
      }
    )
    .join("");

  const d = data.deliveryAddress || {};
  const completeAddress = [d.houseBuilding, d.street, d.landmark, d.city, d.state]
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

    <!-- Customer & Payment Details -->
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
      <h3 style="font-size: 13px; text-transform: uppercase; color: #475569; margin: 0 0 10px; font-weight: 700;">
        Customer &amp; Payment Details
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #1e293b; line-height: 1.6;">
        <tr>
          <td style="width: 135px; color: #64748b;">Customer Name:</td>
          <td><strong>${escapeHtml(data.customerName)}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b;">Mobile Number:</td>
          <td><a href="tel:${escapeHtml(data.customerPhone || "")}" style="color: #be185d; text-decoration: none; font-weight: 600;">${escapeHtml(data.customerPhone || "N/A")}</a></td>
        </tr>
        <tr>
          <td style="color: #64748b;">Customer Email:</td>
          <td>${
            data.customerEmail
              ? `<a href="mailto:${escapeHtml(data.customerEmail)}" style="color: #be185d; text-decoration: none;">${escapeHtml(data.customerEmail)}</a>`
              : "N/A"
          }</td>
        </tr>
        <tr>
          <td style="color: #64748b; padding-top: 4px;">Payment Method:</td>
          <td style="padding-top: 4px;"><strong>${escapeHtml(data.paymentMethod)}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b; padding-top: 4px;">Payment Status:</td>
          <td style="padding-top: 4px;"><strong style="color: ${isPaid ? "#15803d" : "#b45309"};">${escapeHtml(paymentStatusLabel)}</strong>${
    data.paymentId ? ` (<code style="font-size: 12px;">${escapeHtml(data.paymentId)}</code>)` : ""
  }</td>
        </tr>
        ${
          data.paymentVerification?.status === "verified"
            ? `<tr>
          <td style="color: #64748b; padding-top: 4px;">Server Verification:</td>
          <td style="padding-top: 4px;"><strong style="color: #15803d;">Verified</strong> — ${formatPrice(data.paymentVerification.amount)} ${escapeHtml(data.paymentVerification.currency || "INR")}${data.paymentVerification.verifiedAt ? ` at ${escapeHtml(data.paymentVerification.verifiedAt)}` : ""}${data.paymentVerification.source ? ` via ${escapeHtml(data.paymentVerification.source)}` : ""}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="color: #64748b; padding-top: 4px;">Order Status:</td>
          <td style="padding-top: 4px;">${escapeHtml(data.orderStatus || "confirmed")} · Created ${escapeHtml(data.createdAt || "N/A")}</td>
        </tr>
        ${
          data.senderAddress
            ? `<tr>
          <td style="color: #64748b; padding-top: 4px;">Sender Address:</td>
          <td style="padding-top: 4px;">${escapeHtml(data.senderAddress)}</td>
        </tr>`
            : ""
        }
      </table>
    </div>

    <!-- Delivery Destination -->
    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 16px; margin-bottom: 20px;">
      <h3 style="font-size: 13px; text-transform: uppercase; color: #475569; margin: 0 0 10px; font-weight: 700;">
        Delivery Details
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #1e293b; line-height: 1.6;">
        <tr>
          <td style="width: 135px; color: #64748b;">Recipient:</td>
          <td><strong>${escapeHtml(d.receiverName || data.customerName)}</strong> ${d.receiverMobile ? `(${escapeHtml(d.receiverMobile)})` : ""}</td>
        </tr>
        <tr>
          <td style="color: #64748b; vertical-align: top;">Delivery Address:</td>
          <td>${escapeHtml(completeAddress || "N/A")}</td>
        </tr>
        <tr>
          <td style="color: #64748b;">Pincode:</td>
          <td><strong>${escapeHtml(d.pinCode || "N/A")}</strong></td>
        </tr>
        ${
          d.receiverEmail
            ? `<tr><td style="color: #64748b;">Recipient Email:</td><td>${escapeHtml(d.receiverEmail)}</td></tr>`
            : ""
        }
        <tr>
          <td style="color: #64748b;">Delivery Date:</td>
          <td><strong style="color: #be185d;">${escapeHtml(d.deliveryDate || "ASAP")}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b;">Delivery Time:</td>
          <td><strong>${escapeHtml(d.deliveryTime || "Standard Slot")}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b;">Delivery Distance:</td>
          <td>${d.deliveryDistanceKm !== undefined ? `${escapeHtml(String(d.deliveryDistanceKm))} km` : "N/A"}</td>
        </tr>
        <tr>
          <td style="color: #64748b;">Delivery Charge:</td>
          <td>${formatPrice(data.deliveryCharge)}</td>
        </tr>
        ${
          d.deliveryInstructions
            ? `<tr><td style="color: #64748b;">Delivery Instructions:</td><td>${escapeHtml(d.deliveryInstructions)}</td></tr>`
            : ""
        }
        ${
          data.notes
            ? `<tr>
          <td style="color: #64748b; vertical-align: top;">Order Notes:</td>
          <td style="color: #d97706; font-style: italic;">${escapeHtml(data.notes)}</td>
        </tr>`
            : ""
        }
      </table>
    </div>

    <!-- Ordered Items -->
    <div style="margin-bottom: 20px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border: 1px solid #f1f5f9; border-radius: 10px; overflow: hidden;">
        <thead>
          <tr style="background-color: #f8fafc;">
            <th align="left" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Product</th>
            <th align="right" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Price</th>
            <th align="center" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Qty</th>
            <th align="right" style="padding: 8px 10px; font-size: 12px; color: #475569; text-transform: uppercase;">Subtotal</th>
          </tr>
        </thead>
        <tbody>
          ${itemsHtml}
        </tbody>
      </table>
    </div>

    <!-- Totals Breakdown -->
    <div style="background-color: #fdf2f8; border: 1.5px solid #fce7f3; border-radius: 12px; padding: 14px 18px; margin-bottom: 26px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #831843;">
        <tr>
          <td style="padding: 3px 0;">Subtotal</td>
          <td align="right" style="padding: 3px 0; font-weight: 600;">${formatPrice(data.subtotal)}</td>
        </tr>
        <tr>
          <td style="padding: 3px 0;">Delivery Charge</td>
          <td align="right" style="padding: 3px 0; font-weight: 600;">${data.deliveryCharge > 0 ? formatPrice(data.deliveryCharge) : "FREE"}</td>
        </tr>
        ${
          data.discount && data.discount > 0
            ? `<tr>
          <td style="padding: 3px 0; color: #15803d;">Discount</td>
          <td align="right" style="padding: 3px 0; color: #15803d; font-weight: 700;">-${formatPrice(data.discount)}</td>
        </tr>`
            : ""
        }
        <tr>
          <td style="padding: 10px 0 0; border-top: 1.5px solid #fbcfe8; font-size: 15px; font-weight: 700; color: #831843;">Total Order Amount</td>
          <td align="right" style="padding: 10px 0 0; border-top: 1.5px solid #fbcfe8; font-size: 20px; font-weight: 800; color: #be185d;">${formatPrice(data.finalAmount)}</td>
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

/**
 * Normalizes order status values (e.g. "Out for Delivery", "out-for-delivery", "preparing")
 */
export function normalizeOrderStatus(status?: string | null): string {
  const raw = String(status || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");
  if (raw === "outfordelivery") return "out_for_delivery";
  return raw;
}

export interface OrderStatusEmailMeta {
  normalizedStatus: string;
  label: string;
  subject: string;
  headline: string;
  message: string;
  badgeBg: string;
  badgeColor: string;
  badgeBorder: string;
}

/**
 * Returns tailored subject, heading, badge styling, and message for each order status
 */
export function getOrderStatusEmailMeta(orderId: string, status: string): OrderStatusEmailMeta {
  const cleanId = String(orderId || "").replace(/^#+/, "");
  const norm = normalizeOrderStatus(status);

  switch (norm) {
    case "pending":
    case "pending_payment":
      return {
        normalizedStatus: norm,
        label: norm === "pending_payment" ? "Awaiting Payment" : "Pending",
        subject: `Order Pending Confirmation: #${cleanId} - Occasions`,
        headline: "Your Order Status is Pending",
        message:
          "We have received your order and it is currently awaiting confirmation. We will notify you right away as soon as your order moves forward.",
        badgeBg: "#fef9c3",
        badgeColor: "#854d0e",
        badgeBorder: "#fde68a",
      };

    case "confirmed":
      return {
        normalizedStatus: "confirmed",
        label: "Confirmed",
        subject: `Order Confirmed: #${cleanId} - Occasions`,
        headline: "Your Order Has Been Confirmed!",
        message:
          "Great news! Your order has been confirmed by our Calicut studio team and queued for fresh floral preparation.",
        badgeBg: "#dbeafe",
        badgeColor: "#1e40af",
        badgeBorder: "#bfdbfe",
      };

    case "processing":
    case "preparing":
      return {
        normalizedStatus: norm,
        label: "Processing",
        subject: `Your Order #${cleanId} is Being Crafted - Occasions`,
        headline: "Your Flowers Are Being Prepared",
        message:
          "Our floral designers are currently crafting and inspecting your arrangement using today's freshest blooms to ensure everything looks extraordinary.",
        badgeBg: "#ede9fe",
        badgeColor: "#6d28d9",
        badgeBorder: "#ddd6fe",
      };

    case "shipped":
      return {
        normalizedStatus: "shipped",
        label: "Shipped",
        subject: `Your Order #${cleanId} Has Been Shipped - Occasions`,
        headline: "Your Order Has Been Dispatched",
        message:
          "Your Occasions order has been carefully packed and dispatched from our florist studio toward the delivery destination.",
        badgeBg: "#e0f2fe",
        badgeColor: "#0369a1",
        badgeBorder: "#bae6fd",
      };

    case "out_for_delivery":
      return {
        normalizedStatus: "out_for_delivery",
        label: "Out for Delivery",
        subject: `Your Order #${cleanId} is Out for Delivery! - Occasions`,
        headline: "Your Flowers Are On the Way!",
        message:
          "Our delivery executive is currently en route with your fresh Occasions order. Please ensure someone is available at the delivery address to receive it.",
        badgeBg: "#fdf2f8",
        badgeColor: "#be185d",
        badgeBorder: "#fbcfe8",
      };

    case "delivered":
      return {
        normalizedStatus: "delivered",
        label: "Delivered",
        subject: `Your Order #${cleanId} Has Been Delivered 🌸 - Occasions`,
        headline: "Delivered with Love from Occasions",
        message:
          "Your Occasions order has been successfully delivered! Thank you for letting us be part of your celebration — we hope our blooms brighten your day.",
        badgeBg: "#dcfce7",
        badgeColor: "#15803d",
        badgeBorder: "#bbf7d0",
      };

    case "cancelled":
      return {
        normalizedStatus: "cancelled",
        label: "Cancelled",
        subject: `Order Cancelled: #${cleanId} - Occasions`,
        headline: "Your Order Has Been Cancelled",
        message:
          "Your Occasions order has been cancelled. If a payment was captured online, any applicable refund will be processed to your original payment method within 3–5 business days. Please contact us if you need any assistance.",
        badgeBg: "#fee2e2",
        badgeColor: "#991b1b",
        badgeBorder: "#fecaca",
      };

    default: {
      const readable = norm.replace(/_/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()) || "Updated";
      return {
        normalizedStatus: norm || "updated",
        label: readable,
        subject: `Order Status Update (#${cleanId}): ${readable} - Occasions`,
        headline: `Your Order Status is Now ${readable}`,
        message: `There is a new update on your Occasions order #${cleanId}. Your latest order status is ${readable}.`,
        badgeBg: "#f1f5f9",
        badgeColor: "#334155",
        badgeBorder: "#cbd5e1",
      };
    }
  }
}

/**
 * 7. Customer Order Status Update Email Template
 */
export function customerOrderStatusUpdateHtml(
  data: OrderEmailData & { orderStatus: string }
): string {
  const cleanId = data.orderId.replace(/^#+/, "");
  const meta = getOrderStatusEmailMeta(cleanId, data.orderStatus);

  const itemsHtml = data.items
    .map(
      (item) => `
    <tr>
      <td style="padding: 11px 10px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #1e293b;">
        <strong style="color: #0f172a;">${escapeHtml(item.name)}</strong>
      </td>
      <td style="padding: 11px 10px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #475569; text-align: center;">
        &times;${item.quantity}
      </td>
      <td style="padding: 11px 10px; border-bottom: 1px solid #f1f5f9; font-size: 14px; color: #1e293b; text-align: right; font-weight: 600;">
        ${formatPrice(item.subtotal)}
      </td>
    </tr>
  `
    )
    .join("");

  const d = data.deliveryAddress || {};
  const addressParts = [d.houseBuilding, d.street, d.landmark, d.city, d.state]
    .filter(Boolean)
    .join(", ");
  const fullAddress = d.pinCode
    ? addressParts
      ? `${addressParts} - ${d.pinCode}`
      : `Pincode: ${d.pinCode}`
    : addressParts;

  const content = `
    <div style="text-align: center; margin-bottom: 24px;">
      <div style="display: inline-block; background-color: ${meta.badgeBg}; color: ${meta.badgeColor}; border: 1px solid ${meta.badgeBorder}; font-size: 12px; font-weight: 700; padding: 5px 16px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 10px;">
        Status: ${escapeHtml(meta.label)}
      </div>
      <h2 style="font-family: Georgia, serif; color: #831843; font-size: 24px; margin: 0 0 8px;">
        ${escapeHtml(meta.headline)}
      </h2>
      <p style="color: #475569; font-size: 14.5px; line-height: 1.6; margin: 0;">
        Dear <strong>${escapeHtml(data.customerName)}</strong>, ${escapeHtml(meta.message)}
      </p>
    </div>

    <!-- Order Status Summary Pill Box -->
    <div style="background-color: #fdf2f8; border: 1px solid #fce7f3; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="font-size: 13.5px; color: #831843;">
            Order ID: <strong style="font-family: monospace; font-size: 15px;">#${escapeHtml(cleanId)}</strong>
          </td>
          <td align="right" style="font-size: 13px; color: #831843;">
            Current Status: <span style="display: inline-block; padding: 3px 10px; border-radius: 6px; font-weight: 700; font-size: 11.5px; text-transform: uppercase; background: ${meta.badgeBg}; color: ${meta.badgeColor}; border: 1px solid ${meta.badgeBorder};">${escapeHtml(meta.label)}</span>
          </td>
        </tr>
      </table>
    </div>

    <!-- Ordered Items -->
    <div style="margin-bottom: 22px;">
      <h3 style="color: #831843; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 10px; border-bottom: 2px solid #fdf2f8; padding-bottom: 6px;">
        Order Summary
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

    <!-- Total Amount Box -->
    <div style="background-color: #f8fafc; border: 1px solid #e2e8f0; border-radius: 12px; padding: 14px 18px; margin-bottom: 24px;">
      <table width="100%" cellpadding="0" cellspacing="0" border="0">
        <tr>
          <td style="font-size: 15px; color: #831843; font-weight: 700;">Total Amount</td>
          <td align="right" style="font-size: 18px; color: #be185d; font-weight: 800;">${formatPrice(data.finalAmount)}</td>
        </tr>
      </table>
    </div>

    <!-- Delivery Details -->
    <div style="background-color: #fff; border: 1px solid #f1f5f9; border-radius: 12px; padding: 18px 20px; margin-bottom: 26px;">
      <h3 style="color: #831843; font-size: 14px; text-transform: uppercase; letter-spacing: 0.05em; margin: 0 0 10px;">
        Delivery Details
      </h3>
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #334155; line-height: 1.6;">
        <tr>
          <td style="width: 130px; color: #64748b; font-weight: 600;">Recipient:</td>
          <td><strong>${escapeHtml(d.receiverName || data.customerName)}</strong> ${d.receiverMobile ? `(${escapeHtml(d.receiverMobile)})` : ""}</td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; vertical-align: top; padding-top: 4px;">Delivery Address:</td>
          <td style="padding-top: 4px;">${escapeHtml(fullAddress || "Standard Delivery Address")}</td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Delivery Date:</td>
          <td style="padding-top: 4px;"><strong>${escapeHtml(d.deliveryDate || "Standard Same-Day / Next Available")}</strong></td>
        </tr>
        <tr>
          <td style="color: #64748b; font-weight: 600; padding-top: 4px;">Delivery Time:</td>
          <td style="padding-top: 4px;"><strong>${escapeHtml(d.deliveryTime || "Standard Delivery Slot")}</strong></td>
        </tr>
      </table>
    </div>

    <!-- Track Order CTA -->
    <div style="text-align: center; margin: 26px 0 10px;">
      <a href="${STORE_URL}/track-order?orderId=${encodeURIComponent(cleanId)}" 
         style="display: inline-block; background: linear-gradient(135deg, #be185d 0%, #831843 100%); color: #ffffff; padding: 13px 32px; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 14.5px; box-shadow: 0 4px 12px rgba(190, 24, 93, 0.25);">
        Track Your Order
      </a>
      <div style="margin-top: 14px; font-size: 13px; color: #64748b;">
        Questions about your delivery? Contact us at <a href="mailto:${SUPPORT_EMAIL}" style="color: #be185d; text-decoration: none; font-weight: 600;">${SUPPORT_EMAIL}</a>
      </div>
    </div>
  `;

  return emailLayout({
    title: meta.subject,
    preheader: `Order #${cleanId} status updated to ${meta.label}.`,
    content,
  });
}

/**
 * 6. Newsletter Welcome Email Template (pink, white & botanical green floral design)
 */
export function newsletterWelcomeHtml(data: {
  email: string;
  unsubscribeUrl?: string;
  logoUrl?: string;
}): string {
  const heroBouquetUrl =
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647380/occasions/products/flower-bouquet/flower-bouquet-rose-garden-bliss.png";
  const roseImgUrl =
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647423/occasions/products/general/rose.jpg";
  const basketImgUrl =
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647422/occasions/products/general/pastel-rose-wicker-basket.png";
  const sunflowerImgUrl =
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1794647425/occasions/products/general/sunflower.jpg";
  const unsubUrl = data.unsubscribeUrl || `${STORE_URL}/unsubscribe`;
  const shopUrl = `${STORE_URL}/flowers`;
  const headerLogo = data.logoUrl || LOGO_URL;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Welcome to Occassions! 🌸 Let's Make Every Moment Special</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td, a { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
  <style>
    body { margin: 0; padding: 0; background-color: #fdf2f8; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; -webkit-font-smoothing: antialiased; color: #1e293b; }
    table { border-collapse: collapse; }
    img { border: 0; outline: none; text-decoration: none; display: block; }
    @media only screen and (max-width: 600px) {
      .container { width: 100% !important; }
      .outer-pad { padding: 12px !important; }
      .content-cell { padding: 24px 18px !important; }
      .gallery-col { display: block !important; width: 100% !important; padding: 0 0 14px 0 !important; box-sizing: border-box !important; }
      .gallery-img { height: 180px !important; }
      .hero-heading { font-size: 22px !important; }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #fdf2f8;">
  <div style="display: none; max-height: 0px; overflow: hidden; font-size: 1px; line-height: 1px; color: #ffffff; opacity: 0;">
    Hello Flower Lover! Thank you for subscribing to Occassions – Do it with flowers.
  </div>

  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #fdf2f8; padding: 28px 12px 40px;" class="outer-pad">
    <tr>
      <td align="center">
        <!-- Main Card Container -->
        <table class="container" width="600" cellpadding="0" cellspacing="0" border="0" style="width: 600px; max-width: 600px; background-color: #ffffff; border-radius: 22px; overflow: hidden; box-shadow: 0 10px 30px rgba(190, 24, 93, 0.08); border: 1px solid #fbcfe8;">

          <!-- Top Brand Header (Pink & White with Green Accent Line) -->
          <tr>
            <td style="background: linear-gradient(135deg, #9d174d 0%, #db2777 100%); padding: 26px 24px 22px; text-align: center; border-bottom: 4px solid #16a34a;">
              <table width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td align="center">
                    <a href="${STORE_URL}" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${headerLogo}" alt="Occassions Rose Logo" width="58" height="58" style="width: 58px; height: 58px; border-radius: 50%; background-color: #ffffff; padding: 5px; box-shadow: 0 4px 12px rgba(0, 0, 0, 0.16); margin: 0 auto 10px;" />
                    </a>
                    <div style="font-family: Georgia, 'Times New Roman', serif; color: #ffffff; font-size: 27px; font-weight: 700; letter-spacing: 0.02em; margin: 0;">
                      Occassions
                    </div>
                    <div style="color: #fce7f3; font-size: 12px; letter-spacing: 0.12em; text-transform: uppercase; margin-top: 4px; font-weight: 600;">
                      Do it with flowers &bull; Calicut
                    </div>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Content Body -->
          <tr>
            <td class="content-cell" style="padding: 30px 28px 28px; background-color: #ffffff;">

              <!-- Hero Bouquet Banner -->
              <div style="border-radius: 18px; overflow: hidden; margin-bottom: 26px; border: 1px solid #fce7f3; background-color: #fdf2f8; box-shadow: 0 4px 14px rgba(131, 24, 67, 0.06);">
                <a href="${shopUrl}" target="_blank" style="display: block; text-decoration: none;">
                  <img src="${heroBouquetUrl}" alt="Handcrafted Fresh Bouquet from Occassions" width="544" style="width: 100%; max-width: 544px; max-height: 290px; object-fit: cover; display: block; border: 0;" />
                </a>
              </div>

              <!-- Welcome Heading & Copy -->
              <div style="text-align: center; margin-bottom: 28px;">
                <div style="display: inline-block; background-color: #dcfce7; color: #166534; border: 1px solid #bbf7d0; font-size: 11.5px; font-weight: 700; padding: 5px 15px; border-radius: 9999px; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 12px;">
                  Newsletter Welcome
                </div>
                <h1 class="hero-heading" style="font-family: Georgia, 'Times New Roman', serif; color: #831843; font-size: 25px; line-height: 1.3; margin: 0 0 14px; font-weight: 700;">
                  Welcome to Occassions &ndash; Do it with flowers!
                </h1>
                <p style="color: #be185d; font-size: 16px; font-weight: 700; margin: 0 0 10px;">
                  Hello Flower Lover!
                </p>
                <p style="color: #334155; font-size: 14.5px; line-height: 1.7; margin: 0 auto 12px; max-width: 490px;">
                  Thank you for subscribing to our newsletter. We&rsquo;re delighted to have you as part of our floral family!
                </p>
                <p style="color: #475569; font-size: 14.5px; line-height: 1.7; margin: 0 auto; max-width: 490px;">
                  At Occassions, we believe every moment becomes more beautiful with flowers. From elegant bouquets to beautiful floral arrangements, we&rsquo;re here to make your special moments memorable.
                </p>
              </div>

              <!-- 3 Floral Category Gallery Cards -->
              <div style="background-color: #fdf2f8; border: 1px solid #fbcfe8; border-radius: 18px; padding: 20px 14px 18px; margin-bottom: 24px;">
                <div style="text-align: center; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.1em; color: #be185d; margin-bottom: 14px;">
                  Our Signature Floral Categories
                </div>
                <table width="100%" cellpadding="0" cellspacing="0" border="0">
                  <tr>
                    <td class="gallery-col" width="33.33%" align="center" style="padding: 0 6px; vertical-align: top;">
                      <a href="${STORE_URL}/flower-bouquets" target="_blank" style="text-decoration: none; color: inherit; display: block; background-color: #ffffff; border-radius: 14px; padding: 8px; border: 1px solid #fce7f3;">
                        <img class="gallery-img" src="${roseImgUrl}" alt="Fresh Roses" width="152" height="114" style="width: 100%; height: 114px; object-fit: cover; border-radius: 10px; display: block;" />
                        <div style="font-size: 13px; font-weight: 700; color: #831843; margin-top: 9px;">Fresh Roses</div>
                        <div style="font-size: 11px; color: #166534; font-weight: 600; margin-top: 2px;">Elegant Bouquets</div>
                      </a>
                    </td>
                    <td class="gallery-col" width="33.33%" align="center" style="padding: 0 6px; vertical-align: top;">
                      <a href="${STORE_URL}/flower-baskets" target="_blank" style="text-decoration: none; color: inherit; display: block; background-color: #ffffff; border-radius: 14px; padding: 8px; border: 1px solid #fce7f3;">
                        <img class="gallery-img" src="${basketImgUrl}" alt="Flower Baskets" width="152" height="114" style="width: 100%; height: 114px; object-fit: cover; border-radius: 10px; display: block;" />
                        <div style="font-size: 13px; font-weight: 700; color: #831843; margin-top: 9px;">Flower Baskets</div>
                        <div style="font-size: 11px; color: #166534; font-weight: 600; margin-top: 2px;">Curated Hampers</div>
                      </a>
                    </td>
                    <td class="gallery-col" width="33.33%" align="center" style="padding: 0 6px; vertical-align: top;">
                      <a href="${shopUrl}" target="_blank" style="text-decoration: none; color: inherit; display: block; background-color: #ffffff; border-radius: 14px; padding: 8px; border: 1px solid #fce7f3;">
                        <img class="gallery-img" src="${sunflowerImgUrl}" alt="Sunflowers" width="152" height="114" style="width: 100%; height: 114px; object-fit: cover; border-radius: 10px; display: block;" />
                        <div style="font-size: 13px; font-weight: 700; color: #831843; margin-top: 9px;">Sunflowers</div>
                        <div style="font-size: 11px; color: #166534; font-weight: 600; margin-top: 2px;">Radiant Blooms</div>
                      </a>
                    </td>
                  </tr>
                </table>
              </div>

              <!-- What to Expect -->
              <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 16px; padding: 20px 22px; margin-bottom: 26px;">
                <h2 style="font-family: Georgia, 'Times New Roman', serif; color: #166534; font-size: 16px; margin: 0 0 12px; font-weight: 700;">
                  What to Expect From Our Newsletter
                </h2>
                <table width="100%" cellpadding="0" cellspacing="0" border="0" style="font-size: 13.5px; color: #334155; line-height: 1.75;">
                  <tr>
                    <td style="width: 24px; vertical-align: top; color: #16a34a; font-weight: 700;">&#10003;</td>
                    <td style="padding-bottom: 6px;"><strong>Latest flower collections</strong> &mdash; Fresh seasonal bouquets, roses, lilies, and luxury baskets.</td>
                  </tr>
                  <tr>
                    <td style="width: 24px; vertical-align: top; color: #16a34a; font-weight: 700;">&#10003;</td>
                    <td style="padding-bottom: 6px;"><strong>Special occasion decorations</strong> &mdash; Wedding, stage, church, and celebration floral styling.</td>
                  </tr>
                  <tr>
                    <td style="width: 24px; vertical-align: top; color: #16a34a; font-weight: 700;">&#10003;</td>
                    <td style="padding-bottom: 6px;"><strong>Seasonal offers</strong> &mdash; Exclusive festive deals and handpicked gift combos.</td>
                  </tr>
                  <tr>
                    <td style="width: 24px; vertical-align: top; color: #16a34a; font-weight: 700;">&#10003;</td>
                    <td><strong>New arrivals and updates</strong> &mdash; Be the first to discover our newest floral creations.</td>
                  </tr>
                </table>
              </div>

              <!-- Prominent Call-to-Action Button -->
              <div style="text-align: center; margin: 26px 0 8px;">
                <a href="${shopUrl}" target="_blank"
                   style="display: inline-block; background: linear-gradient(135deg, #be185d 0%, #9d174d 100%); color: #ffffff; padding: 14px 36px; border-radius: 9999px; text-decoration: none; font-weight: 700; font-size: 15px; letter-spacing: 0.02em; box-shadow: 0 6px 16px rgba(190, 24, 93, 0.25);">
                  Explore Our Collections
                </a>
              </div>

            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color: #fdf2f8; padding: 24px 26px; border-top: 1px solid #fbcfe8; text-align: center;">
              <div style="font-family: Georgia, 'Times New Roman', serif; font-size: 15px; font-weight: 700; color: #831843; margin-bottom: 8px;">
                Occassions &ndash; Do it with flowers.
              </div>
              <div style="font-size: 12.5px; color: #475569; line-height: 1.7; margin-bottom: 10px;">
                Contact: <a href="mailto:occassions.flowers@gmail.com" style="color: #be185d; text-decoration: none; font-weight: 600;">occassions.flowers@gmail.com</a>
                &nbsp;&bull;&nbsp;
                <a href="${STORE_URL}" target="_blank" style="color: #166534; text-decoration: none; font-weight: 600;">occasionswithflowers.com</a>
              </div>
              <div style="font-size: 11.5px; color: #64748b; border-top: 1px dashed #fbcfe8; padding-top: 12px; line-height: 1.6;">
                Subscribed with ${escapeHtml(data.email)}. Prefer fewer emails?
                <a href="${unsubUrl}" target="_blank" style="color: #be185d; text-decoration: underline; font-weight: 600;">Unsubscribe</a>
              </div>
            </td>
          </tr>

        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}
