/**
 * Satsen efter stoppet (Marknadschefens ruta 2026-10-25 02:36, grind 397 och 399, P2-9):
 *  - "många" borta ur tre meningar,
 *  - J1 (kompletta takbyten på Blidö, Singö och i Grisslehamn) högst en gång per sida, dubbletterna stryks utan ersättning,
 *  - J1 i tillatna-pastaenden.json är synkad mot seo-cc,
 *  - MATAKI högst en lång och en kort form per sida (startsidan, takomläggning, plåtarbeten, BRF, tegeltak),
 *    och det som behålls ska finnas i både React-datan och serverns HTML.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import tillatna from "@/data/seo-regler/tillatna-pastaenden.json";
import { GARANTI_RENOVERING, GARANTI_RENOVERING_CHIP } from "@/data/guarantee";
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

describe("sats efter stoppet: MATAKI högst en lång och en kort form per sida", () => {
  it.each(MATAKI_SIDOR)("%s: högst en lång och en kort form i den synliga texten", (p) => {
    const t = alltext(p);
    expect(antal(t, LANG), "lång").toBeLessThanOrEqual(1);
    expect(antal(t, KORT), "kort").toBeLessThanOrEqual(1);
  });
  it("sidorna har kvar sin lång- och kortform (utom /brf: kortformen i faktaraden, långformen i FAQ)", () => {
    for (const p of MATAKI_SIDOR) expect(antal(alltext(p), LANG), `${p} lång`).toBe(1);
    for (const p of MATAKI_SIDOR) expect(antal(alltext(p), KORT), `${p} kort`).toBe(1);
  });
  it("rättelsen rör inte det som står kvar: 10 års garanti på utförandet nämns fortfarande där MATAKI-meningarna stryks", () => {
    expect(alltext("/")).toContain("Vi lämnar 10 års garanti på utförandet.");
    expect(alltext("/brf")).toContain("Vi lämnar 10 års garanti på utförandet.");
    expect(alltext("/tjanster/platarbeten")).toContain("Vi lämnar 10 års utförandegaranti på det arbete vi utför.");
    expect(alltext("/tjanster/takomlaggning")).toContain("Vi lämnar 10 års garanti på utförandet.");
    expect(alltext("/tjanster/tegeltak")).toContain("Vi lämnar 10 års garanti på utförandet.");
  });
  it("/hur-det-gar-till: långformen står en gång (FAQ-svaret, som React också visar), inte också i det statiska steg 7", () => {
    const t = alltext("/hur-det-gar-till");
    expect(antal(t, LANG)).toBe(1);
    expect(t).toContain("Steg 7 — slutgenomgång: vi går igenom hela arbetet tillsammans med dig. Vi lämnar 10 års garanti på utförandet.");
    expect(processFaqs.map((x) => x.answer).join(" ")).toContain(LANG);
  });
  it("startsidans siffror (förädling 2026-12-03: hela siffraraden är borta) och chipet i 'Därför RoslagsTak' är borta", () => {
    expect(readFileSync("src/data/home-sections.ts", "utf8")).not.toMatch(/HOME_TRUST_ITEMS|label: "Utförandegaranti/);
    expect(readFileSync("src/data/home-about.ts", "utf8")).not.toContain("GARANTI_RENOVERING_CHIP");
  });
  it("det som behålls finns i React-datan (inte bara i serverns HTML)", () => {
    // startsidan: kortformen i chiplistan, långformen i FAQ
    expect(HOME_HERO.chips).toContain(GARANTI_RENOVERING_CHIP);
    expect(homeFaqs.map((f) => f.answer).join("\n")).toContain(LANG);
    // takomläggning: kortformen i faktarutan, långformen i faktakortet Garanti, inget chip, ingen garantiruta under Bra att veta
    expect(serviceMeta.takomlaggning.specs.map((s) => s.v)).toContain(KORT);
    expect(serviceBlocks.takomlaggning.factCards!.find((c) => c.label === "Garanti")!.text).toContain(LANG);
    expect(tatskiktChip("takomlaggning")).toBeNull();
    expect(goodToKnowBoxes("takomlaggning").map((b) => b.t)).not.toContain("Garanti");
    expect(serviceDetails.takomlaggning.longDesc).not.toContain("MATAKI");
    // plåtarbeten: kortformen i chipet, långformen i faktakortet, ingen garantiruta, FAQ utan MATAKI
    expect(tatskiktChip("platarbeten")).toBe(GARANTI_RENOVERING_CHIP);
    expect(serviceBlocks.platarbeten.factCards!.find((c) => c.label === "Garanti")!.text).toBe(GARANTI_RENOVERING);
    expect(goodToKnowBoxes("platarbeten").map((b) => b.t)).not.toContain("Garanti");
    // tegeltak: kortformen i chipet, långformen i Garanti-rutan, inte i punktlistan
    expect(tatskiktChip("tegeltak")).toBe(GARANTI_RENOVERING_CHIP);
    expect(goodToKnowBoxes("tegeltak").find((b) => b.t === "Garanti")!.d).toContain(LANG);
    expect(serviceDetails.tegeltak.benefits.join("\n")).not.toContain("MATAKI");
    // BRF: kortformen i faktaraden "Underlagstak", långformen i FAQ-svaret
    expect(BRF_FACTS).toContainEqual({ label: "Underlagstak", value: KORT });
    expect(brfFaqs.find((f) => f.question === "Vilken garanti får föreningen?")!.answer).toContain(LANG);
  });
});
