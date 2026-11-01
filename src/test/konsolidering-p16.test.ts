/**
 * P1-6 konsolidering (FÖRBEREDD OCH HÅLLEN, väntar på Vidars åtgärdsplan; seo-audit/13 avsnitt 7):
 *  - 21 sidor /takomlaggning-<ort> pekas om med exakt 301-rad till /takbyte-<ort> (/takomlaggning-stockholm lämnas utanför),
 *  - innerstadens 14 flerbostadsområden pekas om till /taklaggare-stockholm och alla rader som pekade på dem pekar dit direkt (ingen kedja),
 *  - Mälardalens sex orter är avindexerade och raderna som pekade på dem pekar på /omraden/malardalen,
 *  - regelantalet ryms under Cloudflare Pages tak (2 000 statiska, 100 dynamiska) och inga interna länkar går till en omdirigerad adress.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { P16_INNERSTAD, P16_MALARDALEN, P16_TAKOMLAGGNING, p16Mal } from "../data/konsolidering-p16";
import { AVINDEXERADE_ORTER, ortAvindexerad } from "../data/avindexerade-orter";
import { OMPEKADE } from "../data/ompekade";
import { SERVICE_KOMMUNER } from "../lib/schema";
import { locations } from "../data/locations";
import { prerenderContent } from "../../scripts/prerender-content";

const rot = resolve(__dirname, "../..");
const rader = readFileSync(resolve(rot, "public/_redirects"), "utf8").split(/\r?\n/).map((r) => r.trim()).filter((r) => /^\/\S+ \S+ (301|200)$/.test(r)).map((r) => r.split(" ") as [string, string, string]);
const kalla = new Map(rader.map(([k, m]) => [k, m]));
const sitemap = readFileSync(resolve(rot, "public/sitemap.xml"), "utf8");

describe("P1-6: omdirigeringarna", () => {
  it("20 takomläggningssidor har en exakt 301-rad till takbyte-<ort>, och /takomlaggning-stockholm behåller sin sida", () => {
    expect(P16_TAKOMLAGGNING.length).toBe(20);
    for (const o of P16_TAKOMLAGGNING) expect(kalla.get(`/takomlaggning-${o}`), o).toBe(`/takbyte-${o}`);
    expect(P16_TAKOMLAGGNING).not.toContain("stockholm");
    expect(P16_TAKOMLAGGNING).not.toContain("norrtalje"); // utanför tills efter mätningen 31/10 (Marknadschefen 2026-10-25)
    expect(kalla.has("/takomlaggning-norrtalje")).toBe(false);
    expect(sitemap).toContain("<loc>https://roslagstak.se/takomlaggning-norrtalje</loc>");
    expect(kalla.has("/takomlaggning-stockholm")).toBe(false);
    expect(OMPEKADE.has("/takomlaggning-stockholm")).toBe(false);
  });
  it("innerstadens 14 stadsdelar pekas om till /taklaggare-stockholm, och ingen rad pekar längre på en stadsdel eller på en Mälardalsort", () => {
    expect(P16_INNERSTAD.length).toBe(14);
    for (const s of P16_INNERSTAD) expect(kalla.get(`/taklaggare-${s}`), s).toBe("/taklaggare-stockholm");
    const mal = new Set(rader.map((r) => r[1]));
    for (const s of [...P16_INNERSTAD, ...P16_MALARDALEN]) expect(mal.has(`/taklaggare-${s}`), `ingen rad ska peka på /taklaggare-${s}`).toBe(false);
  });
  it("raderna som pekade på Mälardalens orter pekar på /omraden/malardalen (30 st), och de är tunna mallsidor (takmålning, bandtäckning, plåttak, betongpannor, tegeltak)", () => {
    const till = rader.filter((r) => r[1] === "/omraden/malardalen");
    expect(till.length).toBe(30);
    for (const [k] of till) expect(k, k).toMatch(/^\/(takmalning|bandtackning|platttak|betongpannor|tegeltak)-(vasteras|strangnas|mariefred|eskilstuna|enkoping|nykoping)$/);
  });
  it("ingen kedja: ingen rads mål är en annan rads källa, och inga dubbletter bland källorna", () => {
    const kallor = rader.map((r) => r[0]);
    expect(new Set(kallor).size).toBe(kallor.length);
    expect(rader.filter((r) => kalla.has(r[1])).map((r) => `${r[0]} -> ${r[1]}`).slice(0, 5)).toEqual([]);
  });
  it("regelantalet: 1 915 statiska rader (1 881 + 34) under taket 2 000 med marginal 85, och 3 dynamiska under 100", () => {
    const statiska = rader.filter((r) => !/[*:]/.test(r[0] + r[1])).length;
    const dynamiska = rader.length - statiska;
    expect(statiska).toBe(1915);
    expect(2000 - statiska).toBe(85);
    expect(dynamiska).toBe(3);
    expect(OMPEKADE.size).toBe(1696);
    for (const p of [...P16_TAKOMLAGGNING.map((o) => `/takomlaggning-${o}`), ...P16_INNERSTAD.map((s) => `/taklaggare-${s}`)]) expect(OMPEKADE.has(p), p).toBe(true);
  });
});

describe("P1-6: avindexering, sajtkarta och länkar", () => {
  it("Mälardalens sex orter och innerstadens 14 är avindexerade (länkfilter och JSON-LD), och Finnhamn är kvar", () => {
    for (const s of [...P16_MALARDALEN, ...P16_INNERSTAD]) expect(ortAvindexerad(s), s).toBe(true);
    expect(AVINDEXERADE_ORTER).toContain("finnhamn");
    for (const s of [...P16_MALARDALEN, ...P16_INNERSTAD]) expect(locations.some((l) => l.slug === s), `${s} finns kvar som ortssida`).toBe(true);
  });
  it("sajtkartan innehåller ingen av de omdirigerade eller avindexerade sidorna, men /takomlaggning-stockholm och målen står kvar", () => {
    for (const o of P16_TAKOMLAGGNING) expect(sitemap, o).not.toContain(`<loc>https://roslagstak.se/takomlaggning-${o}</loc>`);
    for (const s of [...P16_INNERSTAD, ...P16_MALARDALEN]) expect(sitemap, s).not.toContain(`<loc>https://roslagstak.se/taklaggare-${s}</loc>`);
    expect(sitemap).toContain("<loc>https://roslagstak.se/takomlaggning-stockholm</loc>");
    expect(sitemap).toContain("<loc>https://roslagstak.se/takbyte-taby</loc>");
    expect(sitemap).toContain("<loc>https://roslagstak.se/taklaggare-stockholm</loc>");
  });
  it("areaServed i schemat har inte Västerås, Strängnäs, Eskilstuna, Enköping, Uppsala, Knivsta eller Bålsta (S-1) och inte Gnesta (p25)", () => {
    for (const n of ["Västerås", "Strängnäs", "Eskilstuna", "Enköping"]) expect(SERVICE_KOMMUNER, n).not.toContain(n);
    for (const n of ["Uppsala", "Gnesta", "Knivsta", "Bålsta"]) expect(SERVICE_KOMMUNER, n).not.toContain(n);
  });
  it("ingen förrenderad sida länkar till en omdirigerad takomläggningssida eller stadsdelssida (stadsdelarnas egna sidor undantagna: de visas aldrig)", () => {
    const fel: string[] = [];
    const sidor = [...sitemap.matchAll(/<loc>https:\/\/roslagstak\.se([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
    for (const p of sidor) {
      const c = prerenderContent(p);
      if (!c) continue;
      for (const l of c.links) if (p16Mal(l.href.replace(/\/$/, ""))) fel.push(`${p} -> ${l.href}`);
    }
    expect(fel.slice(0, 10)).toEqual([]);
  });
});
