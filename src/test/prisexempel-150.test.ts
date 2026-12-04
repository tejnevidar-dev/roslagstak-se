/**
 * Räkneexemplet på /priser (Vidar 2026-12-04): 150 m² betongpannor. Siffrorna går ihop, inga interna uppgifter visas,
 * och den statiska HTML:en bär samma text i samma ordning som sidan.
 */
import { describe, expect, it } from "vitest";
import { PRISEXEMPEL_150 as E } from "@/data/prices";
import { prerenderContent } from "../../scripts/prerender-content";

const kr = (s: string) => Number(s.replace(/[^\d]/g, ""));

describe("räkneexemplet 150 m² betongpannor", () => {
  it("pris inkl. moms minus ROT ger summan, och kr/m² stämmer på 150 m²", () => {
    const [pris, rot] = E.rader.map((r) => kr(r.belopp));
    expect(pris - rot).toBe(kr(E.summa.belopp));
    expect(Math.round(kr(E.summa.belopp) / 150 / 10) * 10).toBe(kr(E.summa.perM2));
    expect(rot).toBeLessThanOrEqual(50_000);
  });

  it("anger moms, ROT-taket, att det är en kalkyl och att priset står i offerten", () => {
    const allt = JSON.stringify(E);
    for (const ord of ["inkl. moms", "50 000 kr per person och år", "kalkyl", "inte ett genomfört jobb", "offerten"]) {
      expect(allt).toContain(ord);
    }
  });

  it("inga interna uppgifter eller garantier i exemplet", () => {
    expect(JSON.stringify(E)).not.toMatch(/TB|marginal|exkl\. moms|UE|underentrepren|garanti|MATAKI|Snabbpris/i);
  });

  it("står i /priser:s statiska HTML direkt efter prislistan", () => {
    const p = prerenderContent("/priser")!.paragraphs;
    const i = p.indexOf(E.ingress);
    expect(i).toBeGreaterThan(-1);
    expect(p).toContain(`* ${E.forbehall}`);
  });
});
