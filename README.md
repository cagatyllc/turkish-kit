<p align="center">
  <img src="assets/banner.svg" alt="turkish-kit: Turkish validators and text tools for TypeScript" width="100%" />
</p>

<p align="center">
  <a href="https://github.com/cagatyllc/turkish-kit/actions/workflows/ci.yml"><img src="https://github.com/cagatyllc/turkish-kit/actions/workflows/ci.yml/badge.svg" alt="CI" /></a>
  <img src="https://img.shields.io/badge/TypeScript-ready-3178C6?logo=typescript&logoColor=white" alt="TypeScript" />
  <img src="https://img.shields.io/badge/tests-64%20passing-7ee787" alt="64 tests passing" />
  <img src="https://img.shields.io/badge/dependencies-0-86A8E7" alt="Zero dependencies" />
  <img src="https://img.shields.io/badge/zod-3%20%7C%204-3068b7" alt="Works with Zod 3 and 4" />
  <img src="https://img.shields.io/badge/license-MIT-91EAE4" alt="License: MIT" />
</p>

<p align="center">
  <a href="#usage">Usage</a> •
  <a href="#zod">Zod</a> •
  <a href="#api">API</a> •
  <a href="#türkçe">Türkçe</a>
</p>

Every Turkish web app ends up writing the same helpers: check a T.C. Kimlik No, check a tax number, read an IBAN, clean up a phone number, upper-case "istanbul" without losing the dot on the İ, sort names the Turkish way, and print "YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI" on an invoice. **turkish-kit** puts all of that in one small, typed, tested package.

