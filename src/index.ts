/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 */

export { detectTaxId, generateTckn, isValidTckn, isValidVkn } from "./identity.js";

export {
  TR_BANKS,
  formatIban,
  getIbanBank,
  isValidIban,
  normalizeIban,
  validateIban,
} from "./iban.js";
export type { IbanError, IbanResult, TurkishIban } from "./iban.js";

export { formatPhone, isMobilePhone, isValidPhone, parsePhone } from "./phone.js";
export type { PhoneType, TurkishPhone } from "./phone.js";

export { getPostalCodeProvince, isValidPostalCode } from "./postal.js";

export { PROVINCES, getProvinceName } from "./provinces.js";

export {
  slugify,
  toAscii,
  trCompare,
  trLowerCase,
  trSort,
  trTitleCase,
  trUpperCase,
} from "./text.js";
export type { SlugifyOptions } from "./text.js";

export { formatLira, liraToWords, numberToWords } from "./money.js";
export type { FormatLiraOptions, LiraWordsOptions } from "./money.js";
