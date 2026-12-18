/**
 * Delivery Service
 * ----------------
 * Core business logic for PIN & Address validation, road distance calculation,
 * and delivery charge computation.
 *
 * Rules:
 * - Up to 5 km: Free delivery (₹0)
 * - More than 5 km and up to 20 km: ₹150
 * - More than 20 km and up to 30 km: ₹300
 * - More than 30 km and up to 40 km: ₹400
 * - More than 40 km and up to 50 km: ₹500
 * - More than 50 km: Delivery unavailable
 */

import {
  SHOPS,
  DEFAULT_SHOP_ID,
  MAX_DELIVERY_DISTANCE_KM,
  BEYOND_50KM_MESSAGE,
  calculateDeliveryChargeFromDistance,
  type ShopConfig,
  type DeliveryTierEval,
} from "./config";

export {
  calculateDeliveryChargeFromDistance,
  calculateDeliveryChargeFromDistance as calculateDeliveryCharge,
};
import { PIN_COORDS, resolveIndianPinCentroid, getPinCoords, type PinCoords } from "./pins";
import { query } from "../db/mysql";
import type { RowDataPacket } from "mysql2";

let inMemoryTiersCache: DeliveryTierEval[] = [];

export async function fetchActiveDeliveryTiers(): Promise<DeliveryTierEval[]> {
  try {
    const rows = await query<RowDataPacket[]>(
      `SELECT id, min_km, max_km, charge, label, active, display_order
       FROM delivery_tiers
       WHERE active = 1
       ORDER BY display_order ASC, min_km ASC`
    );
    if (rows && rows.length > 0) {
      inMemoryTiersCache = (rows as any[]).map((r) => ({
        id: String(r.id),
        min_km: Number(r.min_km),
        max_km: Number(r.max_km),
        charge: Number(r.charge),
        label: String(r.label || ""),
        active: Number(r.active ?? 1),
      }));
      return inMemoryTiersCache;
    }
  } catch (err) {
    console.warn("fetchActiveDeliveryTiers warning, using fallback:", err);
  }
  return inMemoryTiersCache;
}

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

export interface DeliveryAddressDetails {
  houseBuilding?: string;
  street?: string;
  landmark?: string;
  area?: string;
  city?: string;
  state?: string;
  pinCode?: string;
}

export interface DeliveryCheckInput {
  pinCode?: string;
  query?: string;
  address?: string | DeliveryAddressDetails;
  /** Optional – defaults to DEFAULT_SHOP_ID */
  shopId?: string;
}

export interface DeliveryCheckResult {
  serviceable: boolean;
  pinCode?: string | null;
  distance_km: number | null;
  delivery_charge: number | null;
  area: string | null;
  district: string | null;
  state: string | null;
  message: string;
  tier_label: string | null;
  calculation_method?: "google_matrix" | "osrm_road" | "haversine_circuity";
  origin_address?: string;
  destination_address?: string;
}

// ---------------------------------------------------------------------------
// Location search helper (autocomplete)
// ---------------------------------------------------------------------------

export interface LocationSearchResult {
  pinCode: string;
  area: string;
  district: string;
  state: string;
}

export function searchLocations(query: string): LocationSearchResult[] {
  const q = query.trim().toLowerCase();
  if (!q || q.length < 2) return [];

  const results: LocationSearchResult[] = [];
  for (const [pin, info] of Object.entries(PIN_COORDS)) {
    if (
      pin.startsWith(q) ||
      info.area.toLowerCase().includes(q) ||
      info.district.toLowerCase().includes(q) ||
      info.state.toLowerCase().includes(q)
    ) {
      results.push({
        pinCode: pin,
        area: info.area,
        district: info.district,
        state: info.state,
      });
      if (results.length >= 8) break;
    }
  }
  return results;
}

// ---------------------------------------------------------------------------
// Haversine distance formula (straight-line km)
// ---------------------------------------------------------------------------

