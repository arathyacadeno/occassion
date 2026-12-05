export const MIN_CUSTOMIZE_FLOWERS = 6;

export type CategoryKey =
  | "flower-bouquet"
  | "flower-basket"
  | "table-decor"
  | "cakes";

export interface FlowerCustomOption {
  id: string;
  name: string;
  slug: string;
  pricePerFlower: number;
  minQty: number;
  maxQty: number;
  active: boolean;
  displayOrder?: number;
}

export interface FlowerCategoryCustomConfig {
  flowers: FlowerCustomOption[];
  defaultMinQty: number;
  defaultMaxQty: number;
}

export interface CakeWeightOption {
  id: string;
  label: string;
  price: number | null;
  priceMultiplier: number | null;
  active: boolean;
  isDefault?: boolean;
  displayOrder?: number;
}

export interface CakeCategoryCustomConfig {
  weights: CakeWeightOption[];
}

export interface TableDecorCustomConfig {
  customPricePerUnit: number | null;
  minQty: number;
  maxQty: number;
  active: boolean;
}

export interface AllCustomOptionsConfig {
  "flower-bouquet": FlowerCategoryCustomConfig;
  "flower-basket": FlowerCategoryCustomConfig;
  "table-decor": TableDecorCustomConfig;
  cakes: CakeCategoryCustomConfig;
}

export interface ProductFlowerOverride {
  pricePerFlower?: number | null;
  minQty?: number | null;
  maxQty?: number | null;
  active?: boolean;
}

export interface ProductCustomOptions {
  useCategoryDefaults?: boolean;
  allowCustom?: boolean;
  customPricePerFlower?: number | null;
  minFlowers?: number | null;
  maxFlowers?: number | null;
  allowedFlowerIds?: string[] | null;
  flowerOverrides?: Record<string, ProductFlowerOverride>;
  // Table Decor product overrides
  customPricePerUnit?: number | null;
  minQty?: number | null;
  maxQty?: number | null;
  // Cake product weight options (each with exact price and active status)
  weights?: CakeWeightOption[];
}

export interface CustomOptionMeta {
  categoryKey: CategoryKey;
  productId: string;
  optionType:
    | "custom-flower"
    | "custom-basket"
    | "custom-table-decor"
    | "cake-weight";
  flowerId?: string;
  flowerName?: string;
  unitPrice?: number;
  flowerQty?: number;
  weightId?: string;
  weightLabel?: string;
  minQuantity?: number;
  maxQuantity?: number;
}

export function slugifyOptionKey(input: string): string {
  return String(input || "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export function resolveProductCategoryKey(product: {
  id?: string;
  slug?: string;
  name?: string;
  category?: string;
  categoryId?: string;
  categorySlug?: string;
  categoryLabel?: string;
  basketType?: string;
}): CategoryKey | null {
  if (!product) return null;
  const id = (product.id || "").toLowerCase();
  const slug = (product.slug || "").toLowerCase();
  const name = (product.name || "").toLowerCase();
  const cat = (
    product.categorySlug ||
    product.categoryId ||
    product.category ||
    ""
  )
    .toLowerCase()
    .replace(/^cat-/, "");
  const label = (product.categoryLabel || "").toLowerCase();

  // Exclude unrelated categories (wreaths, addons, highlights, special occasions unless explicitly flower/cake)
  if (cat.includes("wreath") || id.includes("wreath") || name.includes("wreath")) {
    return null;
  }
  if (cat === "our-highlights") {
    return null;
  }

  // Cake
  if (
    cat === "cake" ||
    cat === "cakes" ||
    id.startsWith("cake-") ||
    label.includes("cake")
  ) {
    return "cakes";
  }

  // Table Decor
  if (
    cat === "table-decor" ||
    cat === "table-arrangements" ||
    cat === "decor" ||
    id.startsWith("table-") ||
    label.includes("table") ||
    slug.includes("table-decor") ||
    name.includes("table decor") ||
    name.includes("table arrangement") ||
    name.includes("centerpiece")
  ) {
    return "table-decor";
  }

  // Flower Basket
  if (
    cat === "flower-basket" ||
    cat === "flower-baskets" ||
    cat === "basket" ||
    cat === "baskets" ||
    Boolean(product.basketType) ||
    id.startsWith("flower-basket-") ||
    id.startsWith("addon-basket-") ||
    id === "flower-9" ||
    id === "flower-10" ||
    label.includes("basket") ||
    slug.includes("basket") ||
    name.includes("basket") ||
    slug.includes("container") ||
    name.includes("container")
  ) {
    return "flower-basket";
  }

  // Flower Bouquet
  if (
    cat === "flower-bouquet" ||
    cat === "flower-bouquets" ||
    cat === "bouquet" ||
    cat === "bouquets" ||
    cat === "flower" ||
    cat === "roses" ||
    cat === "orchids" ||
    cat === "lilies" ||
    cat === "lily" ||
    cat === "tulips" ||
    cat === "sunflowers" ||
    cat === "carnations" ||
    cat === "chrysanthemums" ||
    cat === "gerberas" ||
    cat === "gladiolus" ||
    cat === "rajnigandha" ||
    id.startsWith("bouquet-") ||
    id.startsWith("flower-") ||
    label.includes("bouquet") ||
    label.includes("flower")
  ) {
    return "flower-bouquet";
  }

  return null;
}

