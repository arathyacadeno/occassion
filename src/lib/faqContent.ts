import { sql } from "@/lib/db/neon";

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const DEFAULT_FAQ_ITEMS: FaqItem[] = [
  {
    id: "place-order",
    question: "How can I place an order on Occasions?",
    answer:
      "Simply browse our collection of cakes, flowers, and gifts, select your desired items, and add them to your cart. Proceed to checkout, provide the delivery details, and complete your payment to place the order.",
  },
  {
    id: "same-day-delivery",
    question: "Do you offer same-day cake and flower delivery?",
    answer:
      "Yes, same-day delivery may be available for selected products and delivery locations. Availability depends on the product, order time, and delivery area. Please check the delivery options at checkout before placing your order.",
  },
  {
    id: "customization",
    question: "Can I customize cakes, flowers, and gifts?",
    answer:
      "We offer customization options for selected products, including cake messages, flower arrangements, and personalized gifts. Available options may vary by product. Check the product page or contact our support team for assistance.",
  },
  {
    id: "scheduled-delivery",
    question: "Can I schedule delivery for a specific date?",
    answer:
      "Yes, you may select a preferred delivery date from the available options during checkout. Delivery slots depend on the product, location, and availability. We recommend placing your order in advance for birthdays, anniversaries, and other special occasions.",
  },
  {
    id: "track-order",
    question: "How can I track my order?",
    answer:
      "Once your order is confirmed, you can use the tracking link or order-tracking section on our website, if available, to check its status. You may also contact our customer support team with your order number for assistance.",
  },
  {
    id: "payment-methods",
    question: "What payment methods do you accept?",
    answer:
      "You can pay using the payment methods displayed at checkout, which may include UPI, credit cards, debit cards, net banking, and other supported payment options. Your order will be processed according to the payment confirmation status.",
  },
  {
    id: "cancel-modify",
    question: "Can I cancel or modify my order?",
    answer:
      "Cancellation or modification requests depend on the order status and product preparation stage. Since cakes, flowers, and personalized gifts may be prepared specifically for your order, some requests may not be possible once preparation or dispatch has begun. Please contact our support team as soon as possible.",
  },
  {
    id: "damaged-incorrect",
    question: "What happens if my order arrives damaged or incorrect?",
    answer:
      "We are committed to providing a pleasant gifting experience. If your order arrives damaged, incorrect, or significantly different from what you ordered, please contact our customer support team promptly with your order number and clear photographs of the issue. We will review the request and explain the available resolution according to our policy.",
  },
  {
    id: "send-gifts-directly",
    question: "Can I send gifts directly to someone else?",
    answer:
      "Absolutely! You can send cakes, flowers, and gifts directly to your loved ones by entering their name, delivery address, and contact details during checkout. You can also include a personal message with eligible products to make your gift more special.",
  },
  {
    id: "contact-support",
    question: "How can I contact customer support?",
    answer:
      "You can contact the Occasions customer support team through our available communication channels, or reach us directly via phone, WhatsApp, or our Contact page for prompt assistance.",
  },
];

export function parseFaqItems(value: unknown): FaqItem[] {
  let parsedValue = value;
  if (typeof value === "string") {
    try {
      parsedValue = JSON.parse(value);
    } catch (error) {
      console.warn("Could not parse saved FAQ content:", error);
      return DEFAULT_FAQ_ITEMS;
    }
  }

  const items = Array.isArray(parsedValue)
    ? parsedValue
    : parsedValue !== null &&
        typeof parsedValue === "object" &&
        Array.isArray((parsedValue as { faqs?: unknown }).faqs)
      ? (parsedValue as { faqs: unknown[] }).faqs
      : null;
  if (!items) return DEFAULT_FAQ_ITEMS;

  const parsedItems = items.flatMap((item, index): FaqItem[] => {
    if (item === null || typeof item !== "object" || Array.isArray(item)) return [];
    const record = item as Record<string, unknown>;
    if (typeof record.question !== "string" || typeof record.answer !== "string") {
      return [];
    }

    const candidateId = record.id;
    const id =
      typeof candidateId === "string" && /^[a-zA-Z0-9_-]+$/.test(candidateId)
        ? candidateId
        : `faq-${index + 1}`;
    return [{ id, question: record.question, answer: record.answer }];
  });

  return parsedItems.length ? parsedItems : DEFAULT_FAQ_ITEMS;
}

export async function getFaqItems(): Promise<FaqItem[]> {
  const settings = await sql`
    SELECT value FROM store_settings
    WHERE key = ${"faq_page_content"}
    LIMIT 1
  `;
  return parseFaqItems(settings?.[0]?.value);
}
