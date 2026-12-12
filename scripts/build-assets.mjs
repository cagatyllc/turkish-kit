/**
 * turkish-kit
 * Copyright (c) 2026 Çağatay Lüleci (cagatyllc)
 * Licensed under the MIT License. See LICENSE in the project root.
 *
 * Draws the SVG images used in the README. The terminal demo calls the
 * built library, so the outputs in the picture are always the real ones.
 *
 *   npm run assets
 */

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { inspect } from "node:util";
import * as kit from "../dist/index.js";

const OUT = join(dirname(fileURLToPath(import.meta.url)), "..", "assets");
mkdirSync(OUT, { recursive: true });

// Same palette as my GitHub profile header and turkish-plate.
const C = {
  violet: "#7F7FD5",
  blue: "#86A8E7",
  mint: "#91EAE4",
  bg: "#0d1117",
  bg2: "#161b2e",
  panel: "#11182a",
  line: "#2a3350",
  text: "#e6edf3",
  muted: "#8b98b8",
  green: "#7ee787",
  red: "#ff7b72",
  yellow: "#f2cc60",
  trRed: "#E30A17",
};

const MONO = `ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace`;
const SANS = `-apple-system, 'Segoe UI', Helvetica, Arial, sans-serif`;

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

const shadowDef = (id, blur = 10, opacity = 0.45) => `
    <filter id="shadow-${id}" x="-20%" y="-30%" width="140%" height="170%">
      <feDropShadow dx="0" dy="${blur / 2}" stdDeviation="${blur}" flood-color="#000" flood-opacity="${opacity}"/>
    </filter>`;

function write(name, svg) {
  writeFileSync(join(OUT, name), svg.trim() + "\n");
  console.log("wrote assets/" + name);
}

/** A rounded "pill" with a label, used for the module list on the banner. */
function chip(x, y, label, color) {
  const w = 22 + label.length * 10.4;
  return {
    w,
    svg: `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="34" rx="17" fill="${C.panel}" stroke="${color}" stroke-opacity="0.7"/>
      <text x="${x + w / 2}" y="${y + 23}" font-family="${MONO}" font-size="16" fill="${color}" text-anchor="middle">${esc(label)}</text>
    </g>`,
  };
}

/** Terminal window frame with a title, returns the outer SVG. */
function terminal(width, height, title, body) {
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
  <rect width="${width}" height="${height}" rx="14" fill="${C.bg}" stroke="${C.line}"/>
  <path d="M0 14 a14 14 0 0 1 14 -14 H${width - 14} a14 14 0 0 1 14 14 V44 H0 Z" fill="${C.bg2}"/>
  <circle cx="26" cy="22" r="7" fill="#ff5f57"/>
  <circle cx="50" cy="22" r="7" fill="#febc2e"/>
  <circle cx="74" cy="22" r="7" fill="#28c840"/>
  <text x="${width / 2}" y="28" font-family="${SANS}" font-size="14" fill="${C.muted}" text-anchor="middle">${esc(title)}</text>
  ${body}
</svg>`;
}

// ---------------------------------------------------------------- banner
{
  const modules = [
    ["TCKN", C.mint],
    ["VKN", C.mint],
    ["IBAN", C.blue],
    ["phone", C.blue],
    ["postal code", C.blue],
    ["İ/ı casing", C.violet],
    ["a→z sort", C.violet],
    ["slugify", C.violet],
    ["₺ in words", C.yellow],
    ["zod", C.green],
  ];
  let x = 80;
  let y = 250;
  const chips = modules
    .map(([label, color]) => {
      const c = chip(x, y, label, color);
      if (x + c.w > 1200) {
        x = 80;
        y += 46;
        const again = chip(x, y, label, color);
        x += again.w + 12;
        return again.svg;
      }
      x += c.w + 12;
      return c.svg;
    })
    .join("");

  write(
    "banner.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="360" viewBox="0 0 1280 360">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="${C.bg}"/>
      <stop offset="1" stop-color="${C.bg2}"/>
    </linearGradient>
    <linearGradient id="wave" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.violet}"/>
      <stop offset="0.5" stop-color="${C.blue}"/>
      <stop offset="1" stop-color="${C.mint}"/>
    </linearGradient>
    <linearGradient id="title" x1="0" y1="0" x2="1" y2="0">
      <stop offset="0" stop-color="${C.blue}"/>
      <stop offset="1" stop-color="${C.mint}"/>
    </linearGradient>
    <pattern id="dots" width="24" height="24" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.2" fill="${C.line}"/>
    </pattern>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="${C.trRed}" stop-opacity="0.28"/>
      <stop offset="1" stop-color="${C.trRed}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="1280" height="360" rx="18" fill="url(#bg)"/>
  <rect width="1280" height="360" rx="18" fill="url(#dots)" opacity="0.6"/>
  <path d="M0 330 C 220 300, 420 360, 640 330 S 1060 300, 1280 330 V360 H0 Z" fill="url(#wave)" opacity="0.25"/>

  <ellipse cx="1080" cy="120" rx="200" ry="120" fill="url(#glow)"/>
  <!-- crescent and star, drawn from the flag's proportions -->
  <g transform="translate(1040 120)">
    <circle cx="0" cy="0" r="62" fill="${C.trRed}" opacity="0.9"/>
    <circle cx="15" cy="0" r="50" fill="${C.bg2}"/>
    <polygon fill="${C.trRed}" opacity="0.9" transform="translate(66 0) rotate(-18)"
      points="0,-30 7,-9.5 28.5,-9.3 11.3,3.6 17.6,24.3 0,12 -17.6,24.3 -11.3,3.6 -28.5,-9.3 -7,-9.5"/>
  </g>

  <text x="80" y="92" font-family="${MONO}" font-size="20" fill="${C.muted}">npm i github:cagatyllc/turkish-kit</text>
  <text x="78" y="160" font-family="${SANS}" font-weight="800" font-size="68" fill="url(#title)">turkish-kit</text>
  <text x="80" y="206" font-family="${SANS}" font-size="25" fill="${C.text}">Everything Turkish your TypeScript forms keep needing.</text>
  ${chips}
</svg>`,
  );
}