export function resolveEffectiveFlowerOptions(
  product: {
    customOptions?: ProductCustomOptions;
  },
  categoryConfig: FlowerCategoryCustomConfig | null | undefined,
  includeInactive = false
): FlowerCustomOption[] {
  const baseFlowers = categoryConfig?.flowers || [];
  const pCustom = product.customOptions;
  const overrides = pCustom?.flowerOverrides || {};
  const allowedSet =
    Array.isArray(pCustom?.allowedFlowerIds) && pCustom.allowedFlowerIds.length > 0
      ? new Set(pCustom.allowedFlowerIds.map((id) => id.toLowerCase()))
      : null;

  const resolved: FlowerCustomOption[] = [];
  for (const f of baseFlowers) {
    const ov = overrides[f.id] || overrides[f.slug];
    const active = ov?.active !== undefined ? ov.active : f.active;
    if (!includeInactive && !active) continue;
    if (
      allowedSet &&
      !allowedSet.has(f.id.toLowerCase()) &&
      !allowedSet.has(f.slug.toLowerCase())
    ) {
      continue;
    }

    const useProductPrice =
      pCustom?.useCategoryDefaults === false &&
      pCustom?.customPricePerFlower != null &&
      Number(pCustom.customPricePerFlower) > 0;

    const price =
      ov?.pricePerFlower != null && Number(ov.pricePerFlower) > 0
        ? Number(ov.pricePerFlower)
        : useProductPrice
        ? Number(pCustom!.customPricePerFlower)
        : Number(f.pricePerFlower);

    const rawMin =
      ov?.minQty != null && Number(ov.minQty) >= 1
        ? Math.round(Number(ov.minQty))
        : pCustom?.useCategoryDefaults === false &&
          pCustom?.minFlowers != null &&
          Number(pCustom.minFlowers) >= 1
        ? Math.round(Number(pCustom.minFlowers))
        : Math.max(MIN_CUSTOMIZE_FLOWERS, Math.round(Number(f.minQty) || categoryConfig?.defaultMinQty || MIN_CUSTOMIZE_FLOWERS));
    const minQty = Math.max(MIN_CUSTOMIZE_FLOWERS, rawMin);

    const rawMax =
      ov?.maxQty != null && Number(ov.maxQty) >= 1
        ? Math.round(Number(ov.maxQty))
        : pCustom?.useCategoryDefaults === false &&
          pCustom?.maxFlowers != null &&
          Number(pCustom.maxFlowers) >= 1
        ? Math.round(Number(pCustom.maxFlowers))
        : Math.max(minQty, Math.round(Number(f.maxQty) || categoryConfig?.defaultMaxQty || 100));

    resolved.push({
      ...f,
      pricePerFlower: price,
      minQty,
      maxQty: Math.max(minQty, rawMax),
      active: Boolean(active),
    });
  }

  return resolved;
}

