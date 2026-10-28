/**
 * P2-5 (grind 400, Innehålls underlag innehall/p2-5-schematexter-2026-10-25.md, beslutet 2026-10-18): schemats texter och areaServed.
 * Ingen Mälardalen, ingen ort utanför Roslagen och Storstockholm; Roslagen och Storstockholm som Place, kommunerna som AdministrativeArea.
 * Uppsala, Knivsta och Bålsta väntar på S-1, takkupor och plåtarbeten på P29-1 och P29-3, takmålning på P29-2.
 */
import { describe, expect, it } from "vitest";
import { SERVICE_AREAS, SERVICE_KOMMUNER, SERVICE_OMRADEN, UTANFOR_OMRADET, buildLocalBusinessLeanSchema, buildLocalBusinessSchema, services } from "@/lib/schema";

type Nod = { "@type": string; name: string };
const full = buildLocalBusinessSchema() as any;
const lean = buildLocalBusinessLeanSchema() as any;
const beskr = (slug: string) => services.find((s) => s.slug === slug)!.description;

describe("P2-5: verksamhetens beskrivning och tjänstebeskrivningar", () => {
  it("2.1: beskrivningen nämner Roslagen och Storstockholm, inte Mälardalen och inte plåtarbeten", () => {
    expect(full.description).toBe("Takfirma med bas i Norrtälje. Takbyte, takomläggning och takrenovering i Roslagen och Storstockholm, med kostnadsfri takkontroll, fast pris i offerten och 10 års utförandegaranti.");
    expect(lean.description).toBe(full.description);
  });
  it("2.2: Service.description per tjänst är Innehålls lydelser", () => {
    expect(beskr("takomlaggning")).toBe("Takbyte och takomläggning med fast pris i offerten efter en kostnadsfri takkontroll. Vi arbetar enligt AMA.");
    expect(beskr("takrenovering")).toBe("Takrenovering med fast pris i offerten efter en kostnadsfri takkontroll. Tillägg bara efter ditt godkännande.");
    expect(beskr("takavvattning")).toBe("Hängrännor och stuprör med fast pris i offerten efter en kostnadsfri takkontroll.");
    expect(beskr("takinspektion")).toBe("Kostnadsfri takkontroll utan förpliktelser. En av våra säljare tittar på taket på plats, det tar ungefär 1–2 timmar.");
    expect(beskr("taksakerhet")).toBe("Takstege, gångbrygga och snörasskydd, med fast pris i offerten efter en kostnadsfri takkontroll.");
    expect(beskr("eternit-asbest")).toBe("Byte av eternittak. Asbesten rivs av en behörig saneringsfirma, och vi samordnar med den och lägger det nya taket.");
    expect(beskr("eternit-asbest")).not.toContain("med tillstånd");
    expect(beskr("takvard")).toBe("Taktvätt: vi börjar med en kostnadsfri takkontroll utan förpliktelser och lämnar en offert med fast pris.");
  });
  it("takkupor och plåtarbeten (P29-1, P29-3) är orörda tills Vidar svarat", () => {
    expect(beskr("takkupor")).toBe("Takkupor och takfönster: vi börjar med en kostnadsfri takkontroll.");
    expect(beskr("platarbeten")).toBe("Fotplåt, vindskiveplåt, skorstensbeslag och dubbelfalsad bandtäckning. Arbete enligt AMA.");
  });
  it("inga priser i Service.description (R2 kan inte stå där)", () => {
    for (const s of services) expect(s.description, s.slug).not.toMatch(/\d+\s?kr|från \d/);
  });
});

describe("P2-5: areaServed och katalogen", () => {
  it("katalogens namn är 'Takarbeten i Roslagen och Storstockholm'", () => {
    expect(full.hasOfferCatalog.name).toBe("Takarbeten i Roslagen och Storstockholm");
  });
  it("katalogens Service-noder har areaServed Place för Roslagen och Storstockholm", () => {
    expect(SERVICE_OMRADEN).toEqual(["Roslagen", "Storstockholm"]);
    for (const o of full.hasOfferCatalog.itemListElement) {
      expect(o.itemOffered.areaServed).toEqual([{ "@type": "Place", name: "Roslagen" }, { "@type": "Place", name: "Storstockholm" }]);
    }
  });
  it("ingen Mälardalen någonstans i verksamhetens noder", () => {
    expect(JSON.stringify(full)).not.toContain("Mälardalen");
    expect(JSON.stringify(lean)).not.toContain("Mälardalen");
  });
  it("kommunerna står som AdministrativeArea i den lätta noden, utan orter utanför området", () => {
    expect(SERVICE_AREAS).toBe(SERVICE_KOMMUNER);
    const namn = (lean.areaServed as Nod[]).map((a) => a.name);
    for (const k of SERVICE_KOMMUNER) expect(namn, k).toContain(k);
    expect((lean.areaServed as Nod[]).every((a) => a["@type"] === "AdministrativeArea")).toBe(true);
    for (const ute of ["Västerås", "Strängnäs", "Eskilstuna", "Enköping", "Gnesta"]) expect(namn, ute).not.toContain(ute);
  });
  it("orterna utanför området (S-1: också Uppsala, Knivsta och Bålsta) står varken som kommun eller som Place; Nykvarn och Pershagen står kvar", () => {
    const namn = (full.areaServed as Nod[]).map((a) => a.name);
    for (const ute of UTANFOR_OMRADET) expect(namn, ute).not.toContain(ute);
    expect(UTANFOR_OMRADET).toEqual(["Västerås", "Strängnäs", "Eskilstuna", "Enköping", "Gnesta", "Mariefred", "Nyköping", "Trosa", "Uppsala", "Knivsta", "Bålsta"]);
    for (const kvar of ["Nykvarn", "Pershagen"]) expect(namn, kvar).toContain(kvar);
    expect(new Set(namn).size).toBe(namn.length);
  });
});
