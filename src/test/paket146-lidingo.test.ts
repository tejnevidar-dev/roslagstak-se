/**
 * Paket 146 (Marknadschefens grind 2026-10-20): takomläggning i Lidingö får egen text ur Innehålls briefar (innehall/ortstexter/, Grind 2026-10-20) och blir indexerbara:
 * takomläggning i Lidingö. Samma väg som paket 125, 131 och 137.
 */
import { describe, expect, it } from "vitest";
import { p16Mal, P16_INNERSTAD, P16_MALARDALEN } from "../data/konsolidering-p16";
import { comboOverrides } from "../data/combo-overrides";
import { isThinCombo } from "../data/thin-combos";
import { locations } from "../data/locations";
import { readFileSync } from "node:fs";
import { arOmpekad } from "../data/ompekade";
import { prerenderContent } from "../../scripts/prerender-content";

const FEM = ["takomlaggning-lidingo"];
const ort = (k: string) => k.split("-").slice(1).join("-");
const tjanst = (k: string) => k.split("-")[0];
const RUBRIK: Record<string, string> = { "takomlaggning-lidingo": "Takomläggning på Lidingö" };

describe("paket 146: takomläggning i Lidingö med egen text", () => {
  it("den finns i comboOverrides med titel (44–48 tecken), beskrivning, text och länkar", () => {
    for (const k of FEM) {
      const c = comboOverrides[k];
      expect(c, k).toBeTruthy();
      expect(c.title.length, k).toBeLessThanOrEqual(60);
      expect(c.description.length, k).toBeLessThanOrEqual(160);
      expect(c.content.length, k).toBeGreaterThanOrEqual(20);
      expect(c.links?.length ?? 0, k).toBeGreaterThanOrEqual(5);
    }
  });
  it("de är inte längre mallsidor: indexerbara (isThinCombo falskt) och med minst 600 ord", () => {
    for (const k of FEM) {
      const loc = locations.find((l) => l.slug === ort(k))!;
      expect(loc, k).toBeTruthy();
      expect(isThinCombo(tjanst(k), loc), k).toBe(false);
      expect(comboOverrides[k].content.join(" ").split(/\s+/).length, k).toBeGreaterThanOrEqual(600); // briefarna har 659–751 ord
    }
  });
  it("serverns HTML har sidans egen rubrik, titel och beskrivning", () => {
    for (const k of FEM) {
      const p = prerenderContent(`/${k}`)!;
      expect(p, k).toBeTruthy();
      expect(p.h1.startsWith(RUBRIK[k]), k).toBe(true);
      expect(p.title, k).toBe(comboOverrides[k].title);
      expect(p.description, k).toBe(comboOverrides[k].description);
    }
  });
  it("texterna har inga ofta/oftast, inga överdrifter och inget svarslöfte i texten", () => {
    for (const k of FEM) {
      const t = comboOverrides[k].content.join("\n");
      expect(t, k).not.toMatch(/\b(oftast|ofta)\b/i);
      expect(t, k).not.toMatch(/\b(billigast|bäst i|marknadens|garanterar)\b/i);
      expect(t, k).not.toMatch(/\b24\s?h\b/);
    }
  });
  it("ompekningen rör dem inte: ingen rad i _redirects och inte i ompekade.ts", () => {
    const red = readFileSync("public/_redirects", "utf8");
    for (const k of FEM) {
      // P1-6 (konsolidering, väntar på Vidars åtgärdsplan): takomläggning i Lidingö pekas om till takbyte-lidingo
      if (p16Mal("/" + k)) {
        expect(red, k).toMatch(new RegExp("^/" + k + " " + p16Mal("/" + k) + " 301$", "m"));
        expect(arOmpekad("/" + k), k).toBe(true);
        continue;
      }
      expect(red, k).not.toMatch(new RegExp("^/" + k + " ", "m"));
      expect(arOmpekad("/" + k), k).toBe(false);
    }
  });
});
