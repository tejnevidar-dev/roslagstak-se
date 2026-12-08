/**
 * Sökordsluckor (fas 3, grind 418, innehall/sokordsluckor-2026-11-03.md): interna länkar i första stycket på de sidor som visas för "takläggare <ort>", bara på ord som redan stod där,
 * och ett kort svar med riktpris och R2 först på /takomlaggning-stockholm. Serverns HTML och React läser samma data.
 */
import { describe, expect, it } from "vitest";
import { comboOverrides } from "@/data/combo-overrides";
import { regionTexts } from "@/data/region-texts";
import { ROT_FORBEHALL, beloppLopande } from "@/data/prices";
import { stripInlineMd } from "@/lib/inline-md";
import { prerenderContent } from "../../scripts/prerender-content";

const LANKAR: [string, string, string][] = [
  ["/takbyte-sollentuna", "/taklaggare-sollentuna", "Sollentuna"],
  ["/takbyte-huddinge", "/taklaggare-huddinge", "Huddinge"],
  ["/takbyte-sundbyberg", "/taklaggare-sundbyberg", "Sundbyberg"],
  ["/omraden/osteraker", "/taklaggare-akersberga", "takläggare i Österåker"],
  ["/omraden/stockholms-stad", "/taklaggare-stockholm", "Stockholms stad"],
];

describe("sökordsluckor: länkar i första stycket", () => {
  it.each(LANKAR)("%s länkar till %s med de ord som redan stod där (%s), och serverns HTML har länken", (sida, mal, ord) => {
    const p = prerenderContent(sida)!;
    expect(p.links.map((l) => l.href), sida).toContain(mal);
    expect((p.inlineLinks ?? []).some((l) => l.href === mal && l.label === ord), sida).toBe(true);
    // ingen markdown kvar i den statiska texten, och texten är densamma utan länken
    const text = [p.intro, ...p.paragraphs.slice(0, 2)].join("\n");
    expect(text).not.toMatch(/\]\(\//);
    expect(text).toContain(ord);
  });

  it("länkarna sitter i första stycket: kombinationssidorna i content[0], regionsidorna i introt", () => {
    for (const [nyckel, ort] of [["takbyte-sollentuna", "sollentuna"], ["takbyte-huddinge", "huddinge"], ["takbyte-sundbyberg", "sundbyberg"]]) {
      expect(comboOverrides[nyckel].content[0], nyckel).toContain(`](/taklaggare-${ort})`);
    }
    expect(regionTexts["Österåker"].intro).toContain("[takläggare i Österåker](/taklaggare-akersberga)");
    expect(regionTexts["Stockholms stad"].intro).toContain("[Stockholms stad](/taklaggare-stockholm)");
  });
});

describe("sökordsluckor: kort svar på /takomlaggning-stockholm", () => {
  it("först på sidan, riktpriser ur prices.ts och R2 ordagrant en gång, i samma stycke", () => {
    const k = comboOverrides["takomlaggning-stockholm"].content[0];
    expect(k.startsWith("**Kort svar.** Som riktpris, efter ROT-avdrag och inkl. moms: ")).toBe(true);
    expect(k).toContain(`betongpannor ${beloppLopande("Betongpannetak")}, TP20-plåt ${beloppLopande("TP20 plåttak")}, lertegel och pannplåt ${beloppLopande("Lertegeltak")}, dubbelfalsat plåttak ${beloppLopande("Dubbelfalsat plåttak")}.`);
    expect(k).toContain("betongpannor från 1 300 kr/m², TP20-plåt från 1 400 kr/m², lertegel och pannplåt från 1 500 kr/m², dubbelfalsat plåttak från 2 000 kr/m².");
    expect(k.split(ROT_FORBEHALL).length - 1).toBe(1);
    expect(k).not.toMatch(/\b(alltid|många|ofta|certifierad|behörig)\b/i);
    const p = prerenderContent("/takomlaggning-stockholm")!;
    expect([p.intro, ...p.paragraphs]).toContain(stripInlineMd(k));
  });
});
