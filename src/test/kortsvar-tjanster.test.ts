/**
 * Kort svar först i introt på /tjanster/takavvattning och /tjanster/takomlaggning (Innehåll 2026-11-03, innehall/kortsvar-tjanstesidor-2026-11-03.md; sökordsluckorna).
 * Priserna kommer ur prices.ts, R2 står ordagrant en gång, och introt står kvar direkt efter det korta svaret. Betongpannor (materials.ts) väntar på Marknadschefens besked.
 */
import { describe, expect, it } from "vitest";
import { prerenderContent } from "../../scripts/prerender-content";
import { ROT_FORBEHALL, beloppLopande } from "../data/prices";
import { services } from "../components/Services";

const antal = (t: string, s: string) => t.split(s).length - 1;

describe("kort svar på tjänstesidor", () => {
  it("takavvattning: priset ur prices.ts, beroende på husets storlek och våningar, R2 en gång, fast pris i offerten", () => {
    const p = prerenderContent("/tjanster/takavvattning")!;
    expect(p.intro.startsWith("Kort svar. Hängrännor med stuprör, komplett: ")).toBe(true);
    expect(p.intro).toContain(beloppLopande("Takavvattning (hängrännor)"));
    expect(p.intro).toContain("beroende på husets storlek och våningar");
    expect(antal(p.intro, ROT_FORBEHALL)).toBe(1);
    expect(p.intro).toContain("Du får ett fast pris i offerten efter en kostnadsfri takkontroll.");
    expect(p.intro.endsWith(services.find((s) => s.slug === "takavvattning")!.description)).toBe(true);
    expect(p.intro).not.toContain("**");
  });

  it("takomläggning: definitionen, riktpriserna ur prices.ts och R2 en gång; introt står kvar efter", () => {
    const p = prerenderContent("/tjanster/takomlaggning")!;
    expect(p.intro.startsWith("Kort svar. En takomläggning innebär att det gamla ytmaterialet rivs, att underlag och läkt byts och att taket läggs på nytt. Det är i stort sett samma arbete som ett takbyte.")).toBe(true);
    for (const n of ["Betongpannetak", "Lertegeltak", "Dubbelfalsat plåttak"]) expect(p.intro, n).toContain(beloppLopande(n));
    expect(antal(p.intro, ROT_FORBEHALL)).toBe(1);
    expect(p.intro.endsWith(services.find((s) => s.slug === "takomlaggning")!.description)).toBe(true);
  });

  it("betongpannor: priset ur prices.ts och R2 i det korta svaret, introt kvar efter, och prisdelen längre ned har sin egen R2 (grind 420)", () => {
    const p = prerenderContent("/material/betongpannor")!;
    expect(p.intro.startsWith("Kort svar. Som riktpris, efter ROT-avdrag och inkl. moms: betongpannor " + beloppLopande("Betongpannetak") + ".")).toBe(true);
    expect(p.intro).toContain("Exakt pris beror på takets storlek, lutning, material och skick.");
    expect(antal(p.intro, ROT_FORBEHALL)).toBe(1);
    expect(p.intro.endsWith("De är tunga, så konstruktionen behöver klara vikten.")).toBe(true);
    expect(antal([p.intro, ...p.paragraphs].join(" "), ROT_FORBEHALL)).toBeGreaterThanOrEqual(2);
    expect(prerenderContent("/material/tp20-plattak")!.intro).not.toContain("Kort svar.");
  });

  it("övriga tjänstesidor har inget kort svar", () => {
    for (const s of ["takrenovering", "platarbeten", "takkupor"]) expect(prerenderContent(`/tjanster/${s}`)!.intro).not.toContain("Kort svar.");
  });
});
