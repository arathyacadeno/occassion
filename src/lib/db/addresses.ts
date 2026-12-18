import { execute, withTransaction } from "@/lib/db/mysql";
import type { RowDataPacket } from "mysql2";

export interface SavedAddressInput {
  userId: string;
  addressId?: string;
  fullName: string;
  phone: string;
  house: string;
  street?: string;
  area?: string;
  city?: string;
  state?: string;
  pinCode: string;
  latitude?: number | null;
  longitude?: number | null;
  type?: string;
  isDefault?: boolean;
}

export interface FormattedSavedAddress {
  id: string;
  fullName: string;
  phone: string;
  house: string;
  street: string;
  area: string;
  city: string;
  state: string;
  pinCode: string;
  latitude: number | null;
  longitude: number | null;
  type: string;
  isDefault: boolean;
  createdAt?: string;
}

function normalizeText(value?: string | null): string {
  return String(value || "")
    .trim()
    .replace(/\s+/g, " ")
    .toLowerCase();
}

function normalizePhoneKey(phone?: string | null): string {
  const digits = String(phone || "").replace(/\D/g, "");
  return digits.length > 10 ? digits.slice(-10) : digits;
}

export function sanitizeAddressType(type?: string | null): string {
  const cleaned = String(type || "")
    .trim()
    .replace(/\s+/g, " ")
    .slice(0, 40);
  return cleaned || "Home";
}

export function validateAddressInput(input: {
  fullName?: string | null;
  phone?: string | null;
  house?: string | null;
  pinCode?: string | null;
}): string | null {
  if (!String(input.fullName || "").trim()) {
    return "Recipient full name is required.";
  }
  const phoneDigits = String(input.phone || "").replace(/\D/g, "");
  const normalizedPhone =
    phoneDigits.length === 12 && phoneDigits.startsWith("91")
      ? phoneDigits.slice(2)
      : phoneDigits;
  if (!/^\d{10}$/.test(normalizedPhone)) {
    return "Please enter a valid 10-digit mobile number.";
  }
  if (!String(input.house || "").trim()) {
    return "House / Flat / Building is required.";
  }
  if (!/^\d{6}$/.test(String(input.pinCode || "").trim())) {
    return "Please enter a valid 6-digit PIN code.";
  }
  return null;
}

/**
 * Canonical deduplication key for comparing two saved addresses of the same user.
 * Includes normalized address type so distinct types (e.g. Home vs Office) are preserved.
 */
export function buildAddressDedupeKey(addr: {
  fullName?: string | null;
  full_name?: string | null;
  phone?: string | null;
  house?: string | null;
  street?: string | null;
  area?: string | null;
  pinCode?: string | null;
  pin_code?: string | null;
  type?: string | null;
}): string {
  const name = normalizeText(addr.fullName ?? addr.full_name);
  const phone = normalizePhoneKey(addr.phone);
  const house = normalizeText(addr.house);
  const street = normalizeText(addr.street);
  const area = normalizeText(addr.area);
  const pin = normalizeText(addr.pinCode ?? addr.pin_code).replace(/\D/g, "");
  const typeKey = normalizeText(addr.type || "Home");
  return `${typeKey}|${name}|${phone}|${house}|${street}|${area}|${pin}`;
}

export function formatDbAddressRow(r: any): FormattedSavedAddress {
  return {
    id: r.id,
    fullName: r.full_name,
    phone: r.phone,
    house: r.house,
    street: r.street || "",
    area: r.area || "",
    city: r.city || "Kozhikode (Calicut)",
    state: r.state || "Kerala",
    pinCode: r.pin_code,
    latitude: r.latitude === null || r.latitude === undefined ? null : Number(r.latitude),
    longitude: r.longitude === null || r.longitude === undefined ? null : Number(r.longitude),
    type: r.type || "Home",
    isDefault: Boolean(r.is_default),
    createdAt: r.created_at,
  };
}

/**
 * Deduplicates an ordered list of DB address rows (is_default DESC, updated_at DESC),
 * cleans up duplicate DB rows for that user, and preserves default flag on the kept row.
 */