export function haversineKm(
  lat1: number, lng1: number,
  lat2: number, lng2: number,
): number {
  const R = 6371; // Earth radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/**
 * Accurately estimates road distance from shop coordinates using Kerala regional highway geometry.
 * - City Center (< 3.5 km straight-line): 0–5 km FREE band.
 * - NH 66 Coastal Corridor (North/South towards Koyilandy, Vadakara, Thalassery, Kannur): 1.10x circuity.
 * - Eastern Ghats / Hill routes (Thamarassery, Wayanad): 1.28x circuity.
 * - Other regional routes: 1.18x circuity.
 */
export function computeRoadDistanceEstimate(
  shopLat: number,
  shopLng: number,
  destLat: number,
  destLng: number
): number {
  const straightKm = haversineKm(shopLat, shopLng, destLat, destLng);
  if (straightKm < 3.5) {
    return parseFloat(Math.min(straightKm * 1.15, 4.8).toFixed(1));
  }
  const isCoastalCorridor = destLng <= 75.75 && Math.abs(destLat - shopLat) > 0.15;
  const isEasternGhats = destLng > 75.88;
  const circuity = isCoastalCorridor ? 1.10 : isEasternGhats ? 1.28 : 1.18;
  return parseFloat((straightKm * circuity).toFixed(1));
}

// ---------------------------------------------------------------------------
// PIN & Address validation helpers
// ---------------------------------------------------------------------------

export function extractPinCode(input?: string | null): string | null {
  if (!input || typeof input !== "string") return null;
  const trimmed = input.trim();
  // 1. Direct 6-digit PIN (starts with 1-9)
  if (/^[1-9]\d{5}$/.test(trimmed)) return trimmed;
  // 2. 6-digit PIN with word boundary inside string (e.g. "670672, Aniyaram, Kannur, India" or "Kozhikode 673001")
  const match = trimmed.match(/\b([1-9]\d{5})\b/);
  if (match) return match[1];
  // 3. Spaced digits e.g. "670 672"
  const spaced = trimmed.match(/\b([1-9]\d{2})\s+(\d{3})\b/);
  if (spaced) return `${spaced[1]}${spaced[2]}`;
  // 4. Any clean digits only
  const digitsOnly = trimmed.replace(/\D/g, "");
  if (/^[1-9]\d{5}$/.test(digitsOnly)) return digitsOnly;
  return null;
}

export function normalisePin(pin: string): string {
  const extracted = extractPinCode(pin);
  if (extracted) return extracted;
  return pin.replace(/\s+/g, "").trim();
}

export function isValidPinFormat(pin: string): boolean {
  if (extractPinCode(pin)) return true;
  return /^[1-9]\d{5}$/.test(normalisePin(pin));
}

export function formatFullAddress(
  address?: string | DeliveryAddressDetails,
  fallbackPin?: string
): string {
  if (!address) return fallbackPin || "";
  if (typeof address === "string") return address.trim();

  const parts = [
    address.houseBuilding,
    address.street,
    address.landmark,
    address.area,
    address.city || "Kozhikode",
    address.state || "Kerala",
    address.pinCode || fallbackPin,
  ]
    .filter(Boolean)
    .map((s) => String(s).trim())
    .filter(Boolean);

  return parts.join(", ");
}

// ---------------------------------------------------------------------------
// Geocoding & Road Distance Computation
// ---------------------------------------------------------------------------

async function fetchGoogleDistanceMatrixKm(
  originAddress: string,
  destinationAddress: string,
  apiKey: string
): Promise<number | null> {
  try {
    const url = `https://maps.googleapis.com/maps/api/distancematrix/json?origins=${encodeURIComponent(
      originAddress
    )}&destinations=${encodeURIComponent(destinationAddress)}&key=${apiKey}`;

    const res = await fetch(url, { signal: AbortSignal.timeout(4000) });
    const data = await res.json();

    if (
      data.status === "OK" &&
      data.rows?.[0]?.elements?.[0]?.status === "OK" &&
      typeof data.rows[0].elements[0].distance?.value === "number"
    ) {
      const distanceMeters = data.rows[0].elements[0].distance.value;
      return parseFloat((distanceMeters / 1000).toFixed(1));
    }
  } catch (err) {
    console.warn("[DistanceMatrix] Google API lookup error:", err);
  }
  return null;
}

async function fetchOsrmRoadDistanceKm(
  originLng: number,
  originLat: number,
  destLng: number,
  destLat: number
): Promise<number | null> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${originLng},${originLat};${destLng},${destLat}?overview=false`;
    const res = await fetch(url, { signal: AbortSignal.timeout(3500) });
    const data = await res.json();

    if (data.code === "Ok" && data.routes?.[0]?.distance) {
      const distanceMeters = data.routes[0].distance;
      return parseFloat((distanceMeters / 1000).toFixed(1));
    }
  } catch (err) {
    console.warn("[OSRM] Driving route calculation error:", err);
  }
  return null;
}

async function resolveCoordinatesExternal(
  query: string
): Promise<{ lat: number; lng: number; area?: string; district?: string; state?: string } | null> {
  try {
    const extractedPin = extractPinCode(query);
    const pinToLookup = extractedPin || (isValidPinFormat(query) ? normalisePin(query) : null);

    // If 6-digit PIN, query Postal PIN Code API with centroid fallback
    if (pinToLookup) {
      try {
        const pinRes = await fetch(`https://api.postalpincode.in/pincode/${pinToLookup}`, {
          signal: AbortSignal.timeout(3000),
        });
        const pinData = await pinRes.json();
        if (pinData?.[0]?.Status === "Success" && pinData[0].PostOffice?.[0]) {
          const po = pinData[0].PostOffice[0];
          // Geocode PostOffice name and District
          const geoQuery = `${po.Name}, ${po.District}, Kerala, India`;
          try {
            const nomRes = await fetch(
              `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
                geoQuery
              )}&limit=1`,
              {
                headers: { "User-Agent": "OccasionsFlorist/1.0" },
                signal: AbortSignal.timeout(3000),
              }
            );
            const nomData = await nomRes.json();
            if (nomData && nomData[0]?.lat && nomData[0]?.lon) {
              return {
                lat: parseFloat(nomData[0].lat),
                lng: parseFloat(nomData[0].lon),
                area: po.Name,
                district: po.District,
                state: po.State,
              };
            }
          } catch {}

          // Fallback with verified centroid for this postal district
          const centroid = resolveIndianPinCentroid(pinToLookup);
          if (centroid) {
            return {
              lat: centroid.lat,
              lng: centroid.lng,
              area: po.Name || centroid.area,
              district: po.District || centroid.district,
              state: po.State || centroid.state,
            };
          }
        }
      } catch (e) {
        console.warn("[PostalAPI] External postal lookup warning:", e);
      }

      // If network call timed out or failed, resolve via postal centroid directly
      const centroid = resolveIndianPinCentroid(pinToLookup);
      if (centroid) {
        return centroid;
      }
    } else if (query && query.trim().length >= 3) {
      // General place name query (e.g. "Aniyaram, Kannur" or "Thalassery")
      try {
        const geoQuery = query.toLowerCase().includes("india") ? query : `${query}, Kerala, India`;
        const nomRes = await fetch(
          `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
            geoQuery
          )}&limit=1`,
          {
            headers: { "User-Agent": "OccasionsFlorist/1.0" },
            signal: AbortSignal.timeout(3000),
          }
        );
        const nomData = await nomRes.json();
        if (nomData && nomData[0]?.lat && nomData[0]?.lon) {
          return {
            lat: parseFloat(nomData[0].lat),
            lng: parseFloat(nomData[0].lon),
            area: query.split(",")[0].trim(),
            district: query.split(",")[1]?.trim() || "Kerala",
            state: "Kerala",
          };
        }
      } catch {}
    }
  } catch (err) {
    console.warn("[Geocode] External location lookup error:", err);
  }
  return null;
}