export function matchDefaultFlowerOption(
  product: {
    name?: string;
    description?: string;
    category?: string;
    flowerTypeSlug?: string;
    flowerTypeName?: string;
  },
  flowers: FlowerCustomOption[]
): FlowerCustomOption | null {
  if (!flowers || flowers.length === 0) return null;

  const ft = (product.flowerTypeSlug || product.flowerTypeName || "").toLowerCase();
  const cat = (product.category || "").toLowerCase();
  const name = (product.name || "").toLowerCase();
  const desc = (product.description || "").toLowerCase();
  const haystack = `${ft} ${cat} ${name} ${desc}`;

  // Priority matching for compound names (e.g. Oriental Lily vs Asiatic Lily vs Orchid vs Rose)
  const orderedKeywords: Array<[string, string[]]> = [
    ["oriental", ["oriental", "stargazer", "casablanca"]],
    ["asiatic", ["asiatic"]],
    ["lily", ["lily", "lilies", "lilium", "lilly"]],
    ["orchid", ["orchid", "sonia", "dendrobium", "cymbidium"]],
    ["sunflower", ["sunflower"]],
    ["chrysanthemum", ["chrysanthemum", "mum"]],
    ["carnation", ["carnation"]],
    ["tulip", ["tulip"]],
    ["gerbera", ["gerbera"]],
    ["gladiolus", ["gladiol"]],
    ["rajnigandha", ["rajnigandha", "tuberose"]],
    ["heliconia", ["heliconia"]],
    ["rose", ["rose"]],
  ];

  // First check product's explicit flower type or product name, then description
  for (const text of [ft, cat, name, desc]) {
    if (!text) continue;
    for (const [key, patterns] of orderedKeywords) {
      if (patterns.some((pat) => text.includes(pat))) {
        const match = flowers.find(
          (fl) =>
            fl.slug.toLowerCase().includes(key) ||
            fl.name.toLowerCase().includes(key) ||
            patterns.some((pat) => fl.name.toLowerCase().includes(pat))
        );
        if (match) return match;
      }
    }
  }

  // Fallback to matching any flower slug directly inside haystack
  const directMatch = flowers.find(
    (fl) =>
      haystack.includes(fl.slug.toLowerCase()) ||
      haystack.includes(fl.name.toLowerCase())
  );
  return directMatch || flowers[0];
}

export function resolveEffectiveTableDecorConfig(
  product: {
    price: number;
    customOptions?: ProductCustomOptions;
  },
  categoryConfig: TableDecorCustomConfig | null | undefined
): {
  customPricePerUnit: number;
  minQty: number;
  maxQty: number;
  active: boolean;
} {
  const pCustom = product.customOptions;
  const active =
    pCustom?.allowCustom !== undefined
      ? Boolean(pCustom.allowCustom)
      : categoryConfig?.active !== undefined
      ? Boolean(categoryConfig.active)
      : true;

  const customPricePerUnit =
    pCustom?.customPricePerUnit != null && Number(pCustom.customPricePerUnit) > 0
      ? Number(pCustom.customPricePerUnit)
      : categoryConfig?.customPricePerUnit != null &&
        Number(categoryConfig.customPricePerUnit) > 0
      ? Number(categoryConfig.customPricePerUnit)
      : Number(product.price) || 0;

  const minQty =
    pCustom?.minQty != null && Number(pCustom.minQty) >= 1
      ? Math.round(Number(pCustom.minQty))
      : categoryConfig?.minQty != null && Number(categoryConfig.minQty) >= 1
      ? Math.round(Number(categoryConfig.minQty))
      : 6;

  const rawMax =
    pCustom?.maxQty != null && Number(pCustom.maxQty) >= 1
      ? Math.round(Number(pCustom.maxQty))
      : categoryConfig?.maxQty != null && Number(categoryConfig.maxQty) >= 1
      ? Math.round(Number(categoryConfig.maxQty))
      : 500;

  return {
    customPricePerUnit,
    minQty: Math.max(1, minQty),
    maxQty: Math.max(minQty, rawMax),
    active,
  };
}

export function resolveEffectiveCakeWeights(
  product: {
    price: number;
    customOptions?: ProductCustomOptions;
  },
  categoryConfig: CakeCategoryCustomConfig | null | undefined,
  includeInactive = false
): Array<{
  id: string;
  label: string;
  price: number;
  active: boolean;
  isDefault?: boolean;
}> {
  const basePrice = Number(product.price) || 0;
  const productWeights = product.customOptions?.weights;

  const sourceList =
    Array.isArray(productWeights) && productWeights.length > 0
      ? productWeights
      : categoryConfig?.weights || [];

  const result: Array<{
    id: string;
    label: string;
    price: number;
    active: boolean;
    isDefault?: boolean;
  }> = [];

  for (const w of sourceList) {
    if (!includeInactive && !w.active) continue;
    const computedPrice =
      w.price != null && Number(w.price) > 0
        ? Math.round(Number(w.price))
        : Math.round(basePrice * (Number(w.priceMultiplier) || 1));

    result.push({
      id: w.id || slugifyOptionKey(w.label),
      label: w.label,
      price: Math.max(0, computedPrice),
      active: Boolean(w.active),
      isDefault: w.isDefault,
    });
  }

  return result;
}
