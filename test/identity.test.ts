/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { describe, expect, it } from "vitest";
import { detectTaxId, generateTckn, isValidTckn, isValidVkn } from "../src/index.js";

// Sample numbers come from python-stdnum's test suite, which checks them
// against the published algorithms.

describe("isValidTckn", () => {
  it("accepts a valid number", () => {
    expect(isValidTckn("17291716060")).toBe(true);
  });

  it("ignores spaces and dashes people paste in", () => {
    expect(isValidTckn(" 172 917 160 60 ")).toBe(true);
    expect(isValidTckn("172-917-160-60")).toBe(true);
  });

  it("rejects a wrong check digit", () => {
    expect(isValidTckn("17291716050")).toBe(false);
    expect(isValidTckn("17291716061")).toBe(false);
  });

  it("rejects a leading zero, short input and letters", () => {
    expect(isValidTckn("07291716092")).toBe(false);
    expect(isValidTckn("1729171606")).toBe(false);
    expect(isValidTckn("1729171606a")).toBe(false);
    expect(isValidTckn("")).toBe(false);
  });
});

describe("generateTckn", () => {
  it("always produces numbers that pass the check", () => {
    for (let i = 0; i < 500; i++) {
      const value = generateTckn();
      expect(value).toMatch(/^[1-9]\d{10}$/);
      expect(isValidTckn(value)).toBe(true);
    }
  });

  it("is repeatable with a seeded random source", () => {
    const seeded = () => {
      let state = 42;
      return () => {
        state = (state * 16807) % 2147483647;
        return state / 2147483647;
      };
    };
    expect(generateTckn(seeded())).toBe(generateTckn(seeded()));
  });
});

describe("isValidVkn", () => {
  it("accepts a valid number", () => {
    expect(isValidVkn("4540536920")).toBe(true);
    expect(isValidVkn("454 053 69 20")).toBe(true);
  });

  it("rejects a wrong last digit and bad lengths", () => {
    expect(isValidVkn("4540536921")).toBe(false);
    expect(isValidVkn("454053692")).toBe(false);
    expect(isValidVkn("45405369200")).toBe(false);
  });
});

describe("detectTaxId", () => {
  it("tells the two kinds apart", () => {
    expect(detectTaxId("17291716060")).toBe("tckn");
    expect(detectTaxId("4540536920")).toBe("vkn");
    expect(detectTaxId("1234567891")).toBe(null);
  });
});
