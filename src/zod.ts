/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

/**
 * Ready-made Zod schemas, imported from "turkish-kit/zod". Zod is an
 * optional peer dependency: the main entry point never touches it.
 *
 * Hazır Zod şemaları. Zod yalnızca bu alt modülde kullanılır.
 *
 *   import { z } from "zod";
 *   import { tckn, trPhone } from "turkish-kit/zod";
 *
 *   const Customer = z.object({ id: tckn(), phone: trPhone({ locale: "tr" }) });
 */

import { z } from "zod";
import { detectTaxId, isValidTckn, isValidVkn } from "./identity.js";
import { normalizeIban, validateIban } from "./iban.js";
import { parsePhone } from "./phone.js";
import { isValidPostalCode } from "./postal.js";

export type Locale = "en" | "tr";

export interface SchemaOptions {
  /** Language of the default error message. Defaults to "en". */
  locale?: Locale;
  /** Your own error message. Wins over locale. */
  message?: string;
}

const MESSAGES = {
  tckn: { en: "Invalid T.C. identity number", tr: "Geçersiz T.C. kimlik numarası" },
  vkn: { en: "Invalid tax number", tr: "Geçersiz vergi kimlik numarası" },
  taxId: { en: "Invalid tax or identity number", tr: "Geçersiz vergi veya T.C. kimlik numarası" },
  iban: { en: "Invalid IBAN", tr: "Geçersiz IBAN" },
  phone: { en: "Invalid phone number", tr: "Geçersiz telefon numarası" },
  mobile: { en: "Invalid mobile number", tr: "Geçersiz cep telefonu numarası" },
  postalCode: { en: "Invalid postal code", tr: "Geçersiz posta kodu" },
} as const;

function message(key: keyof typeof MESSAGES, options: SchemaOptions): string {
  return options.message ?? MESSAGES[key][options.locale ?? "en"];
}

const digitsOnly = (value: string) => value.replace(/[\s\-.]/g, "");

/** T.C. Kimlik No. Outputs the bare 11 digits. */
export function tckn(options: SchemaOptions = {}) {
  return z
    .string()
    .trim()
    .refine(isValidTckn, { message: message("tckn", options) })
    .transform(digitsOnly);
}

/** Vergi Kimlik No. Outputs the bare 10 digits. */
export function vkn(options: SchemaOptions = {}) {
  return z
    .string()
    .trim()
    .refine(isValidVkn, { message: message("vkn", options) })
    .transform(digitsOnly);
}

/** Either a VKN or a TCKN, which is what invoice forms usually accept. */
export function taxId(options: SchemaOptions = {}) {
  return z
    .string()
    .trim()
    .refine((value) => detectTaxId(value) !== null, { message: message("taxId", options) })
    .transform(digitsOnly);
}

/** Turkish IBAN. Outputs the compact upper-case form. */
export function trIban(options: SchemaOptions = {}) {
  return z
    .string()
    .trim()
    .refine((value) => validateIban(value).valid, { message: message("iban", options) })
    .transform(normalizeIban);
}

export interface PhoneSchemaOptions extends SchemaOptions {
  /** Only accept mobile (5xx) numbers. */
  mobileOnly?: boolean;
}

/** Turkish phone number. Outputs E.164, e.g. "+905321234567". */
export function trPhone(options: PhoneSchemaOptions = {}) {
  const key = options.mobileOnly ? "mobile" : "phone";
  return z
    .string()
    .trim()
    .refine(
      (value) => {
        const phone = parsePhone(value);
        return phone !== null && (!options.mobileOnly || phone.type === "mobile");
      },
      { message: message(key, options) },
    )
    .transform((value) => (parsePhone(value) as NonNullable<ReturnType<typeof parsePhone>>).e164);
}

/** Five digit postal code that starts with a real province code. */
export function trPostalCode(options: SchemaOptions = {}) {
  return z
    .string()
    .trim()
    .refine(isValidPostalCode, { message: message("postalCode", options) });
}
