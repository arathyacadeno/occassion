/**
 * Delivery Configuration
 * -----------------------
 * Configurable shop locations, delivery tiers and service rules.
 * Uses exact configured shop address and road distance tiers.
 */

export interface ShopConfig {
  id: string;
  name: string;
  address: string;
  pinCode: string;
  /** Latitude of the shop (WGS84) */
  lat: number;
  /** Longitude of the shop (WGS84) */
  lng: number;
}

export interface DeliveryTier {
  /** Upper limit in km (inclusive, null = beyond all tiers → unavailable) */
  maxKm: number | null;
  /** Delivery charge in INR (null = unavailable) */
  charge: number | null;
  label: string;
}

export interface DeliveryZoneConfig {
  shopId: string;
  tiers: DeliveryTier[];
}

// ---------------------------------------------------------------------------
// Shop Locations (Exact Configured Address)
// ---------------------------------------------------------------------------
export const SHOPS: ShopConfig[] = [
  {
    id: "occasions-main",
    name: "Occasions Florist – Kozhikode Main",
    address: "Near CH Flyover, Kannur Road, Calicut, Kerala, 673001",
    pinCode: "673001",
    lat: 11.2588,
    lng: 75.7804,
  },
];

// Default shop used when no shopId is specified
export const DEFAULT_SHOP_ID = "occasions-main";

// ---------------------------------------------------------------------------
// Delivery Tiers
// - 0–5 km: Free delivery (₹0)
// - Above 5 km and up to 20 km: ₹150
// - Above 20 km and up to 30 km: ₹300
// - Above 30 km and up to 40 km: ₹400
// - Above 40 km and up to 50 km: ₹500
// - Above 50 km: Continue adding ₹100 for every additional 10 km band
// ---------------------------------------------------------------------------
export const DELIVERY_ZONES: DeliveryZoneConfig[] = [
  {
    shopId: "occasions-main",
    tiers: [
      { maxKm: 5, charge: 0, label: "Free delivery" },
      { maxKm: 20, charge: 150, label: "₹150 delivery charge" },
      { maxKm: 30, charge: 300, label: "₹300 delivery charge" },
      { maxKm: 40, charge: 400, label: "₹400 delivery charge" },
      { maxKm: 50, charge: 500, label: "₹500 delivery charge" },
    ],
  },
];

export interface DeliveryTierEval {
  id?: string;
  min_km: number;
  max_km: number;
  charge: number;
  label?: string;
  active?: number;
}

/**
 * Pure calculation helper to evaluate distance against delivery tiers.
 * Strictly implements the predefined distance bands from Shop PIN 673001:
 * - 0–5 km: FREE
 * - Above 5 km and up to 20 km: ₹150
 * - Above 20 km and up to 30 km: ₹300
 * - Above 30 km and up to 40 km: ₹400
 * - Above 40 km and up to 50 km: ₹500
 * - Above 50 km: Continue adding ₹100 for every additional 10 km band
 */
export function calculateDeliveryChargeFromDistance(
  distanceKm: number,
  _customTiers?: DeliveryTierEval[]
): {
  charge: number;
  tier_label: string;
  serviceable: boolean;
  message: string;
} {
  if (isNaN(distanceKm) || distanceKm < 0) {
    return {
      charge: 0,
      tier_label: "Invalid distance",
      serviceable: false,
      message: "Unable to calculate delivery distance.",
    };
  }

  // 0–5 km: FREE
  if (distanceKm <= 5.0) {
    return {
      charge: 0,
      tier_label: "Free delivery",
      serviceable: true,
      message: "Delivery available (Free delivery within 5 km)",
    };
  }

  // Above 5 km and up to 20 km: ₹150
  if (distanceKm <= 20.0) {
    return {
      charge: 150,
      tier_label: "₹150 delivery charge",
      serviceable: true,
      message: "Delivery available (₹150 delivery charge)",
    };
  }

  // Above 20 km and up to 30 km: ₹300
  if (distanceKm <= 30.0) {
    return {
      charge: 300,
      tier_label: "₹300 delivery charge",
      serviceable: true,
      message: "Delivery available (₹300 delivery charge)",
    };
  }

  // Above 30 km and up to 40 km: ₹400
  if (distanceKm <= 40.0) {
    return {
      charge: 400,
      tier_label: "₹400 delivery charge",
      serviceable: true,
      message: "Delivery available (₹400 delivery charge)",
    };
  }

  // Above 40 km and up to 50 km: ₹500
  if (distanceKm <= 50.0) {
    return {
      charge: 500,
      tier_label: "₹500 delivery charge",
      serviceable: true,
      message: "Delivery available (₹500 delivery charge)",
    };
  }

  // Above 50 km: Continue adding ₹100 for every additional 10 km band
  const extraKm = distanceKm - 50.0;
  const additionalBands = Math.ceil(extraKm / 10.0);
  const charge = 500 + additionalBands * 100;

  return {
    charge,
    tier_label: `₹${charge} delivery charge`,
    serviceable: true,
    message: `Delivery available (₹${charge} delivery charge)`,
  };
}