> 🇹🇷 Türkçe açıklama aşağıda: [Türkçe](#türkçe)

- **Zero runtime dependencies**, tree-shakable, ESM, works in Node, Deno, Bun and the browser
- **Same output everywhere**: no reliance on whatever locale data the runtime ships
- **Zod schemas** with English or Turkish error messages, in a separate entry point
- Checksums tested against published sample numbers

<p align="center">
  <img src="assets/demo.svg" alt="Terminal demo: isValidTckn, getIbanBank, formatPhone, trUpperCase, trSort, slugify and liraToWords" width="85%" />
</p>

## Install

```bash
npm install github:cagatyllc/turkish-kit
```

## Usage

```ts
import {
  isValidTckn,
  isValidVkn,
  validateIban,
  parsePhone,
  trUpperCase,
  trSort,
  slugify,
  liraToWords,
  formatLira,
} from "turkish-kit";

isValidTckn("17291716060");           // true
isValidVkn("4540536920");             // true

validateIban("tr29 0006 4000 0011 2345 6789 01");
// { valid: true, iban: { iban: "TR290006400000112345678901",
//   formatted: "TR29 0006 4000 0011 2345 6789 01",
//   bankCode: "00064", bank: "Türkiye İş Bankası", accountNumber: "0000112345678901" } }

parsePhone("+90 (532) 123 45 67");
// { national: "5321234567", e164: "+905321234567",
//   international: "+90 532 123 45 67", local: "0532 123 45 67", type: "mobile" }

trUpperCase("istanbul");              // "İSTANBUL"
trSort(["şeker", "su", "çay", "cam"]); // ["cam", "çay", "su", "şeker"]
slugify("İkinci El Araç Fiyatları");  // "ikinci-el-arac-fiyatlari"

liraToWords(1250.5);                  // "bin iki yüz elli Türk lirası elli kuruş"
liraToWords(1250.5, { invoice: true }); // "YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI ELLİ KURUŞ"
formatLira(1234567.5);                // "₺1.234.567,50"
```

### Why not just `toUpperCase()`?

<p align="center">
  <img src="assets/casing.svg" alt="istanbul.toUpperCase() gives ISTANBUL, trUpperCase gives İSTANBUL; IŞIK.toLowerCase() gives işik, trLowerCase gives ışık" width="85%" />
</p>

`toLocaleUpperCase("tr")` fixes this on most runtimes, but not every environment ships full locale data, and a search index built on one machine has to match a query typed on another. These helpers swap i/İ and ı/I themselves, so the answer never depends on the runtime.

## Zod

<p align="center">
  <img src="assets/zod.svg" alt="A Zod object using tckn, trIban and trPhone, next to a form that shows Turkish error messages" width="85%" />
</p>

```ts
import { z } from "zod";
import { taxId, tckn, trIban, trPhone, trPostalCode } from "turkish-kit/zod";

const Customer = z.object({
  id: tckn({ locale: "tr" }),          // "172 917 160 60" → "17291716060"
  taxNumber: taxId(),                  // VKN or TCKN, as on invoices
  iban: trIban(),                      // → compact upper-case IBAN
  phone: trPhone({ mobileOnly: true }),// → "+905321234567", ready for SMS APIs
  postalCode: trPostalCode(),
});
```

Every schema takes `{ locale: "en" | "tr" }` or your own `{ message }`. Zod is an optional peer dependency (version 3.23+ or 4): the main entry point never imports it.

## API

### Identity numbers

| Function | Returns |
| --- | --- |
| `isValidTckn(input)` | `true` for an 11 digit T.C. Kimlik No with valid check digits |
| `isValidVkn(input)` | `true` for a 10 digit Vergi Kimlik No with a valid last digit |
| `detectTaxId(input)` | `"tckn"`, `"vkn"` or `null` |
| `generateTckn(random?)` | A random, checksum-valid TCKN for **test data only** |

These are checksum checks. They tell you a number is well-formed, not that it belongs to a real person or an active company; that needs the official NVİ and GİB services.

### IBAN

| Function | Returns |
| --- | --- |
| `validateIban(input)` | `{ valid: true, iban }` or `{ valid: false, error }` |
| `isValidIban(input)` / `formatIban(input)` | Boolean / `"TR29 0006 ..."` or `null` |
| `getIbanBank(input)` | Bank name from the 5 digit code, or `null` |
| `TR_BANKS` | Code → name map from TCMB's FAST participant list |

Error codes: `EMPTY`, `NOT_TR`, `BAD_LENGTH`, `BAD_FORMAT`, `BAD_CHECKSUM`.

### Phone and postal code

| Function | Returns |
| --- | --- |
| `parsePhone(input)` | `{ national, e164, international, local, type }` or `null` |
| `isValidPhone(input)` / `isMobilePhone(input)` | Boolean |
| `formatPhone(input, "local" \| "international" \| "e164")` | String or `null` |
| `isValidPostalCode(input)` / `getPostalCodeProvince(input)` | Boolean / `"İstanbul"` or `null` |
| `PROVINCES` / `getProvinceName(code)` | The 81 provinces by code |

`type` is `"mobile"` (5xx), `"landline"` (2xx, 3xx, 4xx) or `"non-geographic"` (8xx, such as 0850).

### Text

| Function | Example |
| --- | --- |
| `trUpperCase` / `trLowerCase` | `"istanbul"` → `"İSTANBUL"`, `"IŞIK"` → `"ışık"` |
| `trTitleCase` | `"istanbul'da bir gün"` → `"İstanbul'da Bir Gün"` |
| `trCompare` / `trSort` | Turkish alphabet order: c < ç, ı < i, s < ş |
| `toAscii` | `"Çağatay Lüleci"` → `"Cagatay Luleci"` |
| `slugify(input, { separator })` | `"Kahve & Çay"` → `"kahve-ve-cay"` |

### Money

| Function | Example |
| --- | --- |
| `numberToWords(n)` | `2001000` → `"iki milyon bin"` |
| `liraToWords(amount, { invoice, unit })` | `0.75` → `"yetmiş beş kuruş"` |
| `formatLira(amount, { symbol, decimals })` | `1234.5` → `"₺1.234,50"`, `{ symbol: "TL" }` → `"1.234,50 TL"` |

## Related

[turkish-plate](https://github.com/cagatyllc/turkish-plate) validates and formats Turkish vehicle licence plates.

## Development

```bash
npm install
npm test          # vitest
npm run typecheck
npm run assets    # redraws the README images from the built library
```

## License

MIT © [Çağatay Lüleci](https://github.com/cagatyllc)

---

## Türkçe

Her Türk web uygulaması aynı yardımcıları yeniden yazar: T.C. Kimlik No ve vergi numarası kontrolü, IBAN okuma, telefon numarası temizleme, "istanbul"u noktası kaybolmadan büyük harfe çevirme, isimleri Türk alfabesine göre sıralama ve faturaya "YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI" yazdırma. **turkish-kit** bunların hepsini küçük, tipli ve testli tek bir pakette toplar.

- **Çalışma zamanı bağımlılığı yok**, tree-shaking destekli, Node, Deno, Bun ve tarayıcıda çalışır
- **Her ortamda aynı sonuç**: çalışma ortamının dil verisine bağlı değildir
- **Zod şemaları**, İngilizce veya Türkçe hata mesajlarıyla, ayrı bir giriş noktasında
- Kontrol algoritmaları yayımlanmış örnek numaralarla test edildi

### Kurulum

```bash
npm install github:cagatyllc/turkish-kit
```

### Kullanım

```ts
import { isValidTckn, validateIban, parsePhone, trUpperCase, liraToWords } from "turkish-kit";

isValidTckn("17291716060");             // true
validateIban("TR29 0006 4000 0011 2345 6789 01").valid; // true, banka: Türkiye İş Bankası
parsePhone("0532 123 45 67")?.e164;     // "+905321234567"
trUpperCase("istanbul");                // "İSTANBUL"
liraToWords(1250.5, { invoice: true }); // "YALNIZ BİN İKİ YÜZ ELLİ TÜRK LİRASI ELLİ KURUŞ"
```

### Zod ile

```ts
import { z } from "zod";
import { tckn, trIban, trPhone } from "turkish-kit/zod";

const Musteri = z.object({
  tckn: tckn({ locale: "tr" }),                    // "Geçersiz T.C. kimlik numarası"
  iban: trIban({ locale: "tr" }),
  telefon: trPhone({ mobileOnly: true, locale: "tr" }),
});
```

### Neler var

- **Kimlik:** `isValidTckn`, `isValidVkn`, `detectTaxId`, `generateTckn` (yalnızca test verisi için)
- **IBAN:** `validateIban`, `formatIban`, `getIbanBank`, `TR_BANKS` (TCMB FAST katılımcı listesi)
- **Telefon ve posta kodu:** `parsePhone`, `formatPhone`, `isMobilePhone`, `getPostalCodeProvince`
- **Metin:** `trUpperCase`, `trLowerCase`, `trTitleCase`, `trSort`, `toAscii`, `slugify`
- **Para:** `numberToWords`, `liraToWords`, `formatLira`

Kimlik kontrolleri yalnızca numaranın doğru biçimde olduğunu gösterir; kişinin veya şirketin gerçekten var olduğunu doğrulamak için resmi NVİ ve GİB servisleri gerekir.

### Lisans

MIT © [Çağatay Lüleci](https://github.com/cagatyllc)
