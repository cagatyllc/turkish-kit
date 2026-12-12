/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { describe, expect, it } from "vitest";
import {
  formatIban,
  getIbanBank,
  isValidIban,
  normalizeIban,
  validateIban,
} from "../src/index.js";

// The sample from the SWIFT IBAN registry, plus one built for an İş Bankası
// account so we can check the bank lookup.
const REGISTRY_SAMPLE = "TR330006100519786457841326";
const IS_BANKASI = "TR290006400000112345678901";

describe("validateIban", () => {
  it("parses the registry sample", () => {
    const result = validateIban("TR33 0006 1005 1978 6457 8413 26");
    expect(result).toEqual({
      valid: true,
      iban: {
        iban: REGISTRY_SAMPLE,
        formatted: "TR33 0006 1005 1978 6457 8413 26",
        bankCode: "00061",
        bank: null,
        accountNumber: "0519786457841326",
      },
    });
  });

  it("finds the bank from its code", () => {
    expect(getIbanBank(IS_BANKASI)).toBe("Türkiye İş Bankası");
  });

  it("explains failures", () => {
    expect(validateIban("")).toEqual({ valid: false, error: "EMPTY" });
    expect(validateIban("DE89370400440532013000")).toEqual({ valid: false, error: "NOT_TR" });
    expect(validateIban("TR33000610051978645784132")).toEqual({ valid: false, error: "BAD_LENGTH" });
    expect(validateIban("TR33000610051978645784132X")).toEqual({ valid: false, error: "BAD_FORMAT" });
    expect(validateIban("TR340006100519786457841326")).toEqual({ valid: false, error: "BAD_CHECKSUM" });
  });

  it("catches a single mistyped digit", () => {
    const typo = REGISTRY_SAMPLE.slice(0, 20) + "9" + REGISTRY_SAMPLE.slice(21);
    expect(isValidIban(typo)).toBe(false);
  });
});

describe("normalizeIban and formatIban", () => {
  it("cleans up pasted values", () => {
    expect(normalizeIban("IBAN: tr33-0006-1005-1978-6457-8413-26")).toBe(REGISTRY_SAMPLE);
  });

  it("groups in fours or returns null", () => {
    expect(formatIban(IS_BANKASI)).toBe("TR29 0006 4000 0011 2345 6789 01");
    expect(formatIban("TR00")).toBe(null);
  });
});
