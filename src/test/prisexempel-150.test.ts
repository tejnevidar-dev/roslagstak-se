/**
 * Räkneexemplet på /priser (Vidar 2026-12-04): standard sadeltak 150 m², betongpannor, 198 700 kr efter ROT inkl. moms, utan pris per m².
 * Siffrorna går ihop, inga interna uppgifter visas, och den statiska HTML:en bär samma text i samma ordning som sidan.
 */
import { describe, expect, it } from "vitest";
import { PRISEXEMPEL_150 as E, ROT_FORBEHALL } from "@/data/prices";
import { prerenderContent } from "../../scripts/prerender-content";

// ² är inte \d, så "150 m²" ger 150
const tal = (s: string) => Number(s.replace(/[^\d]/g, ""));

describe("räkneexemplet 150 m² betongpannor", () => {
  it("150 m², 198 700 kr: strax under 200 000 och inget pris per m²", () => {
    expect(tal(E.yta)).toBe(150);
    expect(E).not.toHaveProperty("perM2");
    expect(tal(E.summa.belopp)).toBe(198700);
    expect(tal(E.summa.belopp)).toBeLessThan(200000);
  });

  it("Vidars villkor: 14–30 graders lutning, halv inklädnad, papp, läkt, vindskivor, plåt, pannor och avvattning", () => {
    const allt = JSON.stringify(E.forutsattningar);
    for (const ord of ["14–30 graders lutning", "halv inklädnad", "underlagstak", "läkt", "Vindskivor", "plåtdetaljer", "Betongpannor", "hängrännor"]) {
      expect(allt).toContain(ord);
    }
  });

  it("anger moms, juristens ROT-förbehåll, att det är ett exempel och att priset står i offerten", () => {
    expect(E.forbehall).toContain("inkl. moms");
    expect(E.forbehall).toContain(ROT_FORBEHALL);
    expect(E.ingress).toContain("inte ett genomfört jobb");
    expect(E.forbehall).toContain("offerten");
  });

  it("inget pris före ROT och inga interna uppgifter eller garantier", () => {
    const allt = JSON.stringify(E);
    expect(allt).not.toMatch(/före ROT|TB|marginal|exkl\. moms|UE|underentrepren|garanti|MATAKI|Snabbpris/i);
  });

  it("står i /priser:s statiska HTML", () => {
    const p = prerenderContent("/priser")!.paragraphs;
    expect(p).toContain(E.ingress);
    expect(p).toContain(`* ${E.forbehall}`);
  });
});
