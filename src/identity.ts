/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

/**
 * Identity numbers: T.C. Kimlik No (TCKN, people) and Vergi Kimlik No
 * (VKN, companies and sole traders).
 *
 * Kimlik numaraları: T.C. Kimlik No (kişiler) ve Vergi Kimlik No (şirketler).
 *
 * Both checks are pure math on the digits. They tell you a number is
 * well-formed, not that it belongs to a living person or an active company;
 * for that you need the official services (NVİ KPS, GİB).
 */

/** Removes spaces, dashes and dots that people paste along with the number. */
function cleanDigits(input: string): string {
  return String(input).replace(/[\s\-.]/g, "");
}

function toDigits(value: string): number[] {
  return Array.from(value, (ch) => ch.charCodeAt(0) - 48);
}

/**
 * Computes the two check digits of a TCKN from its first nine digits.
 *
 *   10th = ((d1 + d3 + d5 + d7 + d9) * 7 - (d2 + d4 + d6 + d8)) mod 10
 *   11th = (d1 + ... + d10) mod 10
 */
function tcknCheckDigits(first9: number[]): [number, number] {
  let odd = 0;
  let even = 0;
  first9.forEach((d, i) => {
    if (i % 2 === 0) odd += d;
    else even += d;
  });
  // The difference can be negative, so fold it back into 0-9.
  const tenth = (((odd * 7 - even) % 10) + 10) % 10;
  const eleventh = (odd + even + tenth) % 10;
  return [tenth, eleventh];
}

/**
 * Checks a T.C. Kimlik No: 11 digits, no leading zero, both check digits right.
 *
 * T.C. Kimlik No kontrolü: 11 hane, 0 ile başlamaz, iki kontrol hanesi tutar.
 *
 * @example isValidTckn("17291716060") // true
 */
export function isValidTckn(input: string): boolean {
  const value = cleanDigits(input);
  if (!/^[1-9]\d{10}$/.test(value)) return false;
  const digits = toDigits(value);
  const [tenth, eleventh] = tcknCheckDigits(digits.slice(0, 9));
  return digits[9] === tenth && digits[10] === eleventh;
}

/**
 * Makes a random, well-formed TCKN for test fixtures and seed data.
 * It only passes the checksum; never use it as anyone's real identity.
 *
 * Test verisi için rastgele ama geçerli biçimde bir TCKN üretir.
 * Gerçek bir kimlik yerine asla kullanmayın.
 *
 * @param random Optional random source returning [0, 1), handy for
 *               repeatable tests. Defaults to Math.random.
 */
export function generateTckn(random: () => number = Math.random): string {
  const pick = (min: number, max: number) =>
    min + Math.floor(random() * (max - min + 1));
  const first9 = [pick(1, 9)];
  for (let i = 1; i < 9; i++) first9.push(pick(0, 9));
  return [...first9, ...tcknCheckDigits(first9)].join("");
}

/**
 * Computes the last digit of a VKN from its first nine digits, the way
 * Gelir İdaresi does it.
 */
function vknCheckDigit(first9: number[]): number {
  let sum = 0;
  first9.forEach((d, i) => {
    const step = (d + 9 - i) % 10;
    if (step === 0) return;
    const weighted = (step * 2 ** (9 - i)) % 9;
    sum += weighted === 0 ? 9 : weighted;
  });
  return (10 - (sum % 10)) % 10;
}

/**
 * Checks a Vergi Kimlik No: 10 digits with a valid last digit.
 *
 * Vergi Kimlik No kontrolü: 10 hane ve geçerli son hane.
 *
 * @example isValidVkn("4540536920") // true
 */
export function isValidVkn(input: string): boolean {
  const value = cleanDigits(input);
  if (!/^\d{10}$/.test(value)) return false;
  const digits = toDigits(value);
  return digits[9] === vknCheckDigit(digits.slice(0, 9));
}

/**
 * Accepts either kind of tax id. On invoices a person's TCKN is used as the
 * tax number, so forms usually need "VKN or TCKN".
 *
 * Faturalarda şahıslar TCKN'yi vergi numarası olarak kullanır; bu fonksiyon
 * ikisini de kabul eder ve hangisi olduğunu söyler.
 */
export function detectTaxId(input: string): "tckn" | "vkn" | null {
  if (isValidTckn(input)) return "tckn";
  if (isValidVkn(input)) return "vkn";
  return null;
}
