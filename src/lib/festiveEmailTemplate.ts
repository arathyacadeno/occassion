export type FestiveEmailThemeKey =
  | "clean-white"
  | "plain-minimal"
  | "occasions-pink"
  | "floral-green"
  | "festive-gold"
  | "auto";

export const EMAIL_THEME_OPTIONS: {
  value: FestiveEmailThemeKey;
  label: string;
  description: string;
  swatch: string;
}[] = [
  {
    value: "clean-white",
    label: "Clean White (No Dark Header)",
    description: "Pure white header & banner background with soft Occasions rose accent",
    swatch: "#FFFFFF",
  },
  {
    value: "plain-minimal",
    label: "Plain Minimal (Color-Free)",
    description: "Clean black-on-white typography with neutral slate accents & zero heavy color",
    swatch: "#F3F4F6",
  },
  {
    value: "occasions-pink",
    label: "Occasions Pink & White",
    description: "Signature rose-pink header with crisp white banner & blush highlights",
    swatch: "#BE185D",
  },
  {
    value: "floral-green",
    label: "Pink, White & Botanical Green",
    description: "Crisp white header with green botanical border & floral accents",
    swatch: "#16A34A",
  },
  {
    value: "festive-gold",
    label: "Warm Cream & Festive Gold",
    description: "Champagne cream header with warm gold borders & white banner background",
    swatch: "#FEF3C7",
  },
  {
    value: "auto",
    label: "Auto Festival Palette (Light)",
    description: "Automatically matches the festival using bright, clean tones (no black)",
    swatch: "#FCE7F3",
  },
];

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
  emailTheme?: string | null;
  bannerBg?: string | null;
  offerStartDate?: string | null;
  offerEndDate?: string | null;
  storeName?: string | null;
  storeAddress?: string | null;
  storePhone?: string | null;
  subscriberEmail?: string;
  unsubscribeUrl?: string;
}

