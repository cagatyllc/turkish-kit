/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

/**
 * Turkish phone numbers. A national number has 10 digits after the trunk
 * "0" or the country code "+90":
 *
 *   5xx  mobile           0532 123 45 67
 *   2xx, 3xx, 4xx  landline (area code)   0212 345 67 89
 *   8xx  non-geographic (850, 800, ...)   0850 123 45 67
 *
 * This is a shape check. It can't tell whether a line is in use.
 *
 * Türk telefon numaraları. Biçim kontrolüdür; hattın aktif olup olmadığını
 * söyleyemez.
 */

export type PhoneType = "mobile" | "landline" | "non-geographic";

export interface TurkishPhone {
  /** Ten digits without the leading 0, e.g. "5321234567". */
  national: string;
  /** E.164 form, ready for SMS APIs, e.g. "+905321234567". */
  e164: string;
  /** International display form, e.g. "+90 532 123 45 67". */
  international: string;
  /** Local display form, e.g. "0532 123 45 67". */
  local: string;
  type: PhoneType;
}

const TYPE_BY_FIRST_DIGIT: Readonly<Record<string, PhoneType>> = {
  "2": "landline",
  "3": "landline",
  "4": "landline",
  "5": "mobile",
  "8": "non-geographic",
};

/**
 * Pulls the ten digit national number out of whatever was typed:
 * "+90 (532) 123 45 67", "0090 532...", "905321234567", "0532-123-4567",
 * "532 123 4567". Returns null when it can't be a Turkish number.
 */
function toNational(input: string): string | null {
  const raw = String(input).trim();
  let digits = raw.replace(/\D/g, "");

  if (raw.startsWith("+")) {
    if (!digits.startsWith("90")) return null;
    digits = digits.slice(2);
  } else if (digits.startsWith("0090")) {
    digits = digits.slice(4);
  } else if (digits.length === 12 && digits.startsWith("90")) {
    digits = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith("0")) {
    digits = digits.slice(1);
  }

  return /^\d{10}$/.test(digits) ? digits : null;
}

/**
 * Parses a Turkish phone number into its useful forms, or returns null.
 *
 * Telefon numarasını ayrıştırır; geçersizse null döner.
 *
 * @example parsePhone("0532 123 45 67")?.e164 // "+905321234567"
 */
export function parsePhone(input: string): TurkishPhone | null {
  const national = toNational(input);
  if (!national) return null;

  const type = TYPE_BY_FIRST_DIGIT[national[0] ?? ""];
  if (!type) return null;

  const a = national.slice(0, 3);
  const b = national.slice(3, 6);
  const c = national.slice(6, 8);
  const d = national.slice(8, 10);

  return {
    national,
    e164: `+90${national}`,
    international: `+90 ${a} ${b} ${c} ${d}`,
    local: `0${a} ${b} ${c} ${d}`,
    type,
  };
}

/** True for any well-formed Turkish number. */
export function isValidPhone(input: string): boolean {
  return parsePhone(input) !== null;
}

/** True only for mobile numbers (5xx), the ones that can receive SMS. */
export function isMobilePhone(input: string): boolean {
  return parsePhone(input)?.type === "mobile";
}

/**
 * Formats a number for display. "local" gives "0532 123 45 67",
 * "international" gives "+90 532 123 45 67" and "e164" gives "+905321234567".
 */
export function formatPhone(
  input: string,
  style: "local" | "international" | "e164" = "local",
): string | null {
  const phone = parsePhone(input);
  return phone ? phone[style] : null;
}