// ---------------------------------------------------------------- terminal demo
{
  const show = (value) => inspect(value, { breakLength: Infinity, colors: false });
  const calls = [
    ['isValidTckn("17291716060")', kit.isValidTckn("17291716060")],
    ['getIbanBank("TR29 0006 4000 0011 2345 6789 01")', kit.getIbanBank("TR29 0006 4000 0011 2345 6789 01")],
    ['formatPhone("05321234567", "international")', kit.formatPhone("05321234567", "international")],
    ['trUpperCase("istanbul")', kit.trUpperCase("istanbul")],
    ['trSort(["şeker", "su", "çay", "cam"])', kit.trSort(["şeker", "su", "çay", "cam"])],
    ['slugify("İkinci El Araç Fiyatları")', kit.slugify("İkinci El Araç Fiyatları")],
    ["liraToWords(1250.5, { invoice: true })", kit.liraToWords(1250.5, { invoice: true })],
  ];
  const lh = 32;
  const top = 84;
  const lines = calls.flatMap(([call, result]) => [
    ["prompt", call],
    [result === false || result === null ? "err" : "ok", show(result)],
  ]);
  const h = top + (lines.length - 1) * lh + 36;
  const body = lines
    .map(([kind, text], i) => {
      const y = top + i * lh;
      if (kind === "prompt") {
        return `<text x="36" y="${y}" font-family="${MONO}" font-size="18" xml:space="preserve"><tspan fill="${C.mint}">&gt; </tspan><tspan fill="${C.text}">${esc(text)}</tspan></text>`;
      }
      const color = kind === "err" ? C.red : C.green;
      return `<text x="58" y="${y}" font-family="${MONO}" font-size="18" fill="${color}" xml:space="preserve">${esc(text)}</text>`;
    })
    .join("\n  ");
  write("demo.svg", terminal(940, h, "node — turkish-kit", body));
}

