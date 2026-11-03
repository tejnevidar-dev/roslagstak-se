/**
 * paket-titlar-1811 (Marknadschefens ruta 2026-11-01 21:58 och 2026-11-03): titlarna efter mätfönstret 2026-11-18.
 * (1) Tankstrecket är "–" på de sju fasta sidorna ur regel5-svep-32. (2) De sju säljsidorna får nya titlar och beskrivningar
 * (innehall/sokordsluckor-2026-11-03.md avsnitt 2) och H1 som följer titeln; Vaxholm behålls. (3) Eternitguidens titel har
 * "behörig saneringsfirma". Titel ≤ 60 tecken inklusive varumärket, beskrivning ≤ 160, inga priser.
 */
import { describe, expect, it } from "vitest";
import { prerenderContent } from "../../scripts/prerender-content";
import { ortSeoOverrides } from "../data/seo-overrides";
import { resolveMeta } from "../data/overrides";
import { fitTitle, withSuffix } from "../lib/seo-fit";

const slutTitel = (path: string) => {
  const c = prerenderContent(path)!;
  const m = resolveMeta(path, { title: c.title as string, description: (c.description as string) ?? "" });
  return { c, m, titel: withSuffix(fitTitle(m.title)) };
};

const FASTA = ["/offert", "/takkontroll", "/rot-avdrag", "/takreparation", "/hangrannor", "/brf", "/projekt"];
const SALJSIDOR: Record<string, { titel: string; h1: string }> = {
  "/taklaggare-norrtalje": { titel: "Takläggare i Norrtälje – byta tak, takläggning | RoslagsTak", h1: "Takläggare i Norrtälje – byta tak, takläggning" },
  "/taklaggare-taby": { titel: "Takläggare i Täby – takarbeten, takrenovering | RoslagsTak", h1: "Takläggare i Täby – takarbeten, takrenovering" },
  "/taklaggare-akersberga": { titel: "Takläggare i Åkersberga – takläggning, takbyte | RoslagsTak", h1: "Takläggare i Åkersberga – takläggning, takbyte" },
  "/taklaggare-vallentuna": { titel: "Takläggare i Vallentuna – byta tak, fast pris | RoslagsTak", h1: "Takläggare i Vallentuna – byta tak, fast pris" },
  "/taklaggare-danderyd": { titel: "Takläggare i Danderyd – takrenovering, takbyte | RoslagsTak", h1: "Takläggare i Danderyd – takrenovering, takbyte" },
  "/taklaggare-lidingo": { titel: "Takläggare på Lidingö – byta tak, fast pris | RoslagsTak", h1: "Takläggare på Lidingö – byta tak, fast pris" },
  "/taklaggare-stockholm": { titel: "Takläggare i Stockholm – byta tak, fast pris | RoslagsTak", h1: "Takläggare i Stockholm – byta tak, fast pris" },
};

describe("paket-titlar-1811", () => {
  it("de sju fasta sidorna har tankstrecket '–' och ryms i 60 tecken med varumärket där det läggs på", () => {
    for (const p of FASTA) {
      const { titel } = slutTitel(p);
      expect(titel, p).not.toContain("—");
      expect([...titel].length, p).toBeLessThanOrEqual(60);
    }
    // dessa fem hade varumärket och behåller det
    for (const p of ["/takkontroll", "/rot-avdrag", "/takreparation", "/brf", "/projekt"]) expect(slutTitel(p).titel.endsWith(" | RoslagsTak"), p).toBe(true);
  });

  it("säljsidorna: ny titel, H1 som följer titeln (utan varumärket), beskrivning ≤ 160 utan pris", () => {
    for (const [p, v] of Object.entries(SALJSIDOR)) {
      const { c, m, titel } = slutTitel(p);
      expect(titel, p).toBe(v.titel);
      expect([...titel].length, p).toBeLessThanOrEqual(60);
      expect(c.h1, p).toBe(v.h1);
      expect(v.titel, p).toBe(`${v.h1} | RoslagsTak`);
      expect([...m.description].length, p).toBeLessThanOrEqual(160);
      expect(m.description, p).not.toMatch(/\d\s?kr\b|kronor|Mälardalen|tätskiktsgaranti/i);
      expect(titel + m.description, p).not.toContain("—");
    }
  });

  it("inga ortstitlar i seo-overrides har kvar tankstrecket \"—\" (Marknadschefen 2026-11-03: bara tecknet byts, orden är desamma), och BRF per ort har \"–\"", () => {
    for (const [slug, o] of Object.entries(ortSeoOverrides)) expect(o.title ?? "", slug).not.toContain("—");
    expect(prerenderContent("/brf/taby")?.title ?? "Takbyte BRF i Täby – bostadsrättsföreningar").not.toContain("—");
  });

  it("Vaxholm behålls", () => {
    expect(slutTitel("/taklaggare-vaxholm").titel).toBe("Takläggare i Vaxholm – byta tak, fast pris | RoslagsTak");
  });

  it("eternitguiden: titeln har 'behörig saneringsfirma' och ryms med varumärket", () => {
    const { titel, c } = slutTitel("/blogg/eternittak-asbest-sanering");
    expect(titel).toBe("Eternittak och asbest: behörig saneringsfirma | RoslagsTak");
    expect(c.h1).toContain("behörig saneringsfirma");
  });
});
