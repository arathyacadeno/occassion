import { sql } from "@/lib/db/neon";

export type LegalPageKey = "privacy-policy" | "terms-of-service";

export interface LegalListItem {
  label?: string;
  text: string;
}

export type LegalContentBlock =
  | { type: "paragraph"; text: string }
  | { type: "subheading"; text: string }
  | { type: "list"; items: LegalListItem[] }
  | {
      type: "contact";
      style: "channels";
      brandName: string;
      whatsapp: string;
      phone: string;
      email: string;
    }
  | {
      type: "contact";
      style: "inline";
      brandName: string;
      address: string;
      phone: string;
      email: string;
    };

export interface LegalSection {
  heading: string;
  blocks: LegalContentBlock[];
}

export interface LegalPageContent {
  title: string;
  sections: LegalSection[];
}

export const DEFAULT_LEGAL_PAGE_CONTENT: Record<LegalPageKey, LegalPageContent> = {
  "privacy-policy": {
    title: "Privacy Policy",
    sections: [
      {
        heading: "1. Information We Collect",
        blocks: [
          {
            type: "paragraph",
            text: "To operate our e-commerce services and provide a smooth customer experience, Occasions may collect different categories of personal and technical information. The information collected depends on the services you use and the details you choose to provide.",
          },
          { type: "subheading", text: "Personal Information" },
          {
            type: "list",
            items: [
              { text: "Full name" },
              { text: "Email address" },
              { text: "Mobile number" },
              { text: "Billing and delivery address" },
              { text: "Account login information" },
            ],
          },
          { type: "subheading", text: "Order Information" },
          {
            type: "list",
            items: [
              { text: "Products purchased, including cakes, flowers, and gifts" },
              { text: "Order number and purchase history" },
              { text: "Preferred delivery date and time" },
              { text: "Recipient name and contact details" },
              { text: "Gift messages and special delivery instructions" },
            ],
          },
          { type: "subheading", text: "Payment Information" },
          {
            type: "paragraph",
            text: "Payments may be processed through third-party payment providers. Occasions may receive transaction references, payment status, and limited payment-related details required to manage your orders and refunds. Technical Information. We may collect your IP address, browser type, device information, pages visited, and website interaction data through cookies and similar technologies.",
          },
        ],
      },
      {
        heading: "2. How We Use Your Information",
        blocks: [
          {
            type: "paragraph",
            text: "Occasions uses collected information for legitimate business purposes, subject to applicable legal requirements and any consent that may be necessary. We may use your information to:",
          },
          {
            type: "list",
            items: [
              {
                label: "Process orders",
                text: "Confirm purchases, manage shopping carts, calculate applicable charges, and provide order receipts.",
              },
              {
                label: "Arrange deliveries",
                text: "Coordinate with delivery partners to ensure cakes, flowers, and gifts reach the correct destination.",
              },
              {
                label: "Provide customer support",
                text: "Answer questions, resolve complaints, and assist with order changes or delivery issues.",
              },
              {
                label: "Manage payments",
                text: "Verify transactions, identify payment issues, and process eligible refunds.",
              },
              {
                label: "Personalize shopping",
                text: "Remember relevant preferences and recommend products that may suit your interests.",
              },
              {
                label: "Improve our website",
                text: "Analyze product engagement, navigation patterns, and website performance.",
              },
              {
                label: "Communicate updates",
                text: "Send order confirmations, dispatch notifications, delivery updates, and important service announcements.",
              },
              {
                label: "Support promotions",
                text: "Share offers, seasonal collections, and special occasion recommendations where permitted by law.",
              },
              {
                label: "Protect our services",
                text: "Detect fraud, investigate suspicious transactions, prevent abuse, and protect customer accounts.",
              },
              {
                label: "Meet legal obligations",
                text: "Maintain required records and respond to lawful requests from competent authorities.",
              },
            ],
          },
        ],
      },
      {
        heading: "3. Sharing of Information",
        blocks: [
          {
            type: "list",
            items: [
              { text: "Delivery partners for order fulfilment." },
              { text: "Payment providers for payment processing and refunds." },
              { text: "Technology providers for website hosting and maintenance." },
              { text: "Customer support services for resolving customer enquiries." },
              {
                text: "Analytics and marketing providers for permitted measurement and promotional activities.",
              },
              { text: "Legal authorities when disclosure is required by applicable law." },
            ],
          },
        ],
      },
      {
        heading: "4. Cookies and Tracking Technologies",
        blocks: [
          {
            type: "list",
            items: [
              {
                text: "Occasions may use cookies and similar technologies to remember shopping preferences, maintain shopping carts, improve website functionality, understand visitor behaviour, and measure advertising performance.",
              },
              {
                text: "You can manage or disable cookies through your browser settings and, where available, our cookie preference controls. Some website features may not function correctly if certain cookies are disabled.",
              },
            ],
          },
        ],
      },
      {
        heading: "5. Data Security",
        blocks: [
          {
            type: "list",
            items: [
              {
                text: "Occasions uses reasonable technical and organisational safeguards to protect personal information against unauthorized access, disclosure, alteration, loss, or misuse.",
              },
              {
                text: "However, no method of online transmission or electronic storage is completely secure. We encourage customers to protect their account credentials and avoid sharing sensitive information through unsecured channels.",
              },
            ],
          },
        ],
      },
      {
        heading: "6. Third–Party Websites and Services",
        blocks: [
          {
            type: "list",
            items: [
              {
                text: "Our website may contain links to third-party websites, payment gateways, and social media platforms. These services have their own privacy policies and practices.",
              },
              {
                text: "We encourage you to review their policies before providing personal information. Occasions is not responsible for the privacy practices of third-party websites that we do not control.",
              },
            ],
          },
        ],
      },
      {
        heading: "7. Data Retention",
        blocks: [
          {
            type: "list",
            items: [
              {
                text: "Occasions retains personal information for as long as reasonably necessary to fulfil orders, provide customer support, maintain business records, resolve disputes, and meet applicable legal obligations.",
              },
              {
                text: "When personal information is no longer required, we take appropriate steps to delete it or securely dispose of it, subject to legal requirements.",
              },
            ],
          },
        ],
      },
      {
        heading: "8. Marketing Communications",
        blocks: [
          {
            type: "list",
            items: [
              {
                text: "Occasions may send promotional emails or messages about seasonal collections, birthday surprises, anniversary gifts, cake offers, flower arrangements, and special occasions where permitted by law.",
              },
              {
                text: "You can opt out of promotional emails through the unsubscribe link or contact our support team. Essential service messages, such as order confirmations and delivery notifications, may still be sent.",
              },
            ],
          },
        ],
      },
      {
        heading: "9. Contact Us",
        blocks: [
          {
            type: "list",
            items: [
              {
                text: "If you have questions, concerns, or requests regarding this Privacy Policy or your personal information, please contact us.",
              },
            ],
          },
          {
            type: "contact",
            style: "channels",
            brandName: "Occasions",
            whatsapp: "+91 9447446008",
            phone: "+91 8606464700",
            email: "occassions.flowers@gmail.com",
          },
        ],
      },
    ],
  },
  "terms-of-service": {
    title: "Terms of Service",
    sections: [
      {
        heading: "1. Acceptance of Terms",
        blocks: [
          {
            type: "paragraph",
            text: "Welcome to Occasions (“Occasions - Do it with flowers”). By accessing or using our website, mobile platform, or purchasing fresh floral arrangements, cakes, hampers, or event decor services, you agree to be bound by these Terms of Service and our Privacy Policy.",
          },
          {
            type: "paragraph",
            text: "If you do not agree to all terms and conditions outlined herein, please refrain from using our website or ordering services.",
          },
        ],
      },
      {
        heading: "2. Products, Seasonality & Substitutions",
        blocks: [
          {
            type: "paragraph",
            text: "Fresh flowers are perishable and subject to seasonal and market availability across Kozhikode (Calicut) and our grower network:",
          },
          {
            type: "list",
            items: [
              {
                label: "Artisanal Craftsmanship",
                text: "Every bouquet, basket, garland, and table arrangement is individually handcrafted by experienced florists. Slight natural variations in bloom shade, size, and wrap style occur naturally.",
              },
              {
                label: "Substitutions",
                text: "In the rare event that a specific flower or foliage variety is unavailable due to seasonality or climate conditions, our florists reserve the right to substitute with blooms of equal or higher value, maintaining the overall color palette and aesthetics of the selected design.",
              },
              {
                label: "Cakes & Add-ons",
                text: "Cake designs, flavors, and decorative garnishes are freshly prepared. Perishable add-ons should be refrigerated upon receipt.",
              },
            ],
          },
        ],
      },
      {
        heading: "3. Delivery Logistics & Time Slots",
        blocks: [
          {
            type: "paragraph",
            text: "We proudly provide same-day, express, and scheduled delivery across Kozhikode (Calicut) within our designated delivery zones:",
          },
          {
            type: "list",
            items: [
              {
                label: "Delivery Addresses",
                text: "Customers are responsible for providing complete and accurate recipient details, landmark references, and valid contact telephone numbers.",
              },
              {
                label: "Time Slots",
                text: "We make every reasonable effort to deliver within your selected delivery window. However, peak festive seasons, severe weather, or unforeseen traffic conditions in Calicut may occasionally affect transit times.",
              },
              {
                label: "Recipient Unavailability",
                text: "If the recipient is unavailable at the delivery address, our courier will attempt to contact the sender/recipient to leave the floral package with security, neighbors, or arrange an immediate handoff.",
              },
            ],
          },
        ],
      },
      {
        heading: "4. Pricing, Payments & Taxes",
        blocks: [
          {
            type: "paragraph",
            text: "All prices displayed on the Occasions website are in Indian National Rupees (₹) and include applicable taxes unless specifically stated otherwise.",
          },
          {
            type: "list",
            items: [
              {
                text: "Payment can be completed securely via UPI (Google Pay, PhonePe, Paytm), credit/debit cards, Net Banking, or Cash on Delivery where applicable.",
              },
              {
                text: "Orders will be confirmed and scheduled for floral crafting once payment authorization is received or COD is verified.",
              },
            ],
          },
        ],
      },
      {
        heading: "5. Cancellation, Replacement & Refunds",
        blocks: [
          {
            type: "paragraph",
            text: "Due to the perishable nature of freshly cut flowers and celebration cakes, special cancellation guidelines apply:",
          },
          {
            type: "list",
            items: [
              {
                label: "Order Cancellation",
                text: "Cancellations must be communicated at least 4 hours before the scheduled delivery slot. Once floral crafting has begun or the courier is dispatched, orders cannot be cancelled.",
              },
              {
                label: "Quality Assurance",
                text: "If your flowers or arrangement arrive damaged, please notify our boutique support team within 3 hours of delivery with photographic evidence. Valid claims will be promptly compensated with an immediate replacement or full refund.",
              },
              {
                label: "Refund Processing",
                text: "Approved refunds will be processed to the original payment source within 3 to 5 business days.",
              },
            ],
          },
        ],
      },
      {
        heading: "6. Contact & Boutique Inquiries",
        blocks: [
          {
            type: "paragraph",
            text: "For questions regarding our terms, custom floral commissions, or event decor consultations, contact us directly:",
          },
          {
            type: "contact",
            style: "inline",
            brandName: "Occasions - Do it with flowers",
            address: "Near Y.M.C.A. Junction, Opp. HDFC Bank, Kannur Road, Calicut - 673001, Kerala, India",
            phone: "+91 8606 464 700",
            email: "occassions.flowers@gmail.com",
          },
        ],
      },
    ],
  },
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function parseBlock(value: unknown, fallback: LegalContentBlock): LegalContentBlock {
  if (!isRecord(value) || value.type !== fallback.type) return fallback;
  if (value.type === "paragraph" || value.type === "subheading") {
    const fallbackText =
      fallback.type === value.type ? fallback.text : "";
    return {
      type: value.type,
      text: typeof value.text === "string" ? value.text : fallbackText,
    };
  }
  if (value.type === "list" && fallback.type === "list") {
    if (!Array.isArray(value.items)) return fallback;
    return {
      type: "list",
      items: value.items.flatMap((item): LegalListItem[] => {
        if (!isRecord(item) || typeof item.text !== "string") return [];
        return [
          {
            text: item.text,
            ...(typeof item.label === "string" ? { label: item.label } : {}),
          },
        ];
      }),
    };
  }
  if (value.type === "contact" && fallback.type === "contact" && value.style === fallback.style) {
    const stringField = (field: string) =>
      typeof value[field] === "string" ? (value[field] as string) : fallback[field as keyof typeof fallback];
    if (value.style === "channels" && fallback.style === "channels") {
      return {
        type: "contact",
        style: "channels",
        brandName: stringField("brandName") as string,
        whatsapp: stringField("whatsapp") as string,
        phone: stringField("phone") as string,
        email: stringField("email") as string,
      };
    }
    if (value.style === "inline" && fallback.style === "inline") {
      return {
        type: "contact",
        style: "inline",
        brandName: stringField("brandName") as string,
        address: stringField("address") as string,
        phone: stringField("phone") as string,
        email: stringField("email") as string,
      };
    }
  }
  return fallback;
}

export function parseLegalPageContent(value: unknown, page: LegalPageKey): LegalPageContent {
  let parsedValue = value;
  if (typeof value === "string") {
    try {
      parsedValue = JSON.parse(value);
    } catch (error) {
      console.warn(`Could not parse saved ${page} content:`, error);
      return DEFAULT_LEGAL_PAGE_CONTENT[page];
    }
  }

  if (!isRecord(parsedValue)) return DEFAULT_LEGAL_PAGE_CONTENT[page];
  const defaults = DEFAULT_LEGAL_PAGE_CONTENT[page];
  if (!Array.isArray(parsedValue.sections)) return defaults;

  const sections = parsedValue.sections.flatMap((section, index): LegalSection[] => {
    if (!isRecord(section) || typeof section.heading !== "string") return [];
    const fallbackSection = defaults.sections[index];
    const blocks = Array.isArray(section.blocks)
      ? section.blocks.map((block, blockIndex) =>
          parseBlock(block, fallbackSection?.blocks[blockIndex] ?? { type: "paragraph", text: "" })
        )
      : fallbackSection?.blocks ?? [];
    return [{ heading: section.heading, blocks }];
  });

  return {
    title: typeof parsedValue.title === "string" ? parsedValue.title : defaults.title,
    sections: sections.length ? sections : defaults.sections,
  };
}

export async function getLegalPageContent(page: LegalPageKey): Promise<LegalPageContent> {
  const settingKey = `${page.replaceAll("-", "_")}_content`;
  const settings = await sql`
    SELECT value FROM store_settings
    WHERE key = ${settingKey}
    LIMIT 1
  `;
  return parseLegalPageContent(settings?.[0]?.value, page);
}
