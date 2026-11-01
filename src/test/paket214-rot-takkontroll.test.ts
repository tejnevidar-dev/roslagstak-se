/**
 * Gren 214 (Juristens besked 2026-10-24, ledning/jurist/svar-rot-tak-och-guider-2026-10-24.md, fråga 2): /rot-avdrag visar inget pris och får därför källraden "Uppgifterna gäller 2026 enligt Skatteverket." i stället för R2;
 * /takkontroll visar inget pris, så meningen "Det förutsätter att du har rätt till fullt ROT-avdrag …" (som hör till ett pris) är struken. Står ett pris på någon av sidorna ska R2 stå där ordagrant.
 */
import { describe, expect, it } from "vitest";
import { ROT_FORBEHALL } from "../data/prices";
import { landingServices } from "../data/landing-services";
import { prerenderContent } from "../../scripts/prerender-content";

const sida = (slug: string) => landingServices.find((l) => l.slug === slug)!;
const text = (url: string) => JSON.stringify(prerenderContent(url)!.paragraphs);
const VISAR_PRIS = /kr\/m²|kr\/löpmeter/;

describe("gren 214: ROT-avdrag och takkontroll (Juristens fråga 2)", () => {
  it("/rot-avdrag har källraden, i datan och i serverns HTML", () => {
    expect(sida("rot-avdrag").listIntro).toContain("Uppgifterna gäller 2026 enligt Skatteverket.");
    expect(text("/rot-avdrag")).toContain("Uppgifterna gäller 2026 enligt Skatteverket.");
  });
  it("/takkontroll har inte meningen som hör till ett pris", () => {
    expect(JSON.stringify(sida("takkontroll"))).not.toContain("Det förutsätter att du har rätt till fullt ROT-avdrag");
    expect(text("/takkontroll")).not.toContain("Det förutsätter att du har rätt till fullt ROT-avdrag");
    expect(text("/takkontroll")).toContain("Om du sedan anlitar oss drar vi ROT-avdraget direkt på fakturan: 30 % av arbetskostnaden.");
  });
  it("ROT-taket i kronor får stå (Skatteverkets tak, inte ett belopp för kundens eget jobb)", () => {
    expect(text("/rot-avdrag")).toContain("högst 50 000 kr per person och år");
    expect(text("/rot-avdrag")).toContain("Rot- och rutavdrag får tillsammans vara högst 75 000 kr per person och år.");
  });
  it("visar en av sidorna ett pris i kr/m² ska R2 stå där ordagrant", () => {
    for (const u of ["/rot-avdrag", "/takkontroll"]) {
      const t = text(u);
      if (VISAR_PRIS.test(t)) expect(t, u).toContain(JSON.stringify(ROT_FORBEHALL).slice(1, -1));
    }
  });
});
