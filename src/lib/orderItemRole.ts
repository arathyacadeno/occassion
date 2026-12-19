import { ADDON_PRODUCTS } from "@/data/addons";

export type OrderItemRole = "main" | "addon";

type OrderItemRoleInput = {
  itemRole?: unknown;
  item_role?: unknown;
  id?: unknown;
  slug?: unknown;
  productId?: unknown;
  product_id?: unknown;
  subtitle?: unknown;
  customizationData?: unknown;
  customization_data?: unknown;
};

function parseCustomizationData(value: unknown): Record<string, unknown> {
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

export function resolveOrderItemRole(item: OrderItemRoleInput): OrderItemRole {
  const customizationData = parseCustomizationData(
    item.customizationData ?? item.customization_data
  );
  const explicitRole =
    item.itemRole ?? item.item_role ?? customizationData.itemRole ?? customizationData.item_role;

  if (explicitRole === "main" || explicitRole === "addon") {
    return explicitRole;
  }

  const subtitle = String(item.subtitle ?? customizationData.subtitle ?? "")
    .toLowerCase()
    .replace(/[^a-z]/g, "");
  if (subtitle.includes("recommendedaddon")) {
    return "addon";
  }

  const productIds = [item.productId, item.product_id, item.slug, item.id]
    .filter((value): value is string => typeof value === "string")
    .map((value) => value.toLowerCase().trim());

  return productIds.some(
    (id) =>
      id.startsWith("addon-") ||
      id.startsWith("addon:") ||
      ADDON_PRODUCTS.some((product) => product.id.toLowerCase() === id)
  )
    ? "addon"
    : "main";
}

export function sortOrderItemsMainFirst<T>(items: readonly T[]): T[] {
  const mainItems: T[] = [];
  const addonItems: T[] = [];

  for (const item of items) {
    if (resolveOrderItemRole((item ?? {}) as OrderItemRoleInput) === "addon") {
      addonItems.push(item);
    } else {
      mainItems.push(item);
    }
  }

  return [...mainItems, ...addonItems];
}
