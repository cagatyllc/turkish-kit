/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { describe, expect, it } from "vitest";
import {
  slugify,
  toAscii,
  trCompare,
  trLowerCase,
  trSort,
  trTitleCase,
  trUpperCase,
} from "../src/index.js";

describe("Turkish casing", () => {
  it("upper-cases i to İ and ı to I", () => {
    expect(trUpperCase("istanbul")).toBe("İSTANBUL");
    expect(trUpperCase("ılık şişli")).toBe("ILIK ŞİŞLİ");
  });

  it("lower-cases I to ı and İ to i without a stray dot", () => {
    expect(trLowerCase("IŞIK")).toBe("ışık");
    expect(trLowerCase("İZMİR")).toBe("izmir");
    expect(trLowerCase("İZMİR")).toHaveLength(5);
  });

  it("title-cases words and leaves suffixes after an apostrophe alone", () => {
    expect(trTitleCase("İSTANBUL ışık sokağı")).toBe("İstanbul Işık Sokağı");
    expect(trTitleCase("istanbul'da bir gün")).toBe("İstanbul'da Bir Gün");
    expect(trTitleCase("kadıköy-moda")).toBe("Kadıköy-Moda");
  });
});

describe("trCompare and trSort", () => {
  it("follows the Turkish alphabet", () => {
    expect(trSort(["şeker", "su", "çay", "cam"])).toEqual(["cam", "çay", "su", "şeker"]);
    expect(trSort(["ilk", "ılık", "öz", "ot"])).toEqual(["ılık", "ilk", "ot", "öz"]);
  });

  it("ignores case, so capitals don't jump to the front", () => {
    expect(trSort(["Zeytin", "armut", "İzmir", "Ilgaz"])).toEqual([
      "armut",
      "Ilgaz",
      "İzmir",
      "Zeytin",
    ]);
  });

  it("puts shorter prefixes first and is stable for equal words", () => {
    expect(trCompare("kar", "karpuz")).toBeLessThan(0);
    expect(trCompare("aynı", "aynı")).toBe(0);
  });
});

describe("toAscii and slugify", () => {
  it("folds Turkish letters and keeps case", () => {
    expect(toAscii("Çağatay Lüleci")).toBe("Cagatay Luleci");
    expect(toAscii("ŞİŞLİ ığdır")).toBe("SISLI igdir");
  });

  it("makes clean URL slugs", () => {
    expect(slugify("İkinci El Araç Fiyatları 2026")).toBe("ikinci-el-arac-fiyatlari-2026");
    expect(slugify("  Kahve & Çay!! ")).toBe("kahve-ve-cay");
    expect(slugify("Hâlâ Güzel", { separator: "_" })).toBe("hala_guzel");
    expect(slugify("???")).toBe("");
  });
});