// ---------------------------------------------------------------- casing bug
{
  const rows = [
    // The plain JS calls run for real too, so the "wrong" column is honest.
    ['"istanbul".toUpperCase()', "istanbul".toUpperCase(), false],
    ['trUpperCase("istanbul")', kit.trUpperCase("istanbul"), true],
    ['"IŞIK".toLowerCase()', "IŞIK".toLowerCase(), false],
    ['trLowerCase("IŞIK")', kit.trLowerCase("IŞIK"), true],
  ];
  const top = 104;
  const rowH = 62;
  const h = top + (rows.length - 1) * rowH + 44;
  const body = rows
    .map(([code, out, good], i) => {
      const y = top + i * rowH;
      const color = good ? C.green : C.red;
      const mark = good ? "✓" : "✗";
      return `
  <rect x="36" y="${y - 34}" width="928" height="50" rx="10" fill="${C.panel}" stroke="${good ? C.line : "#5a2a33"}"/>
  <text x="58" y="${y - 2}" font-family="${MONO}" font-size="19" fill="${C.text}">${esc(code)}</text>
  <text x="560" y="${y - 2}" font-family="${MONO}" font-size="19" fill="${C.muted}">→</text>
  <text x="600" y="${y - 2}" font-family="${MONO}" font-size="21" font-weight="700" fill="${color}">"${esc(out)}"</text>
  <text x="930" y="${y - 1}" font-family="${SANS}" font-size="22" font-weight="700" fill="${color}" text-anchor="middle">${mark}</text>`;
    })
    .join("");
  write(
    "casing.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="${h}" viewBox="0 0 1000 ${h}">
  <rect width="1000" height="${h}" rx="18" fill="${C.bg}"/>
  <text x="36" y="44" font-family="${SANS}" font-weight="700" font-size="21" fill="${C.text}">The dotted İ bug, and the fix</text>
  <text x="964" y="44" font-family="${SANS}" font-size="15" fill="${C.muted}" text-anchor="end">same output on Node, Deno, Bun and every browser</text>
  ${body}
</svg>`,
  );
}

// ---------------------------------------------------------------- zod form
{
  const code = [
    [C.violet, 'import { z } from "zod";'],
    [C.violet, 'import { tckn, trIban, trPhone } from "turkish-kit/zod";'],
    [C.text, ""],
    [C.text, "const Customer = z.object({"],
    [C.text, '  id:    tckn({ locale: "tr" }),'],
    [C.text, '  iban:  trIban({ locale: "tr" }),'],
    [C.text, '  phone: trPhone({ mobileOnly: true, locale: "tr" }),'],
    [C.text, "});"],
  ];
  const codeSvg = code
    .map(
      ([color, line], i) =>
        `<text x="40" y="${96 + i * 30}" font-family="${MONO}" font-size="16" fill="${color}" xml:space="preserve">${esc(line)}</text>`,
    )
    .join("\n  ");

  const fields = [
    ["T.C. Kimlik No", "1729171606", "Geçersiz T.C. kimlik numarası"],
    ["IBAN", "TR29 0006 4000 0011 2345 6789 01", null],
    ["Cep telefonu", "0212 345 67 89", "Geçersiz cep telefonu numarası"],
  ];
  const fx = 600;
  const formSvg = fields
    .map(([label, value, error], i) => {
      const y = 92 + i * 96;
      const border = error ? C.red : C.green;
      return `
  <text x="${fx + 24}" y="${y}" font-family="${SANS}" font-size="15" font-weight="600" fill="${C.muted}">${esc(label)}</text>
  <rect x="${fx + 24}" y="${y + 10}" width="${312}" height="38" rx="8" fill="${C.bg}" stroke="${border}" stroke-width="1.5"/>
  <text x="${fx + 38}" y="${y + 35}" font-family="${MONO}" font-size="14.5" fill="${C.text}">${esc(value)}</text>
  <text x="${fx + 24}" y="${y + 68}" font-family="${SANS}" font-size="14" fill="${error ? C.red : C.green}">${esc(error ?? "✓ Türkiye İş Bankası")}</text>`;
    })
    .join("");

  write(
    "zod.svg",
    `<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="392" viewBox="0 0 1000 392">
  <defs>${shadowDef("form", 10, 0.5)}</defs>
  <rect width="1000" height="392" rx="18" fill="${C.bg}"/>
  <text x="40" y="50" font-family="${SANS}" font-weight="700" font-size="20" fill="${C.text}">Drop-in Zod schemas</text>
  <text x="${fx + 24}" y="50" font-family="${SANS}" font-weight="700" font-size="20" fill="${C.text}">…with Turkish messages</text>
  ${codeSvg}
  <g filter="url(#shadow-form)">
    <rect x="${fx}" y="66" width="360" height="306" rx="14" fill="${C.panel}" stroke="${C.line}"/>
  </g>
  ${formSvg}
</svg>`,
  );
}
