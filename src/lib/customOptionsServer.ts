import { sql } from "@/lib/db/neon";
import {
  AllCustomOptionsConfig,
  CakeCategoryCustomConfig,
  CategoryKey,
  FlowerCategoryCustomConfig,
  FlowerCustomOption,
  MIN_CUSTOMIZE_FLOWERS,
  TableDecorCustomConfig,
  slugifyOptionKey,
} from "./customOptions";

const SEED_BOUQUET_FLOWERS: FlowerCustomOption[] = [
  { id: "flw-rose", name: "Rose", slug: "rose", pricePerFlower: 60, minQty: 6, maxQty: 100, active: true, displayOrder: 1 },
  { id: "flw-carnation", name: "Carnation", slug: "carnation", pricePerFlower: 60, minQty: 6, maxQty: 100, active: true, displayOrder: 2 },
  { id: "flw-orchid", name: "Orchid", slug: "orchid", pricePerFlower: 80, minQty: 6, maxQty: 60, active: true, displayOrder: 3 },
  { id: "flw-tulip", name: "Tulip", slug: "tulip", pricePerFlower: 95, minQty: 6, maxQty: 60, active: true, displayOrder: 4 },
  { id: "flw-rajnigandha", name: "Rajnigandha (Tuberose)", slug: "rajnigandha", pricePerFlower: 90, minQty: 6, maxQty: 60, active: true, displayOrder: 5 },
  { id: "flw-chrysanthemum", name: "Chrysanthemum", slug: "chrysanthemum", pricePerFlower: 100, minQty: 6, maxQty: 60, active: true, displayOrder: 6 },
  { id: "flw-asiatic-lily", name: "Asiatic Lily", slug: "asiatic-lily", pricePerFlower: 200, minQty: 6, maxQty: 40, active: true, displayOrder: 7 },
  { id: "flw-sunflower", name: "Sunflower", slug: "sunflower", pricePerFlower: 250, minQty: 6, maxQty: 40, active: true, displayOrder: 8 },
  { id: "flw-oriental-lily", name: "Oriental / Stargazer Lily", slug: "oriental-lily", pricePerFlower: 300, minQty: 6, maxQty: 30, active: true, displayOrder: 9 },
  { id: "flw-gerbera", name: "Gerbera", slug: "gerbera", pricePerFlower: 50, minQty: 6, maxQty: 60, active: true, displayOrder: 10 },
  { id: "flw-gladiolus", name: "Gladiolus", slug: "gladiolus", pricePerFlower: 50, minQty: 6, maxQty: 50, active: true, displayOrder: 11 },
  { id: "flw-heliconia", name: "Heliconia", slug: "heliconia", pricePerFlower: 200, minQty: 6, maxQty: 30, active: true, displayOrder: 12 },
];

const SEED_CAKE_CONFIG: CakeCategoryCustomConfig = {
  weights: [
    { id: "500g", label: "500 gm", price: null, priceMultiplier: 0.55, active: true, displayOrder: 1 },
    { id: "1kg", label: "1 kg", price: null, priceMultiplier: 1.0, active: true, isDefault: true, displayOrder: 2 },
    { id: "1-5kg", label: "1.5 kg", price: null, priceMultiplier: 1.45, active: true, displayOrder: 3 },
    { id: "2kg", label: "2 kg", price: null, priceMultiplier: 1.9, active: true, displayOrder: 4 },
    { id: "2-5kg", label: "2.5 kg", price: null, priceMultiplier: 2.35, active: true, displayOrder: 5 },
  ],
};

const SEED_TABLE_DECOR_CONFIG: TableDecorCustomConfig = {
  customPricePerUnit: null,
  minQty: 6,
  maxQty: 500,
  active: true,
};

let tableReady = false;

