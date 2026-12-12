/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { describe, expect, it } from "vitest";
import {
  formatPhone,
  getPostalCodeProvince,
  isMobilePhone,
  isValidPhone,
  isValidPostalCode,
  parsePhone,
} from "../src/index.js";

describe("parsePhone", () => {
  it.each([
    "+90 (532) 123 45 67",
    "+905321234567",
    "0090 532 123 45 67",
    "905321234567",
    "0532-123-4567",
    "0 532 123 45 67",
    "532 123 4567",
  ])("reads %s", (input) => {
    expect(parsePhone(input)).toEqual({
      national: "5321234567",
      e164: "+905321234567",
      international: "+90 532 123 45 67",
      local: "0532 123 45 67",
      type: "mobile",
    });
  });

  it("knows landlines and 850 numbers", () => {
    expect(parsePhone("0212 345 67 89")?.type).toBe("landline");
    expect(parsePhone("(0312) 123 45 67")?.type).toBe("landline");
    expect(parsePhone("0850 123 45 67")?.type).toBe("non-geographic");
  });

  it("rejects numbers from other countries and impossible prefixes", () => {
    expect(parsePhone("+1 212 555 0100")).toBe(null);
    expect(parsePhone("+44 20 7946 0958")).toBe(null);
    expect(parsePhone("0612 345 67 89")).toBe(null);
    expect(parsePhone("0532 123 45")).toBe(null);
    expect(parsePhone("")).toBe(null);
  });
});

describe("phone helpers", () => {
  it("formats in each style", () => {
    expect(formatPhone("05321234567")).toBe("0532 123 45 67");
    expect(formatPhone("05321234567", "international")).toBe("+90 532 123 45 67");
    expect(formatPhone("05321234567", "e164")).toBe("+905321234567");
    expect(formatPhone("hello")).toBe(null);
  });

  it("tells mobile from landline", () => {
    expect(isValidPhone("0212 345 67 89")).toBe(true);
    expect(isMobilePhone("0212 345 67 89")).toBe(false);
    expect(isMobilePhone("0532 123 45 67")).toBe(true);
  });
});

describe("postal codes", () => {
  it("maps the first two digits to a province", () => {
    expect(getPostalCodeProvince("34710")).toBe("İstanbul");
    expect(getPostalCodeProvince("06100")).toBe("Ankara");
    expect(getPostalCodeProvince("81000")).toBe("Düzce");
  });

  it("rejects unknown provinces and bad shapes", () => {
    expect(isValidPostalCode("00100")).toBe(false);
    expect(isValidPostalCode("82000")).toBe(false);
    expect(isValidPostalCode("3471")).toBe(false);
    expect(isValidPostalCode("34 710")).toBe(false);
  });
});
