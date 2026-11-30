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
// - Beyond 50 km: Delivery unavailable
// ---------------------------------------------------------------------------
export const MAX_DELIVERY_DISTANCE_KM = 50.0;
export const BEYOND_50KM_MESSAGE =
  "Sorry! Delivery is currently available only within 50 km of Calicut.";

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
 * Strictly implements the distance bands from Shop PIN 673001:
 * - 0–5 km: FREE (₹0)
 * - Above 5 km and up to 20 km: ₹150
 * - Above 20 km and up to 30 km: ₹300
 * - Above 30 km and up to 40 km: ₹400
 * - Above 40 km and up to 50 km: ₹500
 * - Beyond 50 km: Not available
 *
 * Never calculates additional charges beyond 50 km. Rejects locations beyond 50 km.
 */
export function calculateDeliveryChargeFromDistance(
  distanceKm: number,
  customTiers?: DeliveryTierEval[]
): {
  charge: number | null;
  tier_label: string;
  serviceable: boolean;
  message: string;
} {
  if (isNaN(distanceKm) || distanceKm < 0) {
    return {
      charge: null,
      tier_label: "Invalid distance",
      serviceable: false,
      message: "Unable to calculate delivery distance.",
    };
  }

  // Strict 50 km boundary enforcement across the website
  if (distanceKm > MAX_DELIVERY_DISTANCE_KM) {
    return {
      charge: null,
      tier_label: "Delivery unavailable",
      serviceable: false,
      message: BEYOND_50KM_MESSAGE,
    };
  }

  // 1. If custom tiers (from database or configuration) are provided, evaluate them
  const activeTiers =
    customTiers && customTiers.length > 0
      ? customTiers
          .filter((t) => t.active !== 0)
          .sort((a, b) => a.min_km - b.min_km || a.max_km - b.max_km)
      : null;

  if (activeTiers && activeTiers.length > 0) {
    // Check if distance falls within any defined tier
    for (const tier of activeTiers) {
      const minCheck = tier.min_km === 0 ? distanceKm >= 0 : distanceKm > tier.min_km;
      if (minCheck && distanceKm <= tier.max_km) {
        const label =
          tier.label ||
          (tier.charge === 0 ? "Free delivery" : `₹${tier.charge} delivery charge`);
        return {
          charge: tier.charge,
          tier_label: label,
          serviceable: true,
          message:
            tier.charge === 0
              ? `Delivery available (${label} within ${tier.max_km} km)`
              : `Delivery available (${label})`,
        };
      }
    }

    // Beyond highest configured tier or beyond 50 km: strictly unavailable
    return {
      charge: null,
      tier_label: "Delivery unavailable",
      serviceable: false,
      message: BEYOND_50KM_MESSAGE,
    };
  }

  // 2. Default Configured Slabs from Shop PIN 673001:
  // - 0–5 km: Free (₹0)
  if (distanceKm <= 5.0) {
    return {
      charge: 0,
      tier_label: "Free delivery",
      serviceable: true,
      message: "Delivery available (Free delivery within 5 km)",
    };
  }

  // - Above 5 km and up to 20 km: ₹150
  if (distanceKm <= 20.0) {
    return {
      charge: 150,
      tier_label: "₹150 delivery charge",
      serviceable: true,
      message: "Delivery available (₹150 delivery charge)",
    };
  }

  // - Above 20 km and up to 30 km: ₹300
  if (distanceKm <= 30.0) {
    return {
      charge: 300,
      tier_label: "₹300 delivery charge",
      serviceable: true,
      message: "Delivery available (₹300 delivery charge)",
    };
  }

  // - Above 30 km and up to 40 km: ₹400
  if (distanceKm <= 40.0) {
    return {
      charge: 400,
      tier_label: "₹400 delivery charge",
      serviceable: true,
      message: "Delivery available (₹400 delivery charge)",
    };
  }

  // - Above 40 km and up to 50 km: ₹500
  if (distanceKm <= 50.0) {
    return {
      charge: 500,
      tier_label: "₹500 delivery charge",
      serviceable: true,
      message: "Delivery available (₹500 delivery charge)",
    };
  }

  // - Beyond 50 km: Strictly unavailable
  return {
    charge: null,
    tier_label: "Delivery unavailable",
    serviceable: false,
    message: BEYOND_50KM_MESSAGE,
  };
}
