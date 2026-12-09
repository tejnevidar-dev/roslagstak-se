/**
 * Grindsvar 458 p1: länken till ortssidan från en tjänst × ort-sida gick via 301 när ortssidan är ompekad (stadsdelarna, t.ex. /taklaggare-sodermalm → /taklaggare-stockholm),
 * 27 sid-länkpar i serverns HTML. Provet i ompekade-lankar.test.ts tog bara de 80 första orterna och hoppade över innerstaden, så det här provet tar alla.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { locations } from "../data/locations";
import { OMPEKADE, OMPEKADE_ORTSIDA_MAL, arOmpekad } from "../data/ompekade";
import { comboOrtsidaLank } from "../data/combo-links";
import { allServiceSlugs, hasServiceCombos } from "../data/service-slugs";
import { prerenderContent } from "../../scripts/prerender-content";

describe("grindsvar 458 p1: länken till ortssidan pekar på slutadressen", () => {
  it("OMPEKADE_ORTSIDA_MAL har exakt takläggarraderna efter gren 129-kommentaren i _redirects, och inget mål är självt ompekat", () => {
    const rader = readFileSync("public/_redirects", "utf8").split(/\r?\n/);
    const start = rader.findIndex((r) => r.startsWith("# Ompekning (gren 129"));
    const fran = Object.fromEntries(
      rader.slice(start).map((r) => r.trim()).filter((r) => /^\/taklaggare-[a-z0-9-]+ \/\S* 301$/.test(r)).map((r) => r.split(" ").slice(0, 2)),
    );
    expect(OMPEKADE_ORTSIDA_MAL).toEqual(fran);
    expect(Object.keys(OMPEKADE_ORTSIDA_MAL).length).toBe(14);
    for (const mal of Object.values(OMPEKADE_ORTSIDA_MAL)) {
      expect(arOmpekad(mal), mal).toBe(false);
      expect(locations.some((l) => `/taklaggare-${l.slug}` === mal), mal).toBe(true);
    }
  });

  it("comboOrtsidaLank: stadsdel → Stockholm med Stockholms etikett, övriga orter oförändrade", () => {
    expect(comboOrtsidaLank({ locationSlug: "sodermalm", prep: "på", locationName: "Södermalm" })).toEqual({ href: "/taklaggare-stockholm", label: "Takläggare i Stockholm" });
    expect(comboOrtsidaLank({ locationSlug: "taby", prep: "i", locationName: "Täby" })).toEqual({ href: "/taklaggare-taby", label: "Takläggare i Täby" });
  });

  it("ingen tjänst × ort-sida i serverns HTML länkar till en ompekad adress (alla orter, alla tjänster)", () => {
    const fel: string[] = [];
    let sidor = 0;
    for (const l of locations.filter((x) => hasServiceCombos(x.region))) {
      for (const s of allServiceSlugs) {
        const sida = `/${s}-${l.slug}`;
        if (arOmpekad(sida)) continue; // sidan själv pekas om och serveras aldrig
        const c = prerenderContent(sida);
        if (!c) continue;
        sidor++;
        for (const k of c.links) if (OMPEKADE.has(k.href)) fel.push(`${sida} -> ${k.href}`);
      }
    }
    expect(sidor).toBeGreaterThan(100);
    expect(fel.slice(0, 10)).toEqual([]);
  });

  it("React-sidan använder samma regel", () => {
    expect(readFileSync("src/pages/ServiceLocationPage.tsx", "utf8")).toContain("comboOrtsidaLank(combo)");
  });
});
