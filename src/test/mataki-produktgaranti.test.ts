/**
 * MATAKI-produktgarantin borttagen (Vidar 2026-12-04: "30 års garanti från mataki ska vi ta bort eftersom man måste vara
 * certifierad matakitakläggare då och det är vi inte."). Tidigare paket-mataki-produktgaranti (Juristens Rättelse 2, 2026-10-25).
 * Provet läser alla förrenderade sidor (sajtkartans sidor, alla ortssidor, alla tjänst × ort-sidor och BRF-sidorna):
 * ingen produktgaranti, ingen 30-årsgaranti och ingen tätskiktsgaranti någonstans. Bara 10 års utförandegaranti.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import monster from "@/data/seo-regler/forbjudna-monster.json";
import tillatna from "@/data/seo-regler/tillatna-pastaenden.json";
import { GARANTI_ETERNIT, GARANTI_RENOVERING } from "@/data/guarantee";
import { GOOGLE_REVIEWS_TEXT } from "@/data/google-reviews-text";
import { locations } from "@/data/locations";
import { generateCombos } from "@/data/service-location-combos";
import { brfLocationSlugs } from "@/data/brf-locations";
import { prerenderContent } from "../../scripts/prerender-content";

/** Allt som påstår en garanti utöver vår egen 10-åriga utförandegaranti. */
const BORTTAGEN = /produktgaranti|t[äa]tskiktsgaranti|30\s*års\s+(?:\p{L}+\s+){0,3}garanti|garanti[^.]{0,40}MATAKI|MATAKI[^.]{0,80}garanti/iu;

const sitemap = readFileSync(resolve(__dirname, "../../public/sitemap.xml"), "utf8");
const sidor = new Set<string>([
  ...[...sitemap.matchAll(/<loc>https:\/\/roslagstak\.se([^<]*)<\/loc>/g)].map((m) => m[1] || "/"),
  ...locations.map((l) => `/taklaggare-${l.slug}`),
  ...generateCombos().map((c) => c.url),
  ...brfLocationSlugs.map((s) => `/brf/${s}`),
  "/brf", "/offert", "/priser", "/takkontroll", "/rot-avdrag", "/takreparation", "/hangrannor", "/akut-lackage", "/platslagare", "/kontakt", "/recensioner", "/cookies", "/material/papptak", "/material/underlagstak",
]);

const alltext = (p: string): string | null => {
  const c = prerenderContent(p);
  if (!c) return null;
  return [c.title, c.description, c.h1, c.intro, ...c.paragraphs, ...c.links.map((l) => l.label), JSON.stringify(c.jsonLd ?? [])].join("\n");
};
const regel = (id: string): RegExp => {
  const m = (monster as { monster: { id: string; monster: string; flaggor: string }[] }).monster.find((x) => x.id === id);
  if (!m) throw new Error(`regeln ${id} saknas`);
  return new RegExp(m.monster, m.flaggor);
};
const FORBJUDNA = ["forbjuden-tatskiktsgaranti", "forbjuden-upp-till-30-ar", "forbjuden-30-ars-garanti", "forbjuden-30-ar-pa-taket-arbetet"];

describe("MATAKI-produktgarantin borttagen 2026-12-04", () => {
  it("spärren träffar de borttagna lydelserna men inte vår egen garanti", () => {
    for (const fel of ["30 års produktgaranti från MATAKI på underlagstaket, som standard", "Underlagstaket har 30 års produktgaranti", "30 års tätskiktsgaranti via MATAKI", "Vi lämnar 30 års garanti", "garanti från tillverkaren MATAKI"]) expect(BORTTAGEN.test(fel), fel).toBe(true);
    for (const ok of [GARANTI_RENOVERING, GARANTI_ETERNIT, "10 års utförandegaranti", "Nytt underlagstak, som standard Haloten PRO eller Haloten STEEL"]) expect(BORTTAGEN.test(ok), ok).toBe(false);
  });

  it("garantimeningarna nämner bara vår utförandegaranti", () => {
    expect(GARANTI_RENOVERING).toBe("Vi lämnar 10 års utförandegaranti på det arbete vi utför.");
    expect(GARANTI_ETERNIT).toBe("Vi lämnar 10 års garanti på utförandet av det nya taket. Saneringen utförs av saneringsfirman.");
  });

  it("tillåtna-listan har ingen formulering med produktgarantin kvar", () => {
    const t = tillatna as unknown as { pastaenden?: { id: string; formuleringar?: string[] }[] };
    const formuleringar = JSON.stringify((t.pastaenden ?? []).map((p) => p.formuleringar ?? []));
    expect(formuleringar).not.toMatch(BORTTAGEN);
  });

  it("de gamla förbjudna mönstren finns kvar i forbjudna-monster.json", () => {
    const ids = (monster as { monster: { id: string }[] }).monster.map((m) => m.id);
    for (const id of ["forbjuden-tatskiktsgaranti", "forbjuden-upp-till-30-ar", "forbjuden-30-ars-garanti", "forbjuden-30-ar-pa-taket-arbetet"]) expect(ids).toContain(id);
  });

  it("alla förrenderade sidor: ingen produktgaranti, ingen 30-årsgaranti och ingen MATAKI-garanti (text, titel, beskrivning, rubrik, länketiketter och schema)", () => {
    const traffar: string[] = [];
    let kollade = 0;
    for (const p of sidor) {
      const t = alltext(p);
      if (t === null) continue;
      kollade++;
      const m = t.match(BORTTAGEN);
      if (m) traffar.push(`${p}: ${m[0]}`);
    }
    console.info(`MATAKI: ${kollade} förrenderade sidor lästa, ${traffar.length} träffar`);
    expect(kollade).toBeGreaterThan(800);
    expect(traffar.slice(0, 10)).toEqual([]);
  });

  it("faktarutan på /tjanster/takomlaggning visar utförandegarantin", () => {
    const t = alltext("/tjanster/takomlaggning") ?? "";
    expect(t).toContain("Garanti: 10 års utförandegaranti");
  });

  it("omdömesrubriken är 'Omdömen på Google', ingressen är oförändrad och ingen sida har den gamla rubriken", () => {
    expect(GOOGLE_REVIEWS_TEXT.title).toBe("Omdömen på Google");
    expect(GOOGLE_REVIEWS_TEXT.ingress).toBe("Läs omdömen om RoslagsTak direkt på vår Google-företagsprofil. Vi publicerar inga egenskrivna recensioner och kan inte kontrollera vem som skriver på Google.");
    let sidorMedRubrik = 0;
    for (const p of sidor) {
      const t = alltext(p);
      if (!t) continue;
      expect(t, p).not.toContain("Omdömen från våra kunder");
      if (t.includes("Omdömen på Google")) sidorMedRubrik++;
    }
    console.info(`Omdömesrubriken 'Omdömen på Google' står på ${sidorMedRubrik} av sidorna`);
    expect(sidorMedRubrik).toBeGreaterThan(300);
  });
});
