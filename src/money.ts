/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { trUpperCase } from "./text.js";

/**
 * Numbers and lira amounts: written out in Turkish words (the "yalnız ..."
 * line on invoices and receipts) and formatted with Turkish separators.
 *
 * Sayıyı yazıya çevirme ve TL biçimlendirme.
 */

const ONES = ["", "bir", "iki", "üç", "dört", "beş", "altı", "yedi", "sekiz", "dokuz"];
const TENS = ["", "on", "yirmi", "otuz", "kırk", "elli", "altmış", "yetmiş", "seksen", "doksan"];
const SCALES = ["", "bin", "milyon", "milyar", "trilyon", "katrilyon"];

/** Writes 0-999 in words. Turkish says "yüz", not "bir yüz". */
function underThousand(n: number): string[] {
  const words: string[] = [];
  const hundreds = Math.floor(n / 100);
  const tens = Math.floor((n % 100) / 10);
  const ones = n % 10;
  if (hundreds > 0) {
    if (hundreds > 1) words.push(ONES[hundreds] as string);
    words.push("yüz");
  }
  if (tens > 0) words.push(TENS[tens] as string);
  if (ones > 0) words.push(ONES[ones] as string);
  return words;
}

/**
 * Writes a whole number in Turkish words, separated by spaces as TDK spells
 * them. Works up to Number.MAX_SAFE_INTEGER.
 *
 * Tam sayıyı yazıya çevirir.
 *
 * @example numberToWords(1250)    // "bin iki yüz elli"
 * @example numberToWords(2001000) // "iki milyon bin"
 */
export function numberToWords(value: number): string {
  if (!Number.isSafeInteger(value)) {
    throw new RangeError(`numberToWords expects a safe integer, got ${value}`);
  }
  if (value === 0) return "sıfır";
  if (value < 0) return `eksi ${numberToWords(-value)}`;

  const parts: string[] = [];
  let rest = value;
  for (let scale = 0; rest > 0; scale++) {
    const group = rest % 1000;
    rest = Math.floor(rest / 1000);
    if (group === 0) continue;

    // "bin", never "bir bin". Larger scales keep "bir": "bir milyon".
    const words = scale === 1 && group === 1 ? [] : underThousand(group);
    if (scale > 0) words.push(SCALES[scale] as string);
    parts.unshift(words.join(" "));
  }
  return parts.join(" ");
}

export interface LiraWordsOptions {
  /**
   * Invoice style: upper case with the "YALNIZ" prefix, as printed on
   * invoices and cheques. Fatura/çek stili: "YALNIZ ... TÜRK LİRASI".
   */
  invoice?: boolean;
  /** Currency word. Defaults to "Türk lirası"; "TL" and "lira" are common too. */
  unit?: string;
}

/** Splits an amount into whole lira and kuruş without float drift. */
function splitKurus(amount: number): [number, number] {
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Expected a finite amount, got ${amount}`);
  }
  const totalKurus = Math.round(Math.abs(amount) * 100);
  return [Math.floor(totalKurus / 100), totalKurus % 100];
}

/**
 * Writes a lira amount in words, with kuruş when there are any.
 *
 * TL tutarını yazıya çevirir.
 *
 * @example liraToWords(1250.5)
 *          // "bin iki yüz elli Türk lirası elli kuruş"
 * @example liraToWords(1250.5, { invoice: true })
 *          // "YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI ELLİ KURUŞ"
 */
export function liraToWords(amount: number, options: LiraWordsOptions = {}): string {
  const [lira, kurus] = splitKurus(amount);
  const unit = options.unit ?? "Türk lirası";

  const pieces: string[] = [];
  if (amount < 0 && (lira > 0 || kurus > 0)) pieces.push("eksi");
  if (lira > 0 || kurus === 0) pieces.push(numberToWords(lira), unit);
  if (kurus > 0) pieces.push(numberToWords(kurus), "kuruş");

  const text = pieces.join(" ");
  return options.invoice ? `YALNIZ ${trUpperCase(text)}` : text;
}

export interface FormatLiraOptions {
  /** "₺" (default) goes before the number, "TL" goes after it. */
  symbol?: "₺" | "TL" | "";
  /** Digits after the comma. Defaults to 2. */
  decimals?: number;
}

/**
 * Formats an amount with Turkish separators: dot for thousands, comma for
 * decimals. Gives the same output on every runtime, unlike Intl, whose
 * result depends on the locale data that happens to be installed.
 *
 * TL biçimlendirme: binlik ayırıcı nokta, ondalık ayırıcı virgül.
 *
 * @example formatLira(1234567.5)                  // "₺1.234.567,50"
 * @example formatLira(1234567.5, { symbol: "TL" }) // "1.234.567,50 TL"
 */
export function formatLira(amount: number, options: FormatLiraOptions = {}): string {
  const symbol = options.symbol ?? "₺";
  const decimals = options.decimals ?? 2;
  if (!Number.isInteger(decimals) || decimals < 0 || decimals > 6) {
    throw new RangeError(`decimals must be an integer from 0 to 6, got ${decimals}`);
  }
  if (!Number.isFinite(amount)) {
    throw new RangeError(`Expected a finite amount, got ${amount}`);
  }

  const [whole, fraction = ""] = Math.abs(amount).toFixed(decimals).split(".");
  const grouped = (whole as string).replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  const number = fraction ? `${grouped},${fraction}` : grouped;
  const sign = amount < 0 && /[1-9]/.test(number) ? "-" : "";

  if (symbol === "₺") return `${sign}₺${number}`;
  if (symbol === "TL") return `${sign}${number} TL`;
  return `${sign}${number}`;
}
