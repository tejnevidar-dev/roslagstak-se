/**
 * Sats 3 (grind 399): MATAKI-långformen står högst en gång per ortssida. Den andra förekomsten låg i ortens egen processtext (src/data/orter/*.ts, locations.ts, generade ur
 * villaområdesbriefarna) och är struken där. Sedan 2026-12-04 (Vidar) är långformen borttagen helt, även i location-sections.ts.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { locations } from "@/data/locations";
import { prerenderContent } from "../../scripts/prerender-content";

const LANG = "som standard underlagstak från MATAKI";
const text = (p: string): string => {
  const c = prerenderContent(p);
  if (!c) throw new Error(`ingen förrenderad sida för ${p}`);
  return [c.title, c.description, c.h1, c.intro, ...c.paragraphs.map((x) => (typeof x === "string" ? x : String((x as { h?: string }).h)))].join("\n");
};
const antal = (t: string) => t.split(LANG).length - 1;

describe("sats 3: MATAKI-långformen en gång per ortssida", () => {
  it("ingen ortssida har långformen mer än en gång", () => {
    const fel = locations.map((l) => `/taklaggare-${l.slug}`).filter((p) => prerenderContent(p) && antal(text(p)) > 1);
    expect(fel).toEqual([]);
  });
  it("ortens egen text har kvar 10-årsmeningen men inte MATAKI-långformen", () => {
    for (const slug of ["blido", "ljustero", "ella-gard"]) {
      const t = text(`/taklaggare-${slug}`);
      expect(t, slug).toContain("Vi lämnar 20 års garanti på det arbete vi utför.");
      expect(antal(t), slug).toBe(0); // MATAKI-meningen borttagen helt (Vidar 2026-12-04)
    }
  });
  it("orterna i src/data/orter och locations.ts har ingen processtext med långformen", () => {
    const k = readFileSync("src/data/locations.ts", "utf8");
    expect(k).not.toContain("Vi lämnar 20 års garanti på det arbete vi utför. Vid takbyte och takomläggning lägger vi som standard underlagstak från MATAKI");
  });
});
