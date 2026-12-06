export interface FestiveEmailData {
  campaignName: string;
  festivalType: string;
  emailSubject: string;
  emailHeading: string;
  emailContent: string;
  bannerImage?: string | null;
  discountPercentage?: number | null;
  couponCode?: string | null;
  ctaText?: string | null;
  ctaUrl?: string | null;
  subscriberEmail?: string;
  unsubscribeUrl?: string;
}

/**
 * Returns festival-specific accent colors and gradients for high-end email styling
 */
function getFestivalTheme(festivalType: string) {
  const norm = (festivalType || "").toLowerCase();

  if (norm.includes("valentine")) {
    return {
      primaryColor: "#E11D48",
      secondaryColor: "#BE185D",
      headerBg: "#881337",
      accentBg: "#FFF1F2",
      badgeColor: "#F43F5E",
      themeName: "Valentine's Special",
    };
  }

  if (norm.includes("black friday") || norm.includes("new year")) {
    return {
      primaryColor: "#D97706",
      secondaryColor: "#B45309",
      headerBg: "#09090B",
      accentBg: "#18181B",
      textColor: "#F4F4F5",
      isDarkHero: true,
      badgeColor: "#F59E0B",
      themeName: "Exclusive Celebration",
    };
  }

  if (norm.includes("christmas")) {
    return {
      primaryColor: "#DC2626",
      secondaryColor: "#15803D",
      headerBg: "#7F1D1D",
      accentBg: "#FEF2F2",
      badgeColor: "#16A34A",
      themeName: "Merry Christmas",
    };
  }

  if (norm.includes("onam") || norm.includes("vishu")) {
    return {
      primaryColor: "#D97706",
      secondaryColor: "#047857",
      headerBg: "#78350F",
      accentBg: "#FFFBEB",
      badgeColor: "#059669",
      themeName: "Festive Kerala Special",
    };
  }

  // Default Luxury Occasions Palette
  return {
    primaryColor: "#BE185D",
    secondaryColor: "#831843",
    headerBg: "#500724",
    accentBg: "#FDF2F8",
    badgeColor: "#DB2777",
    themeName: "Special Celebration",
  };
}

/**
 * Generates responsive, FlowerAura-inspired HTML promotional email markup
 */
export function generateFestiveEmailHtml(data: FestiveEmailData): string {
  const theme = getFestivalTheme(data.festivalType);
  const siteUrl = "https://occasionswithflowers.com";
  const ctaText = data.ctaText?.trim() || "Shop Festive Collection";
  const ctaUrl = data.ctaUrl?.trim() || siteUrl;
  const logoUrl =
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1796575752/occasions/branding/stylized-pink-gradient-rose-icon-750188.png";

  const defaultUnsubscribeUrl = data.unsubscribeUrl || `${siteUrl}/unsubscribe`;

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.emailSubject}</title>
  <!--[if mso]>
  <style type="text/css">
    body, table, td, a { font-family: Arial, Helvetica, sans-serif !important; }
  </style>
  <![endif]-->
