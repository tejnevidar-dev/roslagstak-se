/**
 * Regenerates public/sitemap.xml from the app's data sources.
 *
 * Preserves the static + blog entries (with their lastmod dates) that are
 * already present, and rebuilds the location + service-location combo entries
 * from src/data/locations.ts so the sitemap always matches the routes.
 *
 * lastmod: dagens datum sätts BARA på en sida vars egen text faktiskt har ändrats. Varje sida får ett
 * fingeravtryck av sin egen datakälla (scripts/sitemap-fingerprint.ts: ortens post, titel/meta och egna
 * FAQ-svar för ortssidor, sin post i combo-overrides.ts för tjänst × ort-sidor, annars den förrenderade
 * texten utan JSON-LD och brödsmulor) i src/data/sitemap-lastmod.json. Samma fingeravtryck som sist = samma datum som sist,
 * oavsett hur många gånger generatorn körs. Första körningen (ingen state-fil) tar datum ur den
 * befintliga sitemapen och lämnar sidor utan känt datum utan lastmod. Sidor utan förrenderad text
 * behåller sitt befintliga datum.
 *
 * Run:  bun scripts/generate-sitemap.ts
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { prerenderContent } from "./prerender-content";
import { fingeravtryck } from "./sitemap-fingerprint";
import { locations } from "../src/data/locations";
import { allServiceSlugs } from "../src/data/service-location-combos";
import { hasServiceCombos } from "../src/data/service-slugs";
import { isThinCombo } from "../src/data/thin-combos";
import { arOmpekad } from "../src/data/ompekade";
import { brfLocationSlugs } from "../src/data/brf-locations";
import { canonicalPath, isNoindexPath, normalizePath } from "../src/lib/canonical";
import { synligaOrter } from "../src/data/avindexerade-orter";
import { avindexeradeGuidevagar } from "../src/data/avindexerade-guider";
import { regionSlugs } from "../src/data/regions";
import { ordnaEfterPrioritet } from "../src/data/sitemap-prioritet";

const SITE_URL = "https://roslagstak.se";

interface Entry {
  path: string;
  lastmod?: string;
  changefreq?: string;
  priority?: string;
}

// ---------- 1. Preserve existing static + blog entries from current sitemap ----------
const current = readFileSync(resolve("public/sitemap.xml"), "utf8");
const existingEntries: Entry[] = [];
for (const m of current.matchAll(
  /<url>\s*<loc>([^<]+)<\/loc>(?:\s*<lastmod>([^<]*)<\/lastmod>)?(?:\s*<changefreq>([^<]*)<\/changefreq>)?(?:\s*<priority>([^<]*)<\/priority>)?\s*<\/url>/g,
)) {
  const url = m[1].trim();
  const path = url.startsWith(SITE_URL) ? url.slice(SITE_URL.length) || "/" : url;
  // Skip location and combo pages — we regenerate them below.
  if (/^\/taklaggare-/.test(path)) continue;
  if (/^\/omraden\//.test(path)) continue;
  if (/^\/brf\//.test(path)) continue;
  if (allServiceSlugs.some((s) => locations.some((l) => path === `/${s}-${l.slug}`))) continue;
  existingEntries.push({
    path,
    lastmod: m[2]?.trim() || undefined,
    changefreq: m[3]?.trim() || undefined,
    priority: m[4]?.trim() || undefined,
  });
}

// ---------- 2. Build location pages ----------
const locationEntries: Entry[] = synligaOrter(locations).map((l) => ({
  path: `/taklaggare-${l.slug}`,
  changefreq: "monthly",
  priority: "0.8",
}));

// ---------- 2b. Build region hub pages ----------
const regionEntries: Entry[] = Object.values(regionSlugs).map((slug) => ({
  path: `/omraden/${slug}`,
  changefreq: "monthly",
  priority: "0.8",
}));

// ---------- 2c. Build BRF location pages ----------
const brfEntries: Entry[] = brfLocationSlugs.map((slug) => ({
  path: `/brf/${slug}`,
  changefreq: "monthly",
  priority: "0.7",
}));

// ---------- 3. Build service-location combo pages ----------
const comboEntries: Entry[] = locations.filter((l) => hasServiceCombos(l.region)).flatMap((l) =>
  allServiceSlugs.filter((s) => !isThinCombo(s, l)).map((s) => ({
    path: `/${s}-${l.slug}`,
    changefreq: "monthly",
    priority: "0.7",
  })),
);

// ---------- 4. Assemble + filtrera till indexerbara canonical-URL:er ----------
const rawEntries: Entry[] = [...existingEntries, ...regionEntries, ...locationEntries, ...brfEntries, ...comboEntries];

const skipped: string[] = [];
const seen = new Set<string>();
const entries: Entry[] = [];

for (const entry of rawEntries) {
  const path = normalizePath(entry.path);
  const canonical = canonicalPath(path);

  // Aliassidor (t.ex. /taktvatt, /tjanster/takvard, /boka) hör inte i sitemapen —
  // bara primärversionen ska indexeras.
  if (canonical !== path) {
    skipped.push(`${path} -> alias för ${canonical}`);
    continue;
  }
  // Noindex-sidor (admin m.m.) och 404 ska aldrig med.
  if (isNoindexPath(path) || path === "/404" || path === "/not-found" || avindexeradeGuidevagar().includes(path)) {
    skipped.push(`${path} -> noindex`);
    continue;
  }
  // P1-6: adresser som _redirects pekar om med 301 (exakta rader) hör inte hemma i sajtkartan
  if (arOmpekad(path)) {
    skipped.push(`${path} -> 301`);
    continue;
  }
  if (seen.has(canonical)) {
    skipped.push(`${path} -> dubblett`);
    continue;
  }
  seen.add(canonical);
  entries.push({ ...entry, path: canonical });
}

// ---------- 5. lastmod ur sidans faktiska innehåll ----------
const STATE_FILE = resolve("src/data/sitemap-lastmod.json");
const baseline = !existsSync(STATE_FILE);
const prevState: Record<string, { h: string; d?: string }> = baseline ? {} : JSON.parse(readFileSync(STATE_FILE, "utf8"));
const nextState: Record<string, { h: string; d?: string }> = {};
const today = new Date().toLocaleDateString("sv-SE");
let andrade = 0;
for (const e of entries) {
  const page = prerenderContent(e.path);
  if (!page) continue; // ingen förrenderad text att jämföra: behåll befintligt lastmod
  // Gren 169c: fingeravtrycket är sidans egen datakälla (scripts/sitemap-fingerprint.ts), inte hela den förrenderade sidan med JSON-LD och brödsmulor.
  const h = fingeravtryck(e.path, page);
  const prev = prevState[e.path];
  let d: string | undefined;
  // Oförändrad text men inget sparat datum (t.ex. /omraden, som aldrig fått något): datumet sätts en gång och sparas, och ligger sedan fast
  if (prev) d = prev.h === h ? (prev.d ?? today) : today;
  else d = baseline ? e.lastmod : today; // ny sida efter baslinjen = ändrad i dag
  if (prev && prev.h !== h) andrade++;
  e.lastmod = d;
  nextState[e.path] = d ? { h, d } : { h };
}
writeFileSync(STATE_FILE, JSON.stringify(nextState, null, 1) + "\n");
console.log(`lastmod: ${baseline ? "baslinje skapad" : `${andrade} sidor med ändrad text fick ${today}`}, ${Object.keys(nextState).length} sidor följs`);

function generateSitemap(list: Entry[]): string {
  const urls = list.map((e) => {
    const loc = e.path === "/" ? `${SITE_URL}/` : `${SITE_URL}${e.path}`;
    return [
      "  <url>",
      `    <loc>${loc}</loc>`,
      e.lastmod ? `    <lastmod>${e.lastmod}</lastmod>` : null,
      e.changefreq ? `    <changefreq>${e.changefreq}</changefreq>` : null,
      e.priority ? `    <priority>${e.priority}</priority>` : null,
      "  </url>",
    ]
      .filter(Boolean)
      .join("\n");
  });
  return [
    '<?xml version="1.0" encoding="UTF-8"?>',
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
    ...urls,
    "</urlset>",
  ].join("\n");
}

// P0-2: de prioriterade sidorna (src/data/sitemap-prioritet.ts) står först i sajtkartan
writeFileSync(resolve("public/sitemap.xml"), generateSitemap(ordnaEfterPrioritet(entries)));
console.log(`sitemap.xml: uteslöt ${skipped.length} icke-indexerbara URL:er${skipped.length ? ` (${skipped.slice(0, 8).join(", ")}${skipped.length > 8 ? ", …" : ""})` : ""}`);
console.log(`sitemap.xml written — ${entries.length} entries (${locationEntries.length} locations, ${comboEntries.length} combos, ${existingEntries.length} static/blog).`);
