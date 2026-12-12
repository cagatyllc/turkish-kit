/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { describe, expect, it } from "vitest";
import { formatLira, liraToWords, numberToWords } from "../src/index.js";

describe("numberToWords", () => {
  it.each([
    [0, "sıfır"],
    [7, "yedi"],
    [11, "on bir"],
    [100, "yüz"],
    [101, "yüz bir"],
    [999, "dokuz yüz doksan dokuz"],
    [1000, "bin"],
    [1001, "bin bir"],
    [1250, "bin iki yüz elli"],
    [21000, "yirmi bir bin"],
    [101000, "yüz bir bin"],
    [1000000, "bir milyon"],
    [2001000, "iki milyon bin"],
    [1000000000, "bir milyar"],
    [123456789, "yüz yirmi üç milyon dört yüz elli altı bin yedi yüz seksen dokuz"],
    [-45, "eksi kırk beş"],
  ])("%d → %s", (value, words) => {
    expect(numberToWords(value)).toBe(words);
  });

  it("refuses fractions and unsafe integers", () => {
    expect(() => numberToWords(1.5)).toThrow(RangeError);
    expect(() => numberToWords(2 ** 60)).toThrow(RangeError);
  });
});

describe("liraToWords", () => {
  it("writes lira and kuruş", () => {
    expect(liraToWords(1250.5)).toBe("bin iki yüz elli Türk lirası elli kuruş");
    expect(liraToWords(1000)).toBe("bin Türk lirası");
    expect(liraToWords(0.75)).toBe("yetmiş beş kuruş");
    expect(liraToWords(0)).toBe("sıfır Türk lirası");
  });

  it("rounds to the kuruş without float noise", () => {
    expect(liraToWords(0.1 + 0.2)).toBe("otuz kuruş");
    expect(liraToWords(19.999)).toBe("yirmi Türk lirası");
  });

  it("prints the invoice line", () => {
    expect(liraToWords(1250.5, { invoice: true })).toBe(
      "YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI ELLİ KURUŞ",
    );
  });

  it("lets you pick the unit", () => {
    expect(liraToWords(15, { unit: "TL" })).toBe("on beş TL");
  });
});

describe("formatLira", () => {
  it("uses dots for thousands and a comma for decimals", () => {
    expect(formatLira(1234567.5)).toBe("₺1.234.567,50");
    expect(formatLira(1234567.5, { symbol: "TL" })).toBe("1.234.567,50 TL");
    expect(formatLira(999, { symbol: "", decimals: 0 })).toBe("999");
  });

  it("handles negatives and rounding", () => {
    expect(formatLira(-1500)).toBe("-₺1.500,00");
    expect(formatLira(-0.001)).toBe("₺0,00");
    expect(formatLira(999.999)).toBe("₺1.000,00");
  });

  it("rejects nonsense input", () => {
    expect(() => formatLira(Number.NaN)).toThrow(RangeError);
    expect(() => formatLira(1, { decimals: 1.5 })).toThrow(RangeError);
  });
});
