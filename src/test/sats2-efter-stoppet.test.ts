/**
 * Satsen efter stoppet (Marknadschefens ruta 2026-10-25 02:36, grind 397 och 399, P2-9):
 *  - "många" borta ur tre meningar,
 *  - J1 (kompletta takbyten på Blidö, Singö och i Grisslehamn) högst en gång per sida, dubbletterna stryks utan ersättning,
 *  - J1 i tillatna-pastaenden.json är synkad mot seo-cc,
 *  - MATAKI-produktgarantin (lång och kort form) är borttagen helt på Vidars ord 2026-12-04; bara 20 års utförandegaranti står kvar.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import tillatna from "@/data/seo-regler/tillatna-pastaenden.json";
import { GARANTI_RENOVERING } from "@/data/guarantee";
import { brfFaqs } from "@/data/brf-faqs";
import { BRF_FACTS } from "@/data/brf-sections";
import { homeFaqs } from "@/data/home-faqs";
import { processFaqs } from "@/data/process-faqs";
import { HOME_HERO } from "@/data/home-sections";
import { goodToKnowBoxes, serviceDetails, serviceMeta, tatskiktChip } from "@/data/service-page";
import { serviceBlocks } from "@/data/service-blocks";
import { prerenderContent } from "../../scripts/prerender-content";

const LANG = "som standard underlagstak från MATAKI";
const KORT = "30 års produktgaranti från MATAKI på underlagstaket, som standard";
const J1 = /kompletta takbyten på Blidö/gi;

const alltext = (p: string): string => {
  const c = prerenderContent(p);
  if (!c) throw new Error(`ingen förrenderad sida för ${p}`);
  const syn = [c.title, c.description, c.h1, c.intro, ...c.paragraphs.map((x) => (typeof x === "string" ? x : String((x as { h?: string }).h))), ...c.links.map((l) => l.label)];
  return syn.join("\n");
};
const antal = (t: string, s: string | RegExp): number => (typeof s === "string" ? t.split(s).length - 1 : (t.match(s) ?? []).length);

const MATAKI_SIDOR = ["/", "/tjanster/takomlaggning", "/tjanster/platarbeten", "/brf", "/tjanster/tegeltak"];
const J1_SIDOR = [
  "/",
  ...["takomlaggning", "takrenovering", "platarbeten", "tegeltak", "taksakerhet", "takavvattning", "takkupor", "eternit-asbest", "takinspektion"].map((s) => `/tjanster/${s}`),
];

describe("sats efter stoppet: 'många'", () => {
  it("de tre meningarna (P2-9) är omskrivna och finns inte kvar", () => {
    const kort = readFileSync("src/components/Services.tsx", "utf8");
    expect(kort).not.toContain("där många läckage börjar");
    expect(kort).toContain("Bandtäckning, skorstensinklädnad, fotplåt och beslag.");
    const plat = alltext("/tjanster/platarbeten");
    expect(plat).not.toMatch(/Många läckage/);
    expect(plat).toContain("Ett läckage kan börja vid en anslutning: runt skorstenen, i ränndalen eller vid en genomföring.");
    const tegel = alltext("/tjanster/tegeltak");
    expect(tegel).not.toContain("passar många äldre hus");
    expect(tegel).toContain("Klassiskt och traditionellt utseende.");
  });
});

describe("sats efter stoppet: J1 en gång per sida", () => {
  it.each(J1_SIDOR)("%s: högst en förekomst av 'kompletta takbyten på Blidö'", (p) => {
    expect(antal(alltext(p), J1)).toBeLessThanOrEqual(1);
  });
  it("startsidan och tjänstesidorna har fortfarande J1 en gång (bara dubbletterna är borta)", () => {
    for (const p of J1_SIDOR) expect(antal(alltext(p), J1), p).toBe(1);
  });
  it("rutan 'Uppdragsområde' finns inte längre bland 'Bra att veta' (asideNote bär meningen)", () => {
    for (const slug of Object.keys(serviceDetails)) {
      for (const b of goodToKnowBoxes(slug)) {
        expect(b.t).not.toBe("Uppdragsområde");
        expect(b.d).not.toMatch(/kompletta takbyten på Blidö/);
      }
    }
  });
  it("J1 i tillatna-pastaenden.json är synkad mot seo-cc (rad J1)", () => {
    const j1 = (tillatna as { pastaenden: { id: string; formuleringar: string[]; villkor: string; kalla: string }[] }).pastaenden.find((x) => x.id === "J1")!;
    expect(j1.formuleringar).toContain("Vi har gjort kompletta takbyten på Blidö, på Singö och i Grisslehamn");
    expect(j1.formuleringar).toContain("Kompletta takbyten på Blidö, Singö och i Grisslehamn");
    expect(j1.villkor).toContain("Högst en gång per sida");
    expect(j1.villkor).toContain("Grisslehamn ligger på fastlandet och nämns aldrig som ö");
    expect(j1.kalla).toContain("2026-10-grisslehamn");
    // ledning/ ligger två nivåer upp från en arbetskopia i _vy2/ och en nivå upp från webbsida/ och wt-stack/. I CI (GitHub Actions) finns ingen ledning/: då görs bara provet ovan.
    const seoccFil = ["../ledning", "../../ledning"].map((r) => r + "/crm-ombyggnad/seo-cc-tillatna-pastaenden.md").find((f) => existsSync(f));
    if (!seoccFil) return;
    const seocc = readFileSync(seoccFil, "utf8");
    const rad = seocc.split("\n").find((l) => l.startsWith("| J1 |"))!;
    for (const f of j1.formuleringar.filter((x) => !x.includes("project-texts"))) {
      const kerna = f.replace(/ \(.*\)$/, "");
      expect(rad, kerna).toContain(kerna);
    }
  });
});

describe("MATAKI-produktgarantin borttagen (Vidar 2026-12-04)", () => {
  it.each(MATAKI_SIDOR)("%s: varken lång eller kort form i den synliga texten", (p) => {
    const t = alltext(p);
    expect(antal(t, LANG), "lång").toBe(0);
    expect(antal(t, KORT), "kort").toBe(0);
    expect(t).not.toMatch(/produktgaranti/);
  });
  it("20 års garanti på utförandet nämns fortfarande där MATAKI-meningarna strukits", () => {
    for (const p of MATAKI_SIDOR) expect(alltext(p), p).toMatch(/20 års (utförandegaranti|garanti på utförandet)/);
  });
  it("/hur-det-gar-till: ingen MATAKI-mening, steg 7 oförändrat", () => {
    const t = alltext("/hur-det-gar-till");
    expect(antal(t, LANG)).toBe(0);
    expect(t).toContain("Steg 7 — slutgenomgång: vi går igenom hela arbetet tillsammans med dig. Vi lämnar 20 års garanti på utförandet.");
    expect(processFaqs.map((x) => x.answer).join(" ")).not.toContain(LANG);
  });
  it("startsidans siffror (förädling 2026-12-03: hela siffraraden är borta) och chipet i 'Därför RoslagsTak' är borta", () => {
    expect(readFileSync("src/data/home-sections.ts", "utf8")).not.toMatch(/HOME_TRUST_ITEMS|label: "Utförandegaranti/);
    expect(readFileSync("src/data/home-about.ts", "utf8")).not.toContain("GARANTI_RENOVERING_CHIP");
  });
  it("React-datan har ingen MATAKI-garanti kvar", () => {
    expect(JSON.stringify(HOME_HERO.ledord)).not.toMatch(/MATAKI|produktgaranti/);
    expect(homeFaqs.map((f) => f.answer).join("\n")).not.toContain(LANG);
    expect(serviceMeta.takomlaggning.specs).toContainEqual({ k: "Garanti", v: "20 års utförandegaranti" });
    expect(serviceBlocks.takomlaggning.factCards!.find((c) => c.label === "Garanti")!.text).toBe(GARANTI_RENOVERING);
    expect(serviceBlocks.platarbeten.factCards!.find((c) => c.label === "Garanti")!.text).toBe(GARANTI_RENOVERING);
    for (const s of ["takomlaggning", "platarbeten", "tegeltak"]) expect(tatskiktChip(s), s).toBeNull();
    expect(goodToKnowBoxes("takomlaggning").map((b) => b.t)).not.toContain("Garanti");
    expect(goodToKnowBoxes("platarbeten").map((b) => b.t)).not.toContain("Garanti");
    expect(JSON.stringify(goodToKnowBoxes("tegeltak"))).not.toMatch(/MATAKI|produktgaranti/);
    expect(serviceDetails.tegeltak.benefits.join("\n")).not.toContain("MATAKI");
    expect(JSON.stringify(BRF_FACTS)).not.toMatch(/MATAKI|produktgaranti/);
    expect(brfFaqs.find((f) => f.question === "Vilken garanti får föreningen?")!.answer).not.toContain(LANG);
  });
});