export async function deduplicateUserAddressRows(
  userId: string,
  neonRows: any[]
): Promise<FormattedSavedAddress[]> {
  if (!neonRows || neonRows.length === 0) return [];

  const seen = new Map<string, { kept: any; hasDefault: boolean }>();
  const duplicateIds: string[] = [];

  for (const row of neonRows) {
    const key = buildAddressDedupeKey(row);
    const existing = seen.get(key);
    if (!existing) {
      seen.set(key, { kept: row, hasDefault: Boolean(row.is_default) });
    } else {
      if (row.is_default) {
        existing.hasDefault = true;
      }
      duplicateIds.push(row.id);
    }
  }

  if (duplicateIds.length > 0) {
    try {
      for (const dupId of duplicateIds) {
        await execute(`DELETE FROM addresses WHERE id = ? AND user_id = ?`, [dupId, userId]);
      }
      for (const { kept, hasDefault } of seen.values()) {
        if (hasDefault && !kept.is_default) {
          await execute(
            `UPDATE addresses SET is_default = 1 WHERE id = ? AND user_id = ?`,
            [kept.id, userId]
          );
          kept.is_default = 1;
        }
      }
    } catch (cleanupErr) {
      console.warn("[Addresses] Non-blocking duplicate cleanup warning:", cleanupErr);
    }
  }

  return Array.from(seen.values()).map(({ kept }) => formatDbAddressRow(kept));
}

/**
 * Inserts a new saved address or updates & reuses an existing identical address for the user.
 */