// ---------------------------------------------------------------------------
// Main Service Functions (Async & Sync)
// ---------------------------------------------------------------------------

/**
 * Calculates road distance and delivery charge asynchronously using
 * Google Maps / OSRM mapping APIs with verified fallback.
 */
export async function checkDeliveryAsync(
  input: DeliveryCheckInput
): Promise<DeliveryCheckResult> {
  const rawInput = (
    input.pinCode ||
    (typeof input.address === "object" ? input.address.pinCode : "") ||
    input.query ||
    ""
  ).trim();

  if (!rawInput || rawInput.length < 2) {
    return {
      serviceable: false,
      pinCode: "",
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      state: null,
      message: "Please enter a valid 6-digit Indian PIN code.",
      tier_label: null,
    };
  }

  let pin = extractPinCode(rawInput) || normalisePin(rawInput);
  let customerCoords: PinCoords | undefined;

  // 1. Direct PIN lookup in pre-compiled coordinate database
  if (isValidPinFormat(pin)) {
    customerCoords = PIN_COORDS[pin];
  }

  // 2. Location name match if PIN wasn't matched
  if (!customerCoords && rawInput.length >= 3) {
    const lower = rawInput.toLowerCase();
    for (const [p, info] of Object.entries(PIN_COORDS)) {
      if (
        info.area.toLowerCase() === lower ||
        info.area.toLowerCase().includes(lower) ||
        info.district.toLowerCase() === lower
      ) {
        pin = p;
        customerCoords = info;
        break;
      }
    }
  }

  // 3. Fallback to external geocoding for newly added or unknown PIN codes
  if (!customerCoords && isValidPinFormat(pin)) {
    const external = await resolveCoordinatesExternal(pin);
    if (external) {
      customerCoords = {
        lat: external.lat,
        lng: external.lng,
        area: external.area || "Kozhikode District",
        district: external.district || "Kozhikode",
        state: external.state || "Kerala",
      };
    }
  }

  // 4. Fallback to Indian Postal Centroid Resolver (ensures every valid 6-digit PIN resolves)
  if (!customerCoords && isValidPinFormat(pin)) {
    customerCoords = resolveIndianPinCentroid(pin);
  }

  // If location cannot be resolved (not a valid 6-digit PIN)
  if (!customerCoords || !isValidPinFormat(pin)) {
    return {
      serviceable: false,
      pinCode: isValidPinFormat(pin) ? pin : null,
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      state: null,
      message: "Invalid PIN code. Please enter a valid 6-digit Indian PIN code.",
      tier_label: null,
    };
  }

  // Resolve shop origin (exact configured address)
  const shopId = input.shopId ?? DEFAULT_SHOP_ID;
  const shop: ShopConfig | undefined = SHOPS.find((s) => s.id === shopId);
  if (!shop) {
    return {
      serviceable: false,
      pinCode: pin,
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      state: null,
      message: "Shop configuration error. Please contact support.",
      tier_label: null,
    };
  }

  const destinationAddress = formatFullAddress(input.address, pin);

  // 4. Calculate Road Distance using Available APIs
  let roadDistanceKm: number | null = null;
  let calculationMethod: "google_matrix" | "osrm_road" | "haversine_circuity" = "osrm_road";

  // If destination is Shop PIN 673001, road distance is 0 km (FREE delivery)
  if (pin === "673001" || pin === shop.pinCode) {
    roadDistanceKm = 0.0;
    calculationMethod = "haversine_circuity";
  }

  // Option A: Google Maps Distance Matrix API (if key configured)
  const googleKey =
    process.env.GOOGLE_MAPS_API_KEY ||
    process.env.NEXT_PUBLIC_GOOGLE_MAPS_KEY ||
    process.env.DISTANCE_MATRIX_API_KEY;

  if (roadDistanceKm === null && googleKey) {
    const destForGoogle = destinationAddress || `${customerCoords.lat},${customerCoords.lng}`;
    roadDistanceKm = await fetchGoogleDistanceMatrixKm(shop.address, destForGoogle, googleKey);
    if (roadDistanceKm !== null) {
      calculationMethod = "google_matrix";
    }
  }

  // Option B: OSRM Driving Road Distance API (Real OpenStreetMap road network)
  if (roadDistanceKm === null) {
    roadDistanceKm = await fetchOsrmRoadDistanceKm(
      shop.lng,
      shop.lat,
      customerCoords.lng,
      customerCoords.lat
    );
    if (roadDistanceKm !== null) {
      calculationMethod = "osrm_road";
    }
  }

  // Option C: Safe Mathematical Fallback with Kerala Road Geometry
  if (roadDistanceKm === null) {
    roadDistanceKm = computeRoadDistanceEstimate(
      shop.lat,
      shop.lng,
      customerCoords.lat,
      customerCoords.lng
    );
    calculationMethod = "haversine_circuity";
  }

  // 5. Apply Delivery Charge Rules (Dynamic Database Tiers or Predefined Tiers)
  const dbTiers = await fetchActiveDeliveryTiers();
  const tierResult = calculateDeliveryChargeFromDistance(roadDistanceKm, dbTiers);

  const isWithin50Km =
    tierResult.serviceable &&
    roadDistanceKm !== null &&
    roadDistanceKm <= MAX_DELIVERY_DISTANCE_KM;

  return {
    serviceable: isWithin50Km,
    pinCode: pin,
    distance_km: roadDistanceKm,
    delivery_charge: isWithin50Km ? tierResult.charge : null,
    area: customerCoords.area,
    district: customerCoords.district,
    state: customerCoords.state,
    message: isWithin50Km
      ? tierResult.message
      : roadDistanceKm !== null && roadDistanceKm > MAX_DELIVERY_DISTANCE_KM
      ? BEYOND_50KM_MESSAGE
      : tierResult.message,
    tier_label: isWithin50Km ? tierResult.tier_label : "Delivery unavailable",
    calculation_method: calculationMethod,
    origin_address: shop.address,
    destination_address: destinationAddress,
  };
}

