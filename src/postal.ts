/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { PROVINCES } from "./provinces.js";

/**
 * Turkish postal codes have five digits and start with the province code:
 * 34xxx is İstanbul, 06xxx is Ankara.
 *
 * Posta kodları beş hanelidir ve il plaka koduyla başlar.
 */
export function isValidPostalCode(input: string): boolean {
  return getPostalCodeProvince(input) !== null;
}

/**
 * Returns the province a postal code belongs to, or null.
 *
 * @example getPostalCodeProvince("34710") // "İstanbul"
 */
export function getPostalCodeProvince(input: string): string | null {
  const value = String(input).trim();
  if (!/^\d{5}$/.test(value)) return null;
  return PROVINCES[value.slice(0, 2)] ?? null;
}
