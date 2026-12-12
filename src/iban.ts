/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

/**
 * Turkish IBANs: always 26 characters.
 *
 *   TR 33  00061  0  0519786457841326
 *   │  │   │      │  └ account number (16)
 *   │  │   │      └ reserve digit, always 0
 *   │  │   └ bank code (5)
 *   │  └ check digits (2)
 *   └ country
 *
 * Türk IBAN'ları 26 karakterdir: TR, 2 kontrol hanesi, 5 haneli banka kodu,
 * 1 rezerv hane (0) ve 16 haneli hesap numarası.
 */

/**
 * Institutions that send and receive money in Türkiye, keyed by the 5 digit
 * code inside the IBAN. Source: TCMB's FAST participant list (Dec 2026).
 * Banks and e-money firms open and close, so an unknown code is not an
 * error, it just has no name here.
 *
 * Kaynak: TCMB FAST katılımcı listesi (Aralık 2026).
 */
export const TR_BANKS: Readonly<Record<string, string>> = Object.freeze({
  "00010": "T.C. Ziraat Bankası",
  "00012": "Türkiye Halk Bankası",
  "00015": "Türkiye Vakıflar Bankası",
  "00032": "Türk Ekonomi Bankası",
  "00046": "Akbank",
  "00059": "Şekerbank",
  "00060": "Türk Ticaret Bankası",
  "00062": "Türkiye Garanti Bankası",
  "00064": "Türkiye İş Bankası",
  "00067": "Yapı ve Kredi Bankası",
  "00099": "ING Bank",
  "00103": "Fibabanka",
  "00109": "ICBC Turkey Bank",
  "00111": "QNB Bank",
  "00123": "HSBC Bank",
  "00124": "Alternatifbank",
  "00125": "Burgan Bank",
  "00134": "Denizbank",
  "00135": "Anadolubank",
  "00143": "Aktif Yatırım Bankası",
  "00146": "Odea Bank",
  "00152": "Destek Yatırım Bankası",
  "00153": "Misyon Yatırım Bankası",
  "00154": "Tera Yatırım Bankası",
  "00157": "Enpara Bank",
  "00158": "Colendi Bank",
  "00159": "Fups Bank",
  "00160": "Ziraat Dinamik Banka",
  "00161": "Aytemiz Yatırım Bankası",
  "00203": "Albaraka Türk Katılım Bankası",
  "00205": "Kuveyt Türk Katılım Bankası",
  "00206": "Türkiye Finans Katılım Bankası",
  "00209": "Ziraat Katılım Bankası",
  "00210": "Vakıf Katılım Bankası",
  "00211": "Türkiye Emlak Katılım Bankası",
  "00212": "Hayat Finans Katılım Bankası",
  "00213": "T.O.M. Katılım Bankası",
  "00214": "Dünya Katılım Bankası",
  "00807": "PTT",
  "00825": "Moka United",
  "00827": "Turk Elektronik Para",
  "00828": "Belbim",
  "00829": "Papara",
  "00838": "Sipay",
  "00850": "BPN Ödeme",
  "00864": "iyzico",
  "00869": "Turkcell Ödeme (Paycell)",
  "00890": "Lydians",
  "00894": "Ahlatcı Ödeme",
  "00911": "AS Ödeme",
});

export type IbanError = "EMPTY" | "NOT_TR" | "BAD_LENGTH" | "BAD_FORMAT" | "BAD_CHECKSUM";

export interface TurkishIban {
  /** Compact form, e.g. "TR330006100519786457841326". */
  iban: string;
  /** Grouped in fours for display, e.g. "TR33 0006 1005 1978 6457 8413 26". */
  formatted: string;
  /** Five digit bank code, e.g. "00061". */
  bankCode: string;
  /** Bank name if the code is known, otherwise null. */
  bank: string | null;
  /** The 16 digit account part. */
  accountNumber: string;
}

export type IbanResult =
  | { valid: true; iban: TurkishIban }
  | { valid: false; error: IbanError };

/** Upper-cases and strips spaces, dashes and the odd "IBAN:" prefix. */
export function normalizeIban(input: string): string {
  return String(input)
    .toUpperCase()
    .replace(/^IBAN[:\s]*/, "")
    .replace(/[\s\-.]/g, "");
}

/**
 * ISO 13616 check: move the first four characters to the end, turn letters
 * into numbers (A=10 ... Z=35) and the whole thing mod 97 must be 1.
 * Done in chunks so we never need BigInt.
 */
function mod97(value: string): number {
  const rearranged = value.slice(4) + value.slice(0, 4);
  let remainder = 0;
  for (const ch of rearranged) {
    const code = ch.charCodeAt(0);
    const part = code >= 65 ? String(code - 55) : ch;
    for (const digit of part) {
      remainder = (remainder * 10 + (digit.charCodeAt(0) - 48)) % 97;
    }
  }
  return remainder;
}

/**
 * Validates a Turkish IBAN and explains why when it fails.
 *
 * Türk IBAN'ını doğrular, geçersizse nedenini döner.
 */
export function validateIban(input: string): IbanResult {
  const value = normalizeIban(input);
  if (value === "") return { valid: false, error: "EMPTY" };
  if (!value.startsWith("TR")) return { valid: false, error: "NOT_TR" };
  if (value.length !== 26) return { valid: false, error: "BAD_LENGTH" };
  if (!/^TR\d{24}$/.test(value)) return { valid: false, error: "BAD_FORMAT" };
  if (mod97(value) !== 1) return { valid: false, error: "BAD_CHECKSUM" };

  const bankCode = value.slice(4, 9);
  return {
    valid: true,
    iban: {
      iban: value,
      formatted: value.replace(/(.{4})/g, "$1 ").trim(),
      bankCode,
      bank: TR_BANKS[bankCode] ?? null,
      accountNumber: value.slice(10),
    },
  };
}

/** True when the input is a valid Turkish IBAN. */
export function isValidIban(input: string): boolean {
  return validateIban(input).valid;
}

/** Returns the IBAN grouped in fours, or null if it is not valid. */
export function formatIban(input: string): string | null {
  const result = validateIban(input);
  return result.valid ? result.iban.formatted : null;
}

/**
 * Returns the bank name for a Turkish IBAN, or null.
 *
 * IBAN'dan banka adını bulur.
 *
 * @example getIbanBank("TR29 0006 4000 0011 2345 6789 01") // "Türkiye İş Bankası"
 */
export function getIbanBank(input: string): string | null {
  const result = validateIban(input);
  return result.valid ? result.iban.bank : null;
}