export async function ensureCategoryCustomOptionsSchema() {
  if (tableReady) return;
  await sql`
    CREATE TABLE IF NOT EXISTS category_custom_options (
      category_key TEXT PRIMARY KEY,
      config_json TEXT NOT NULL,
      updated_at TEXT
    );
  `;

  // Seed initial defaults once per category only if missing
  const existingRows = await sql`SELECT category_key FROM category_custom_options`;
  const existingKeys = new Set((existingRows || []).map((r: any) => String(r.category_key)));

  const now = new Date().toISOString();

  if (!existingKeys.has("flower-bouquet") || !existingKeys.has("flower-basket")) {
    // Merge any custom prices already stored in legacy stem_prices if present
    let mergedFlowers = [...SEED_BOUQUET_FLOWERS];
    try {
      const spRows = await sql`SELECT * FROM stem_prices`;
      if (Array.isArray(spRows) && spRows.length > 0) {
        const seedBySlug = new Map(mergedFlowers.map((f) => [f.slug, f]));
        for (const sp of spRows) {
          const slug = slugifyOptionKey(sp.slug || sp.flower_name || "");
          if (!slug) continue;
          const existing = seedBySlug.get(slug);
          if (!existing) {
            mergedFlowers.push({
              id: `flw-${slug}`,
              name: sp.flower_name || slug,
              slug,
              pricePerFlower: Math.max(1, Number(sp.price_per_stem) || 60),
              minQty: Math.max(MIN_CUSTOMIZE_FLOWERS, Number(sp.min_stems) || MIN_CUSTOMIZE_FLOWERS),
              maxQty: Math.max(MIN_CUSTOMIZE_FLOWERS, Number(sp.max_stems) || 100),
              active: sp.active !== 0,
              displayOrder: mergedFlowers.length + 1,
            });
          }
        }
      }
    } catch {
      // ignore if stem_prices does not exist
    }

    if (!existingKeys.has("flower-bouquet")) {
      const bouquetConfig: FlowerCategoryCustomConfig = {
        flowers: mergedFlowers,
        defaultMinQty: MIN_CUSTOMIZE_FLOWERS,
        defaultMaxQty: 100,
      };
      await sql`
        INSERT INTO category_custom_options (category_key, config_json, updated_at)
        VALUES ('flower-bouquet', ${JSON.stringify(bouquetConfig)}, ${now})
        ON CONFLICT (category_key) DO NOTHING;
      `;
    }

    if (!existingKeys.has("flower-basket")) {
      const basketConfig: FlowerCategoryCustomConfig = {
        flowers: mergedFlowers.map((f) => ({
          ...f,
          id: `bsk-${f.slug}`,
          minQty: Math.max(MIN_CUSTOMIZE_FLOWERS, f.minQty),
        })),
        defaultMinQty: MIN_CUSTOMIZE_FLOWERS,
        defaultMaxQty: 100,
      };
      await sql`
        INSERT INTO category_custom_options (category_key, config_json, updated_at)
        VALUES ('flower-basket', ${JSON.stringify(basketConfig)}, ${now})
        ON CONFLICT (category_key) DO NOTHING;
      `;
    }
  }

  if (!existingKeys.has("table-decor")) {
    await sql`
      INSERT INTO category_custom_options (category_key, config_json, updated_at)
      VALUES ('table-decor', ${JSON.stringify(SEED_TABLE_DECOR_CONFIG)}, ${now})
      ON CONFLICT (category_key) DO NOTHING;
    `;
  }

  if (!existingKeys.has("cakes")) {
    await sql`
      INSERT INTO category_custom_options (category_key, config_json, updated_at)
      VALUES ('cakes', ${JSON.stringify(SEED_CAKE_CONFIG)}, ${now})
      ON CONFLICT (category_key) DO NOTHING;
    `;
  }

  tableReady = true;
}