</head>
<body style="margin: 0; padding: 0; background-color: #F8FAFC; -webkit-text-size-adjust: 100%; -ms-text-size-adjust: 100%; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #1E293B;">
  <center style="width: 100%; background-color: #F8FAFC; padding: 24px 0;">
    <!-- Container -->
    <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="max-width: 620px; margin: 0 auto; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #E2E8F0;">
      
      <!-- Top Brand Header -->
      <tr>
        <td style="background-color: ${theme.headerBg}; padding: 20px 28px; text-align: center;">
          <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td align="center">
                <a href="${siteUrl}" target="_blank" style="text-decoration: none; display: inline-block;">
                  <img src="${logoUrl}" alt="Occasions" width="46" height="46" style="vertical-align: middle; border: 0; border-radius: 50%; background-color: #FFFFFF; padding: 4px;" />
                </a>
                <div style="color: #FFFFFF; font-size: 20px; font-weight: 700; letter-spacing: 0.02em; margin-top: 8px; text-transform: uppercase;">
                  Occasions With Flowers
                </div>
                <div style="color: rgba(255, 255, 255, 0.75); font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; margin-top: 2px;">
                  Calicut's Premier Florist &amp; Celebration Atelier
                </div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      ${
        data.bannerImage
          ? `
      <!-- Promotional Banner Image -->
      <tr>
        <td style="padding: 0; line-height: 0; background-color: #000000; text-align: center;">
          <a href="${ctaUrl}" target="_blank" style="text-decoration: none; display: block;">
            <img src="${data.bannerImage}" alt="${data.emailHeading || data.campaignName}" width="620" style="width: 100%; max-width: 620px; height: auto; display: block; border: 0;" />
          </a>
        </td>
      </tr>
      `
          : ""
      }

      <!-- Main Promotional Body Content -->
      <tr>
        <td style="padding: 36px 32px 24px; text-align: center;">
          <!-- Festive Category Pill -->
          <div style="display: inline-block; background-color: ${theme.accentBg}; color: ${theme.secondaryColor}; padding: 6px 16px; border-radius: 50px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 18px; border: 1px solid rgba(190, 24, 93, 0.15);">
            ✦ ${data.festivalType || "Festive Offer"} ✦
          </div>

          <!-- Email Heading -->
          <h1 style="color: #0F172A; font-size: 26px; line-height: 1.35; font-weight: 800; margin: 0 0 16px; letter-spacing: -0.02em;">
            ${data.emailHeading}
          </h1>

          <!-- Promotional Description -->
          <div style="color: #475569; font-size: 15px; line-height: 1.7; margin: 0 auto 28px; max-width: 520px; white-space: pre-line;">
            ${data.emailContent}
          </div>

          ${
            data.couponCode || data.discountPercentage
              ? `
          <!-- Coupon & Discount Highlight Box -->
          <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 0 auto 30px; max-width: 480px; background-color: #FFFDF9; border: 2px dashed ${theme.primaryColor}; border-radius: 12px; padding: 18px 24px;">
            <tr>
              <td align="center">
                ${
                  data.discountPercentage
                    ? `<div style="color: ${theme.primaryColor}; font-size: 24px; font-weight: 800; margin-bottom: 4px;">
                        FLAT ${data.discountPercentage}% OFF
                       </div>`
                    : ""
                }
                <div style="color: #64748B; font-size: 13px; margin-bottom: 10px;">
                  Use promo coupon at checkout to claim:
                </div>
                ${
                  data.couponCode
                    ? `<div style="display: inline-block; background-color: #FFFFFF; border: 1px solid #CBD5E1; color: #0F172A; font-family: monospace, Courier, sans-serif; font-size: 18px; font-weight: 700; letter-spacing: 0.12em; padding: 8px 20px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                        ${data.couponCode}
                       </div>`
                    : ""
                }
              </td>
            </tr>
          </table>
          `
              : ""
          }

          <!-- Call to Action Button -->
          <table role="presentation" border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto 20px;">
            <tr>
              <td align="center" style="border-radius: 50px; background-color: ${theme.primaryColor}; box-shadow: 0 6px 18px rgba(190, 24, 93, 0.35);">
                <a href="${ctaUrl}" target="_blank" style="font-size: 15px; font-weight: 700; color: #FFFFFF; text-decoration: none; padding: 14px 36px; display: inline-block; border-radius: 50px; letter-spacing: 0.03em;">
                  ${ctaText} &nbsp;→
                </a>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Service Highlights / Trust Badges -->
      <tr>
        <td style="padding: 20px 28px; background-color: #F8FAFC; border-top: 1px solid #F1F5F9; border-bottom: 1px solid #F1F5F9;">
          <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
            <tr>
              <td align="center" width="33.3%" style="padding: 8px 6px;">
                <div style="font-size: 18px; line-height: 1;">🌸</div>
                <div style="font-size: 12px; font-weight: 700; color: #334155; margin-top: 4px;">100% Fresh Blooms</div>
                <div style="font-size: 11px; color: #94A3B8;">Farm Sourced</div>
              </td>
              <td align="center" width="33.3%" style="padding: 8px 6px;">
                <div style="font-size: 18px; line-height: 1;">🎂</div>
                <div style="font-size: 12px; font-weight: 700; color: #334155; margin-top: 4px;">Handcrafted Treats</div>
                <div style="font-size: 11px; color: #94A3B8;">Cakes &amp; Chocolates</div>
              </td>
              <td align="center" width="33.3%" style="padding: 8px 6px;">
                <div style="font-size: 18px; line-height: 1;">🚚</div>
                <div style="font-size: 12px; font-weight: 700; color: #334155; margin-top: 4px;">Express Delivery</div>
                <div style="font-size: 11px; color: #94A3B8;">Across Calicut</div>
              </td>
            </tr>
          </table>
        </td>
      </tr>

      <!-- Footer & Unsubscribe -->
      <tr>
        <td style="padding: 30px 28px; background-color: #FFFFFF; text-align: center;">
          <div style="color: #64748B; font-size: 13px; line-height: 1.6; margin-bottom: 12px;">
            Questions or custom order inquiries? We're here to help!<br/>
            Call or WhatsApp: <a href="tel:+918606464700" style="color: ${theme.primaryColor}; text-decoration: none; font-weight: 600;">+91 86064 64700</a>
          </div>

          <div style="color: #94A3B8; font-size: 11.5px; line-height: 1.6; margin-bottom: 16px;">
            Occasions Florist &amp; Event Decor<br/>
            Near CH Flyover, Kannur Road, Vandipetta, Nadakkavu, Calicut, Kerala 673011
          </div>

          <div style="border-top: 1px solid #F1F5F9; padding-top: 16px; color: #94A3B8; font-size: 11.5px;">
            You are receiving this email because you subscribed to festive updates at <a href="${siteUrl}" target="_blank" style="color: #64748B; text-decoration: underline;">occasionswithflowers.com</a>.<br/>
            No longer wish to receive promotional offers?
            <br/>
            <a href="${defaultUnsubscribeUrl}" target="_blank" style="color: #BE185D; text-decoration: underline; font-weight: 600; display: inline-block; margin-top: 6px;">
              Unsubscribe from this list
            </a>
          </div>
        </td>
      </tr>

    </table>
  </center>
</body>
</html>
  `.trim();
}
