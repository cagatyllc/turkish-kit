/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

import { describe, expect, it } from "vitest";
import { z } from "zod";
import { taxId, tckn, trIban, trPhone, trPostalCode, vkn } from "../src/zod.js";

const firstMessage = (result: { success: boolean; error?: z.ZodError }) =>
  result.error?.issues[0]?.message;

describe("zod schemas", () => {
  it("parses and cleans valid values", () => {
    const Customer = z.object({
      id: tckn(),
      company: vkn(),
      iban: trIban(),
      phone: trPhone(),
      postalCode: trPostalCode(),
    });

    expect(
      Customer.parse({
        id: " 172 917 160 60 ",
        company: "454-053-6920",
        iban: "tr33 0006 1005 1978 6457 8413 26",
        phone: "0532 123 45 67",
        postalCode: "34710",
      }),
    ).toEqual({
      id: "17291716060",
      company: "4540536920",
      iban: "TR330006100519786457841326",
      phone: "+905321234567",
      postalCode: "34710",
    });
  });

  it("speaks English by default and Turkish on request", () => {
    expect(firstMessage(tckn().safeParse("123"))).toBe("Invalid T.C. identity number");
    expect(firstMessage(tckn({ locale: "tr" }).safeParse("123"))).toBe(
      "Geçersiz T.C. kimlik numarası",
    );
    expect(firstMessage(trIban({ message: "IBAN olmadı" }).safeParse("TR00"))).toBe("IBAN olmadı");
  });

  it("accepts either id on taxId", () => {
    expect(taxId().parse("17291716060")).toBe("17291716060");
    expect(taxId().parse("4540536920")).toBe("4540536920");
    expect(taxId().safeParse("1234567891").success).toBe(false);
  });

  it("can require a mobile number", () => {
    const mobile = trPhone({ mobileOnly: true, locale: "tr" });
    expect(mobile.parse("+90 532 123 45 67")).toBe("+905321234567");
    expect(firstMessage(mobile.safeParse("0212 345 67 89"))).toBe(
      "Geçersiz cep telefonu numarası",
    );
  });
});