export function sanitizeCategoryConfig(
  categoryKey: CategoryKey,
  rawConfig: any
):
  | FlowerCategoryCustomConfig
  | TableDecorCustomConfig
  | CakeCategoryCustomConfig {
  if (categoryKey === "flower-bouquet" || categoryKey === "flower-basket") {
    const rawList = Array.isArray(rawConfig?.flowers) ? rawConfig.flowers : [];
    const seenSlugs = new Set<string>();
    const flowers: FlowerCustomOption[] = [];

    for (let i = 0; i < rawList.length; i++) {
      const item = rawList[i];
      if (!item || typeof item.name !== "string" || !item.name.trim()) continue;
      const cleanName = item.name.trim();
      const slug = slugifyOptionKey(item.slug || cleanName);
      if (!slug || seenSlugs.has(slug)) continue;
      seenSlugs.add(slug);

      const pricePerFlower = Number(item.pricePerFlower);
      if (isNaN(pricePerFlower) || pricePerFlower < 0) {
        throw new Error(`Invalid price for flower "${cleanName}"`);
      }

      const minQty = Math.max(
        MIN_CUSTOMIZE_FLOWERS,
        Math.round(Number(item.minQty) || MIN_CUSTOMIZE_FLOWERS)
      );
      const maxQty = Math.max(minQty, Math.round(Number(item.maxQty) || 100));

      const prefix = categoryKey === "flower-basket" ? "bsk" : "flw";
      const id =
        typeof item.id === "string" && item.id.trim()
          ? item.id.trim()
          : `${prefix}-${slug}`;

      flowers.push({
        id,
        name: cleanName,
        slug,
        pricePerFlower: Math.round(pricePerFlower),
        minQty,
        maxQty,
        active: item.active !== false,
        displayOrder:
          item.displayOrder != null ? Number(item.displayOrder) : i + 1,
      });
    }

    const defaultMinQty = Math.max(
      MIN_CUSTOMIZE_FLOWERS,
      Math.round(Number(rawConfig?.defaultMinQty) || MIN_CUSTOMIZE_FLOWERS)
    );
    const defaultMaxQty = Math.max(
      defaultMinQty,
      Math.round(Number(rawConfig?.defaultMaxQty) || 100)
    );

    return { flowers, defaultMinQty, defaultMaxQty };
  }

  if (categoryKey === "table-decor") {
    const rawPrice = rawConfig?.customPricePerUnit;
    const customPricePerUnit =
      rawPrice !== null && rawPrice !== undefined && String(rawPrice).trim() !== ""
        ? Number(rawPrice)
        : null;
    if (
      customPricePerUnit !== null &&
      (isNaN(customPricePerUnit) || customPricePerUnit < 0)
    ) {
      throw new Error("Custom price per unit must be 0 or greater");
    }

    const minQty = Math.max(1, Math.round(Number(rawConfig?.minQty) || 6));
    const maxQty = Math.max(minQty, Math.round(Number(rawConfig?.maxQty) || 500));

    return {
      customPricePerUnit:
        customPricePerUnit !== null ? Math.round(customPricePerUnit) : null,
      minQty,
      maxQty,
      active: rawConfig?.active !== false,
    };
  }

  // cakes
  const rawWeights = Array.isArray(rawConfig?.weights) ? rawConfig.weights : [];
  const seenIds = new Set<string>();
  const weights = [];

  for (let i = 0; i < rawWeights.length; i++) {
    const w = rawWeights[i];
    if (!w || typeof w.label !== "string" || !w.label.trim()) continue;
    const cleanLabel = w.label.trim();
    const id =
      typeof w.id === "string" && w.id.trim()
        ? slugifyOptionKey(w.id)
        : slugifyOptionKey(cleanLabel);
    if (!id || seenIds.has(id)) continue;
    seenIds.add(id);

    const rawPrice =
      w.price !== null && w.price !== undefined && String(w.price).trim() !== ""
        ? Number(w.price)
        : null;
    if (rawPrice !== null && (isNaN(rawPrice) || rawPrice < 0)) {
      throw new Error(`Invalid price for weight "${cleanLabel}"`);
    }

    const rawMult =
      w.priceMultiplier !== null &&
      w.priceMultiplier !== undefined &&
      String(w.priceMultiplier).trim() !== ""
        ? Number(w.priceMultiplier)
        : rawPrice === null
        ? 1
        : null;

    weights.push({
      id,
      label: cleanLabel,
      price: rawPrice !== null ? Math.round(rawPrice) : null,
      priceMultiplier:
        rawMult !== null && !isNaN(rawMult) && rawMult > 0 ? rawMult : null,
      active: w.active !== false,
      isDefault: Boolean(w.isDefault),
      displayOrder: w.displayOrder != null ? Number(w.displayOrder) : i + 1,
    });
  }

  return { weights };
}

export async function getAllCustomOptions(
  includeInactive = false
): Promise<AllCustomOptionsConfig> {
  await ensureCategoryCustomOptionsSchema();
  const rows = await sql`SELECT category_key, config_json FROM category_custom_options`;

  const result: AllCustomOptionsConfig = {
    "flower-bouquet": {
      flowers: SEED_BOUQUET_FLOWERS,
      defaultMinQty: MIN_CUSTOMIZE_FLOWERS,
      defaultMaxQty: 100,
    },
    "flower-basket": {
      flowers: SEED_BOUQUET_FLOWERS.map((f) => ({ ...f, id: `bsk-${f.slug}` })),
      defaultMinQty: MIN_CUSTOMIZE_FLOWERS,
      defaultMaxQty: 100,
    },
    "table-decor": { ...SEED_TABLE_DECOR_CONFIG },
    cakes: { ...SEED_CAKE_CONFIG },
  };

  for (const row of rows || []) {
    const key = row.category_key as CategoryKey;
    if (!(key in result)) continue;
    try {
      const parsed =
        typeof row.config_json === "string"
          ? JSON.parse(row.config_json)
          : row.config_json;
      if (parsed && typeof parsed === "object") {
        (result as any)[key] = parsed;
      }
    } catch {
      // keep default
    }
  }

  if (!includeInactive) {
    result["flower-bouquet"] = {
      ...result["flower-bouquet"],
      flowers: (result["flower-bouquet"].flowers || []).filter((f) => f.active),
    };
    result["flower-basket"] = {
      ...result["flower-basket"],
      flowers: (result["flower-basket"].flowers || []).filter((f) => f.active),
    };
    result.cakes = {
      ...result.cakes,
      weights: (result.cakes.weights || []).filter((w) => w.active),
    };
  }

  return result;
}

export async function saveCategoryCustomOptions(
  categoryKey: CategoryKey,
  rawConfig: any
) {
  await ensureCategoryCustomOptionsSchema();
  const sanitized = sanitizeCategoryConfig(categoryKey, rawConfig);
  const now = new Date().toISOString();

  await sql`
    INSERT INTO category_custom_options (category_key, config_json, updated_at)
    VALUES (${categoryKey}, ${JSON.stringify(sanitized)}, ${now})
    ON CONFLICT (category_key) DO UPDATE SET
      config_json = EXCLUDED.config_json,
      updated_at = EXCLUDED.updated_at;
  `;

  return sanitized;
}