/**
 * Synchronous delivery check helper (uses local coordinates and road circuity factor).
 * Used for instant fallbacks and fast offline tests.
 */
export function checkDelivery(input: DeliveryCheckInput): DeliveryCheckResult {
  const rawInput = (
    input.pinCode ||
    (typeof input.address === "object" ? input.address.pinCode : "") ||
    input.query ||
    ""
  ).trim();

  if (!rawInput || rawInput.length < 2) {
    return {
      serviceable: false,
      pinCode: "",
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      state: null,
      message: "Please enter a valid 6-digit Indian PIN code.",
      tier_label: null,
    };
  }

  let pin = extractPinCode(rawInput) || normalisePin(rawInput);
  let customerCoords: PinCoords | undefined;

  if (isValidPinFormat(pin)) {
    customerCoords = PIN_COORDS[pin] || resolveIndianPinCentroid(pin);
  } else if (rawInput.length >= 3) {
    const lower = rawInput.toLowerCase();
    for (const [p, info] of Object.entries(PIN_COORDS)) {
      if (
        info.area.toLowerCase() === lower ||
        info.area.toLowerCase().includes(lower) ||
        info.district.toLowerCase() === lower
      ) {
        pin = p;
        customerCoords = info;
        break;
      }
    }
  }

  if (!customerCoords && isValidPinFormat(pin)) {
    customerCoords = resolveIndianPinCentroid(pin);
  }

  if (!customerCoords || !isValidPinFormat(pin)) {
    return {
      serviceable: false,
      pinCode: null,
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      state: null,
      message: "Invalid PIN code. Please enter a valid 6-digit Indian PIN code.",
      tier_label: null,
    };
  }

  const shopId = input.shopId ?? DEFAULT_SHOP_ID;
  const shop: ShopConfig | undefined = SHOPS.find((s) => s.id === shopId);
  if (!shop) {
    return {
      serviceable: false,
      pinCode: pin,
      distance_km: null,
      delivery_charge: null,
      area: null,
      district: null,
      state: null,
      message: "Shop configuration error. Please contact support.",
      tier_label: null,
    };
  }

  // Calculate road distance
  let distanceKm: number;
  if (pin === "673001" || pin === shop.pinCode) {
    distanceKm = 0.0;
  } else {
    distanceKm = computeRoadDistanceEstimate(
      shop.lat,
      shop.lng,
      customerCoords.lat,
      customerCoords.lng
    );
  }

  const tierResult = calculateDeliveryChargeFromDistance(
    distanceKm,
    inMemoryTiersCache.length > 0 ? inMemoryTiersCache : undefined
  );

  const isWithin50Km =
    tierResult.serviceable &&
    distanceKm !== null &&
    distanceKm <= MAX_DELIVERY_DISTANCE_KM;

  return {
    serviceable: isWithin50Km,
    pinCode: pin,
    distance_km: distanceKm,
    delivery_charge: isWithin50Km ? tierResult.charge : null,
    area: customerCoords.area,
    district: customerCoords.district,
    state: customerCoords.state,
    message: isWithin50Km
      ? tierResult.message
      : distanceKm !== null && distanceKm > MAX_DELIVERY_DISTANCE_KM
      ? BEYOND_50KM_MESSAGE
      : tierResult.message,
    tier_label: isWithin50Km ? tierResult.tier_label : "Delivery unavailable",
    calculation_method: "haversine_circuity",
    origin_address: shop.address,
  };
}