export async function upsertUserSavedAddress(
  input: SavedAddressInput
): Promise<{
  addressId: string;
  address: FormattedSavedAddress;
  deduplicated: boolean;
}> {
  const cleanName = input.fullName.trim();
  const cleanPhone = input.phone.trim();
  const cleanHouse = input.house.trim();
  const cleanStreet = (input.street || "").trim();
  const cleanArea = (input.area || "").trim();
  const cleanCity = (input.city || "Kozhikode (Calicut)").trim();
  const cleanState = (input.state || "Kerala").trim();
  const cleanPin = input.pinCode.trim();
  const cleanType = sanitizeAddressType(input.type);

  return withTransaction(async (conn) => {
    const [existingRows] = await conn.query<RowDataPacket[]>(
      `SELECT
        id, full_name, phone, house, street, area, city, state, pin_code,
        latitude, longitude, type, is_default, created_at, updated_at
       FROM addresses
       WHERE user_id = ?
       ORDER BY is_default DESC, updated_at DESC`,
      [input.userId]
    );

    const incomingKey = buildAddressDedupeKey({
      fullName: cleanName,
      phone: cleanPhone,
      house: cleanHouse,
      street: cleanStreet,
      area: cleanArea,
      pinCode: cleanPin,
      type: cleanType,
    });

    const matchingRow = input.addressId
      ? existingRows.find((row: any) => String(row.id) === input.addressId)
      : existingRows.find((row: any) => buildAddressDedupeKey(row) === incomingKey);

    if (input.addressId && !matchingRow) {
      throw new Error("Saved address not found for this customer.");
    }

    if (matchingRow) {
      const resolvedType =
        input.addressId && input.type === undefined
          ? sanitizeAddressType(matchingRow.type)
          : cleanType;
      const resolvedKey = buildAddressDedupeKey({
        fullName: cleanName,
        phone: cleanPhone,
        house: cleanHouse,
        street: cleanStreet,
        area: cleanArea,
        pinCode: cleanPin,
        type: resolvedType,
      });
      const duplicateRows = input.addressId
        ? existingRows.filter(
            (row: any) =>
              String(row.id) !== String(matchingRow.id) &&
              buildAddressDedupeKey(row) === resolvedKey
          )
        : [];
      const shouldMakeDefault = input.addressId
        ? input.isDefault === undefined
          ? Boolean(matchingRow.is_default || duplicateRows.some((row: any) => row.is_default))
          : Boolean(input.isDefault)
        : Boolean(input.isDefault || matchingRow.is_default);

      if (shouldMakeDefault) {
        await conn.execute(
          `UPDATE addresses
           SET is_default = 0
           WHERE user_id = ? AND id != ?`,
          [input.userId, matchingRow.id]
        );
      }

      const resolvedLat =
        input.latitude !== undefined && input.latitude !== null
          ? Number(input.latitude)
          : matchingRow.latitude;
      const resolvedLng =
        input.longitude !== undefined && input.longitude !== null
          ? Number(input.longitude)
          : matchingRow.longitude;

      await conn.execute(
        `UPDATE addresses
         SET full_name = ?,
             phone = ?,
             house = ?,
             street = ?,
             area = ?,
             city = ?,
             state = ?,
             pin_code = ?,
             latitude = ?,
             longitude = ?,
             type = ?,
             is_default = ?,
             updated_at = NOW(3)
         WHERE id = ? AND user_id = ?`,
        [
          cleanName,
          cleanPhone,
          cleanHouse,
          cleanStreet,
          cleanArea,
          cleanCity,
          cleanState,
          cleanPin,
          resolvedLat,
          resolvedLng,
          resolvedType,
          shouldMakeDefault ? 1 : 0,
          matchingRow.id,
          input.userId,
        ]
      );

      for (const duplicate of duplicateRows) {
        await conn.execute(
          `DELETE FROM addresses
           WHERE id = ? AND user_id = ?`,
          [duplicate.id, input.userId]
        );
      }

      return {
        addressId: matchingRow.id,
        deduplicated: true,
        address: {
          id: matchingRow.id,
          fullName: cleanName,
          phone: cleanPhone,
          house: cleanHouse,
          street: cleanStreet,
          area: cleanArea,
          city: cleanCity,
          state: cleanState,
          pinCode: cleanPin,
          latitude:
            input.latitude !== undefined && input.latitude !== null
              ? Number(input.latitude)
              : matchingRow.latitude === null || matchingRow.latitude === undefined
              ? null
              : Number(matchingRow.latitude),
          longitude:
            input.longitude !== undefined && input.longitude !== null
              ? Number(input.longitude)
              : matchingRow.longitude === null || matchingRow.longitude === undefined
              ? null
              : Number(matchingRow.longitude),
          type: resolvedType,
          isDefault: shouldMakeDefault,
          createdAt: matchingRow.created_at,
        },
      };
    }

    const addressId = "addr-" + Math.random().toString(36).substring(2, 10);
    const shouldBeDefault = Boolean(input.isDefault || existingRows.length === 0);

    if (shouldBeDefault) {
      await conn.execute(`UPDATE addresses SET is_default = 0 WHERE user_id = ?`, [input.userId]);
    }

    const insertLat =
      input.latitude !== undefined && input.latitude !== null ? Number(input.latitude) : null;
    const insertLng =
      input.longitude !== undefined && input.longitude !== null ? Number(input.longitude) : null;

    await conn.execute(
      `INSERT INTO addresses (
        id, user_id, full_name, phone, house, street, area, city, state, pin_code,
        latitude, longitude, type, is_default, created_at, updated_at
      ) VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(3), NOW(3)
      )`,
      [
        addressId,
        input.userId,
        cleanName,
        cleanPhone,
        cleanHouse,
        cleanStreet,
        cleanArea,
        cleanCity,
        cleanState,
        cleanPin,
        insertLat,
        insertLng,
        cleanType,
        shouldBeDefault ? 1 : 0,
      ]
    );

    return {
      addressId,
      deduplicated: false,
      address: {
        id: addressId,
        fullName: cleanName,
        phone: cleanPhone,
        house: cleanHouse,
        street: cleanStreet,
        area: cleanArea,
        city: cleanCity,
        state: cleanState,
        pinCode: cleanPin,
        latitude: insertLat,
        longitude: insertLng,
        type: cleanType,
        isDefault: shouldBeDefault,
        createdAt: new Date().toISOString(),
      },
    };
  });
}