export function formatOfferDateLabel(dateStr?: string | null): string {
  if (!dateStr || !String(dateStr).trim()) return "";
  const raw = String(dateStr).trim();
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(raw)
    ? new Date(`${raw}T12:00:00+05:30`)
    : new Date(raw);
  if (isNaN(parsed.getTime())) return raw;
  return parsed.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

export function formatOfferDateRange(start?: string | null, end?: string | null): string {
  const s = formatOfferDateLabel(start);
  const e = formatOfferDateLabel(end);
  if (s && e) return `Valid from ${s} to ${e}`;
  if (s) return `Offer starts ${s}`;
  if (e) return `Valid until ${e}`;
  return "";
}

interface ResolvedEmailTheme {
  primaryColor: string;
  secondaryColor: string;
  headerBg: string;
  headerTextColor: string;
  headerSubColor: string;
  headerBorderBottom: string;
  accentBg: string;
  pillBorder: string;
  themeName: string;
}

/**
 * Resolves the email color palette cleanly with NO forced black backgrounds.
 */
function resolveEmailTheme(festivalType: string, emailTheme?: string | null): ResolvedEmailTheme {
  const mode = (emailTheme || "clean-white").toLowerCase().trim();

  if (mode === "clean-white") {
    return {
      primaryColor: "#BE185D",
      secondaryColor: "#831843",
      headerBg: "#FFFFFF",
      headerTextColor: "#831843",
      headerSubColor: "#64748B",
      headerBorderBottom: "1px solid #FBCFE8",
      accentBg: "#FDF2F8",
      pillBorder: "rgba(190, 24, 93, 0.2)",
      themeName: "Clean White",
    };
  }

  if (mode === "plain-minimal") {
    return {
      primaryColor: "#1E293B",
      secondaryColor: "#334155",
      headerBg: "#FFFFFF",
      headerTextColor: "#0F172A",
      headerSubColor: "#64748B",
      headerBorderBottom: "1px solid #E2E8F0",
      accentBg: "#F8FAFC",
      pillBorder: "#CBD5E1",
      themeName: "Plain Minimal",
    };
  }

  if (mode === "floral-green") {
    return {
      primaryColor: "#BE185D",
      secondaryColor: "#166534",
      headerBg: "#FFFFFF",
      headerTextColor: "#831843",
      headerSubColor: "#166534",
      headerBorderBottom: "3px solid #16A34A",
      accentBg: "#F0FDF4",
      pillBorder: "#BBF7D0",
      themeName: "Botanical Green",
    };
  }

  if (mode === "festive-gold") {
    return {
      primaryColor: "#B45309",
      secondaryColor: "#78350F",
      headerBg: "#FFFBEB",
      headerTextColor: "#78350F",
      headerSubColor: "#92400E",
      headerBorderBottom: "1px solid #FDE68A",
      accentBg: "#FEF3C7",
      pillBorder: "#FCD34D",
      themeName: "Festive Cream & Gold",
    };
  }

  if (mode === "occasions-pink") {
    return {
      primaryColor: "#BE185D",
      secondaryColor: "#831843",
      headerBg: "#BE185D",
      headerTextColor: "#FFFFFF",
      headerSubColor: "rgba(255, 255, 255, 0.85)",
      headerBorderBottom: "1px solid #9D174D",
      accentBg: "#FDF2F8",
      pillBorder: "rgba(190, 24, 93, 0.2)",
      themeName: "Occasions Pink",
    };
  }

  // Auto festival theme (always bright/light — never black)
  const norm = (festivalType || "").toLowerCase();

  if (norm.includes("valentine")) {
    return {
      primaryColor: "#E11D48",
      secondaryColor: "#BE185D",
      headerBg: "#FFF1F2",
      headerTextColor: "#881337",
      headerSubColor: "#BE185D",
      headerBorderBottom: "1px solid #FECDD3",
      accentBg: "#FFF1F2",
      pillBorder: "#FECDD3",
      themeName: "Valentine's Special",
    };
  }

  if (norm.includes("black friday") || norm.includes("new year")) {
    return {
      primaryColor: "#B45309",
      secondaryColor: "#78350F",
      headerBg: "#FFFBEB",
      headerTextColor: "#78350F",
      headerSubColor: "#92400E",
      headerBorderBottom: "1px solid #FDE68A",
      accentBg: "#FEF3C7",
      pillBorder: "#FDE68A",
      themeName: "Exclusive Celebration",
    };
  }

  if (norm.includes("christmas")) {
    return {
      primaryColor: "#DC2626",
      secondaryColor: "#15803D",
      headerBg: "#FEF2F2",
      headerTextColor: "#991B1B",
      headerSubColor: "#166534",
      headerBorderBottom: "2px solid #16A34A",
      accentBg: "#F0FDF4",
      pillBorder: "#BBF7D0",
      themeName: "Merry Christmas",
    };
  }

  if (norm.includes("onam") || norm.includes("vishu")) {
    return {
      primaryColor: "#D97706",
      secondaryColor: "#047857",
      headerBg: "#FFFBEB",
      headerTextColor: "#78350F",
      headerSubColor: "#047857",
      headerBorderBottom: "2px solid #F59E0B",
      accentBg: "#FFFBEB",
      pillBorder: "#FDE68A",
      themeName: "Festive Kerala Special",
    };
  }

  return {
    primaryColor: "#BE185D",
    secondaryColor: "#831843",
    headerBg: "#FFFFFF",
    headerTextColor: "#831843",
    headerSubColor: "#64748B",
    headerBorderBottom: "1px solid #FBCFE8",
    accentBg: "#FDF2F8",
    pillBorder: "rgba(190, 24, 93, 0.2)",
    themeName: "Special Celebration",
  };
}

/**
 * Generates responsive HTML promotional email markup with customizable light/clean themes
 */
export function generateFestiveEmailHtml(data: FestiveEmailData): string {
  const theme = resolveEmailTheme(data.festivalType, data.emailTheme);
  const siteUrl = "https://occasionswithflowers.com";
  const ctaText = data.ctaText?.trim() || "Shop Festive Collection";
  const ctaUrl = data.ctaUrl?.trim() || siteUrl;
  const rawBannerBg = (data.bannerBg || "").trim();
  const safeBannerBg =
    !rawBannerBg || rawBannerBg.toLowerCase() === "#000000" || rawBannerBg.toLowerCase() === "#09090b"
      ? "#FFFFFF"
      : rawBannerBg;
  const logoUrl =
    "https://res.cloudinary.com/hm2hbrdd/image/upload/v1796575752/occasions/branding/stylized-pink-gradient-rose-icon-750188.png";
  const resolvedStoreName = (data.storeName || "").trim() || "Occasions Florist & Event Decor";
  const resolvedAddress =
    (data.storeAddress || "").trim() ||
    "Near Y.M.C.A Junction, Opp. Seiken Chambers, Kannur Road, (Calicut -1) 673001";
  const resolvedPhone = (data.storePhone || "").trim() || "+91 86064 64700";
  const cleanTel = resolvedPhone.replace(/\s+/g, "");
  const offerValidityLabel = formatOfferDateRange(data.offerStartDate, data.offerEndDate);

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
  <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%" style="width: 100%; background-color: #F8FAFC;">
    <tr>
      <td align="center" style="padding: 24px 12px;">
        <!-- Centered Card Container -->
        <table role="presentation" align="center" border="0" cellpadding="0" cellspacing="0" width="600" style="width: 100%; max-width: 600px; margin: 0 auto; background-color: #FFFFFF; border-radius: 16px; overflow: hidden; box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06); border: 1px solid #E2E8F0;">

          <!-- Top Brand Header -->
          <tr>
            <td align="center" style="background-color: ${theme.headerBg}; padding: 22px 28px; text-align: center; border-bottom: ${theme.headerBorderBottom};">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center" style="text-align: center;">
                    <a href="${siteUrl}" target="_blank" style="text-decoration: none; display: inline-block;">
                      <img src="${logoUrl}" alt="Occasions" width="46" height="46" style="vertical-align: middle; border: 1px solid #F1F5F9; border-radius: 50%; background-color: #FFFFFF; padding: 4px; margin: 0 auto;" />
                    </a>
                    <div style="color: ${theme.headerTextColor}; font-size: 20px; font-weight: 700; letter-spacing: 0.02em; margin-top: 8px; text-transform: uppercase; text-align: center;">
                      Occasions With Flowers
                    </div>
                    <div style="color: ${theme.headerSubColor}; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; margin-top: 2px; text-align: center;">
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
            <td align="center" style="padding: 14px 18px 0; line-height: 0; background-color: ${safeBannerBg}; text-align: center;">
              <a href="${ctaUrl}" target="_blank" style="text-decoration: none; display: block;">
                <img src="${data.bannerImage}" alt="${data.emailHeading || data.campaignName}" width="564" style="width: 100%; max-width: 564px; height: auto; display: block; border: 0; border-radius: 10px; margin: 0 auto;" />
              </a>
            </td>
          </tr>
          `
              : ""
          }

          <!-- Main Promotional Body Content -->
          <tr>
            <td align="center" style="padding: 34px 30px 26px; text-align: center; background-color: #FFFFFF;">
              <!-- Festive Category Pill -->
              <div style="text-align: center; margin-bottom: 18px;">
                <span style="display: inline-block; background-color: ${theme.accentBg}; color: ${theme.secondaryColor}; padding: 6px 16px; border-radius: 50px; font-size: 12px; font-weight: 700; text-transform: uppercase; letter-spacing: 0.08em; border: 1px solid ${theme.pillBorder};">
                  &#10022; ${data.festivalType || "Festive Offer"} &#10022;
                </span>
              </div>

              <!-- Email Heading -->
              <h1 style="color: #0F172A; font-size: 26px; line-height: 1.35; font-weight: 800; margin: 0 auto 16px; letter-spacing: -0.02em; text-align: center;">
                ${data.emailHeading}
              </h1>

              <!-- Promotional Description -->
              <div style="color: #475569; font-size: 15px; line-height: 1.7; margin: 0 auto 28px; max-width: 500px; white-space: pre-line; text-align: center;">
                ${data.emailContent}
              </div>

              ${
                data.couponCode || data.discountPercentage || offerValidityLabel
                  ? `
              <!-- Coupon & Discount Highlight Box -->
              <table role="presentation" align="center" border="0" cellpadding="0" cellspacing="0" width="100%" style="margin: 0 auto 28px; max-width: 460px; background-color: #FFFDF9; border: 2px dashed ${theme.primaryColor}; border-radius: 12px;">
                <tr>
                  <td align="center" style="padding: 18px 24px; text-align: center;">
                    ${
                      data.discountPercentage
                        ? `<div style="color: ${theme.primaryColor}; font-size: 24px; font-weight: 800; margin-bottom: 4px; text-align: center;">
                            FLAT ${data.discountPercentage}% OFF
                           </div>`
                        : ""
                    }
                    ${
                      data.couponCode
                        ? `<div style="color: #64748B; font-size: 13px; margin-bottom: 10px; text-align: center;">
                            Use promo coupon at checkout to claim across all products:
                           </div>
                           <div style="display: inline-block; background-color: #FFFFFF; border: 1px solid #CBD5E1; color: #0F172A; font-family: monospace, Courier, sans-serif; font-size: 18px; font-weight: 700; letter-spacing: 0.12em; padding: 8px 20px; border-radius: 6px; box-shadow: 0 1px 3px rgba(0,0,0,0.05);">
                            ${data.couponCode}
                           </div>`
                        : ""
                    }
                    ${
                      offerValidityLabel
                        ? `<div style="margin-top: 12px; text-align: center;">
                            <span style="display: inline-block; background-color: ${theme.accentBg}; color: ${theme.secondaryColor}; font-size: 12px; font-weight: 700; padding: 5px 14px; border-radius: 9999px; border: 1px solid ${theme.pillBorder};">
                              &#128197; ${offerValidityLabel}
                            </span>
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
              <table role="presentation" align="center" border="0" cellpadding="0" cellspacing="0" style="margin: 0 auto 14px;">
                <tr>
                  <td align="center" style="border-radius: 50px; background-color: ${theme.primaryColor}; box-shadow: 0 6px 18px rgba(190, 24, 93, 0.25);">
                    <a href="${ctaUrl}" target="_blank" style="font-size: 15px; font-weight: 700; color: #FFFFFF; text-decoration: none; padding: 14px 36px; display: inline-block; border-radius: 50px; letter-spacing: 0.03em;">
                      ${ctaText} &nbsp;&rarr;
                    </a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Service Highlights / Trust Badges -->
          <tr>
            <td align="center" style="padding: 20px 28px; background-color: #F8FAFC; border-top: 1px solid #F1F5F9; border-bottom: 1px solid #F1F5F9;">
              <table role="presentation" border="0" cellpadding="0" cellspacing="0" width="100%">
                <tr>
                  <td align="center" width="33.3%" style="padding: 8px 6px; text-align: center;">
                    <div style="font-size: 18px; line-height: 1;">🌸</div>
                    <div style="font-size: 12px; font-weight: 700; color: #334155; margin-top: 4px;">100% Fresh Blooms</div>
                    <div style="font-size: 11px; color: #94A3B8;">Farm Sourced</div>
                  </td>
                  <td align="center" width="33.3%" style="padding: 8px 6px; text-align: center;">
                    <div style="font-size: 18px; line-height: 1;">🎂</div>
                    <div style="font-size: 12px; font-weight: 700; color: #334155; margin-top: 4px;">Handcrafted Treats</div>
                    <div style="font-size: 11px; color: #94A3B8;">Cakes &amp; Chocolates</div>
                  </td>
                  <td align="center" width="33.3%" style="padding: 8px 6px; text-align: center;">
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
            <td align="center" style="padding: 28px 26px; background-color: #FFFFFF; text-align: center;">
              <div style="color: #64748B; font-size: 13px; line-height: 1.6; margin-bottom: 12px; text-align: center;">
                Questions or custom order inquiries? We're here to help!<br/>
                Call or WhatsApp: <a href="tel:${cleanTel}" style="color: ${theme.primaryColor}; text-decoration: none; font-weight: 600;">${resolvedPhone}</a>
              </div>

              <div style="color: #94A3B8; font-size: 11.5px; line-height: 1.6; margin-bottom: 16px; text-align: center;">
                ${resolvedStoreName}<br/>
                ${resolvedAddress}
              </div>

              <div style="border-top: 1px solid #F1F5F9; padding-top: 16px; color: #94A3B8; font-size: 11.5px; text-align: center;">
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
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}
