/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

/**
 * Text helpers that get Turkish right.
 *
 * The classic bug: "istanbul".toUpperCase() gives "ISTANBUL" instead of
 * "İSTANBUL", and "IŞIK".toLowerCase() gives "işik" instead of "ışık".
 * toLocaleUpperCase("tr") fixes that in most runtimes, but not every
 * environment ships full locale data, so these helpers do the i/ı swap
 * themselves and behave the same everywhere.
 *
 * Türkçe'yi doğru işleyen metin yardımcıları. "i" → "İ" ve "I" → "ı"
 * dönüşümlerini her ortamda aynı şekilde yapar.
 */

/** Turkish upper case: i → İ, ı → I. */
export function trUpperCase(input: string): string {
  return String(input).replace(/i/g, "İ").replace(/ı/g, "I").toUpperCase();
}

/** Turkish lower case: I → ı, İ → i. */
export function trLowerCase(input: string): string {
  return String(input).replace(/I/g, "ı").replace(/İ/g, "i").toLowerCase();
}

/**
 * Capitalises the first letter of every word, Turkish style. Suffixes after
 * an apostrophe stay lower case: "istanbul'da" → "İstanbul'da".
 *
 * @example trTitleCase("İSTANBUL ışık sokağı") // "İstanbul Işık Sokağı"
 */
export function trTitleCase(input: string): string {
  return trLowerCase(input).replace(
    /(^|[\s\-(/])(\p{L})/gu,
    (_, sep: string, letter: string) => sep + trUpperCase(letter),
  );
}

// Alphabet order. Letters outside it (q, w, x, â ...) sort after these by
// code point, which keeps foreign words in a stable, sensible place.
const ALPHABET = "abcçdefgğhıijklmnoöprsştuüvyz";
const RANK = new Map(Array.from(ALPHABET, (ch, i) => [ch, i] as const));

function rank(ch: string): number {
  return RANK.get(ch) ?? 1000 + (ch.codePointAt(0) ?? 0);
}

/**
 * Compares two strings in Turkish alphabetical order (a b c ç d ... ş t u ü
 * v y z). Case-insensitive; ties are broken by case so the result is stable.
 * Plug it straight into Array.prototype.sort.
 *
 * Türk alfabesi sırasına göre karşılaştırır; doğrudan sort'a verilebilir.
 *
 * @example ["şeker", "su", "çay", "cam"].sort(trCompare)
 *          // ["cam", "çay", "su", "şeker"]
 */
export function trCompare(a: string, b: string): number {
  const x = Array.from(trLowerCase(a));
  const y = Array.from(trLowerCase(b));
  const len = Math.min(x.length, y.length);
  for (let i = 0; i < len; i++) {
    const diff = rank(x[i] as string) - rank(y[i] as string);
    if (diff !== 0) return diff;
  }
  if (x.length !== y.length) return x.length - y.length;
  return a < b ? -1 : a > b ? 1 : 0;
}

/** Returns a new array sorted in Turkish alphabetical order. */
export function trSort<T extends string>(items: readonly T[]): T[] {
  return [...items].sort(trCompare);
}

const ASCII_FOLD: Readonly<Record<string, string>> = {
  ç: "c",
  ğ: "g",
  ı: "i",
  ö: "o",
  ş: "s",
  ü: "u",
  â: "a",
  î: "i",
  û: "u",
};

/**
 * Folds Turkish letters to plain ASCII while keeping case:
 * "Çağatay Lüleci" → "Cagatay Luleci". Useful for e-mail local parts,
 * file names and search keys.
 */
export function toAscii(input: string): string {
  return String(input).replace(/[çğıöşüâîûÇĞİÖŞÜÂÎÛ]/g, (ch) => {
    const lower = trLowerCase(ch);
    const folded = ASCII_FOLD[lower] ?? lower;
    return ch === lower ? folded : folded.toUpperCase();
  });
}

export interface SlugifyOptions {
  /** Character placed between words. Defaults to "-". */
  separator?: string;
}

/**
 * Builds a URL slug from Turkish text.
 *
 * Türkçe metinden URL uyumlu slug üretir.
 *
 * @example slugify("İkinci El Araç Fiyatları 2026") // "ikinci-el-arac-fiyatlari-2026"
 */
export function slugify(input: string, options: SlugifyOptions = {}): string {
  const sep = options.separator ?? "-";
  const words = toAscii(trLowerCase(input))
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/&/g, " ve ")
    .split(/[^a-z0-9]+/)
    .filter(Boolean);
  return words.join(sep);
}
