/**
 * Prisfrasering (juristens villkor 2026-10-04, sokordsagare-2026-10-04.md avsnitt 5): "från" eller "ca" exakt som i
 * prislistan (prices.ts). Dubbelfalsat och papptak är "ca", aldrig "från". Fäller bygget om "från <belopp>" står
 * intill dubbelfalsat eller papptak i den byggda HTML-texten. Kontrollerar också att prisposterna i prices.ts har
 * den frasering juristen har godkänt. Körs i postbuild efter vite build.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, sep } from "node:path";
import { prisPost, priceData, PAPPTAK_RIKTPRIS, PRISEXEMPEL_150 } from "../src/data/prices";

const fel: string[] = [];

// 1) Prislistan själv
if (!/^Ca /.test(prisPost("Dubbelfalsat plåttak").priceRange)) fel.push('prices.ts: "Dubbelfalsat plåttak" ska börja med "Ca"');
if (!/^Ca /.test(prisPost("Papptak").priceRange)) fel.push('prices.ts: "Papptak" ska börja med "Ca"');

// 1b) Strukturerade data på tjänst × ort-sidor får inga belopp (regel 5, backlog 1ci): servicePriceDescriptionsRaw i
// src/data/service-price-descriptions.ts (flyttad dit i gren 168). Ett belopp ("1 200 kr/m²", "från 8 000 kr") i tabellen fäller bygget.
{
  const src = readFileSync("src/data/service-price-descriptions.ts", "utf8");
  const block = src.match(/const servicePriceDescriptionsRaw[\s\S]*?\n};/)?.[0] ?? "";
  if (!block) fel.push("service-price-descriptions.ts: servicePriceDescriptionsRaw hittas inte (mönstret i check-prisfrasing.ts måste följa med vid omdöpning)");
  const belopp = block.match(/\d[\d ]*\s*kr(?:\/m²|\/löpmeter)?/g);
  if (belopp) fel.push(`service-price-descriptions.ts: belopp i servicePriceDescriptionsRaw (${belopp.join(", ")}). Riktpriser hör hemma på /priser`);
  if (/tegelprofilerad|ligger normalt lägre|ROT-avdrag tillkommer/.test(block)) fel.push("service-price-descriptions.ts: förbjuden formulering i servicePriceDescriptionsRaw");
}

// 1c) Ortssidornas frågor (location-faqs.ts): inga belopp, ingen "skriftlig" (garantibeviset är pausat) och ingen "Mälardalen"
// (hör bara hemma på regionsidan Mälardalen).
{
  const src = readFileSync("src/data/location-faqs.ts", "utf8").split("\n").filter((l) => !/^\s*(\/\/|\*|\/\*)/.test(l)).join("\n");
  const belopp = src.match(/\d[\d ]*\s*kr\/m²/g);
  if (belopp) fel.push(`location-faqs.ts: belopp (${belopp.join(", ")}). Riktpriser hör hemma på /priser`);
  if (/skriftlig/i.test(src)) fel.push('location-faqs.ts: "skriftlig" (garantibeviset är pausat)');
  if (/Mälardalen/.test(src)) fel.push('location-faqs.ts: "Mälardalen" hör bara hemma på regionsidan');
}

// 1d) Ortstexterna: ordet "container" och "bortforsling" (bortforsling ligger hos Vidar, 10v) och meningen som bedömer taket efter
// husets ålder ("i den ålder där det är dags") får inte finnas i datafilerna för orts-, kommun- och tjänst × ort-texter.
// region-texts.ts ingår sedan del 9 (regionbriefarna för skärgårdsregionerna är rättade).
{
  const filer = ["src/data/locations.ts", "src/data/region-texts.ts", "src/data/combo-overrides.ts", "src/data/location-mall.ts", "src/data/service-location-combos.ts", "src/data/location-faqs.ts"];
  for (const f of filer) {
    const src = readFileSync(f, "utf8");
    for (const [namn, re] of [["container", /container/i], ["bortforsling", /bortforsling/i], ["i den ålder där det är dags", /i den ålder där det är dags/]] as const) {
      if (re.test(src)) fel.push(`${f}: "${namn}" ska inte förekomma`);
    }
  }
}

// 1e) Varumärket "Velux" får inte stå i någon sidmall, komponent eller datafil (Marknadschefen 2026-10-06): en rad i ortssidornas
// tjänstelista (bara i React, därför osedd i statisk HTML) hade det. Regelfilerna i src/data/seo-regler och testerna får nämna ordet
// (de är förbuden och fixturerna), liksom loggfilerna. Den byggda HTML:en kontrolleras också längre ner.
{
  const skip = (p: string) => p.includes(`${sep}seo-regler${sep}`) || p.includes(`${sep}test${sep}`) || p.includes(`${sep}overrides${sep}`);
  const kall = (d: string): string[] =>
    readdirSync(d).flatMap((f) => {
      const p = join(d, f);
      return statSync(p).isDirectory() ? (skip(p + sep) ? [] : kall(p)) : /.(tsx?|json)$/.test(f) && !skip(p) ? [p] : [];
    });
  for (const f of kall("src")) {
    if (/velux/i.test(readFileSync(f, "utf8"))) fel.push(`${f}: ordet "Velux" ska inte förekomma (varumärke, Marknadschefen 2026-10-06)`);
  }
}

// 2) Den byggda texten
const walk = (d: string): string[] =>
  readdirSync(d).flatMap((f) => {
    const p = join(d, f);
    return statSync(p).isDirectory() ? (f === "assets" || f === "admin" ? [] : walk(p)) : p.endsWith(".html") ? [p] : [];
  });
let sidor = 0;
// Tillåtna belopp per kvadratmeter: alla "<n> kr/m²" i prislistan och papptakets riktpris
const tillatnaBelopp = new Set<string>();
for (const c of priceData) for (const i of c.items) for (const x of i.priceRange.match(/\d[\d ]*\s*kr\/m²/g) ?? []) tillatnaBelopp.add(x.replace(/\D/g, ""));
for (const x of PAPPTAK_RIKTPRIS.priceRange.match(/\d[\d ]*\s*kr\/m²/g) ?? []) tillatnaBelopp.add(x.replace(/\D/g, ""));
// Räkneexemplets kr/m² på /priser (Vidar 2026-12-04) är summan delad med 150 m², inte ett riktpris. Det står i prices.ts.
for (const x of PRISEXEMPEL_150.summa.perM2.match(/\d[\d ]*\s*kr\/m²/g) ?? []) tillatnaBelopp.add(x.replace(/\D/g, ""));
for (const f of walk("dist")) {
  // Textnoder (en cell, ett stycke) var för sig, så att intilliggande tabellceller inte blandas ihop
  const noder = readFileSync(f, "utf8")
    .replace(/<script[\s\S]*?<\/script>/g, " ")
    .replace(/<style[\s\S]*?<\/style>/g, " ")
    .split(/<[^>]+>/)
    .map((n) => n.replace(/&amp;/g, "&").replace(/\s+/g, " ").trim())
    .filter(Boolean);
  const path = "/" + f.split(sep).slice(1).join("/").replace(/\.html$/, "");
  if (noder.some((n) => /velux/i.test(n))) fel.push(`${path}: ordet "Velux" ska inte stå i den byggda texten`);
  // Belopp per kvadratmeter i texten (guider, sidor) måste vara ett av beloppen i prices.ts: handskrivna belopp i guiderna
  // får inte avvika från prislistan (backlog 1cv).
  for (const nod of noder) {
    for (const m of nod.matchAll(/(\d[\d ]*\d|\d)(?:\s*[–-]\s*(\d[\d ]*\d|\d))?\s*kr\/m²/g)) {
      for (const n of [m[1], m[2]].filter(Boolean).map((x) => x.replace(/\D/g, ""))) {
        if (!tillatnaBelopp.has(n)) {
          fel.push(`${path}: belopp "${m[0]}" finns inte i prices.ts`);
        }
      }
    }
  }
  // Meningsvis, så att "från" i en annan mening inte räknas
  for (const nod of noder) for (const m of nod.matchAll(/[^.!?]+[.!?]?/g)) {
    const s = m[0];
    // "från <belopp>" fäller bara när det står direkt vid materialet: "dubbelfalsat från 2 000 kr/m²" eller
    // "från 2 000 kr/m² (dubbelfalsat)". "TP20-plåt från 1 200 kr/m², dubbelfalsat ca 2 000 kr/m²" är rätt.
    const belopp = String.raw`(?:ca\s+)?\d[\d ]*\s*kr(?:/m²)?`;
    const material = String.raw`(?:dubbelfals\w*|papptak\w*)`;
    const efter = new RegExp(String.raw`${material}(?:\s+\p{L}+){0,2}\s*:?\s*från\s+${belopp}`, "giu");
    const fore = new RegExp(String.raw`från\s+${belopp}\s*(?:\(\s*)?(?:för\s+|på\s+)?${material}`, "giu");
    const traff = efter.test(s) || fore.test(s);
    if (traff) {
      fel.push(`${path}: "${s.trim().slice(0, 140)}"`);
      sidor++;
      break;
    }
  }
}
if (fel.length) {
  console.error(`[check-prisfrasing] FEL: "från" framför dubbelfalsat eller papptak, eller felaktig prislista (${fel.length}):`);
  for (const f of fel.slice(0, 20)) console.error("  - " + f);
  process.exit(1);
}
console.log(`[check-prisfrasing] OK: "ca" framför dubbelfalsat och papptak överallt (${walk("dist").length} sidor kontrollerade)`);
