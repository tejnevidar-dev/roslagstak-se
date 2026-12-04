/**
 * Snabbkontrollen och garantimärket på startsidan (Vidar 2026-12-04).
 * - All text i snabbkontrollen är ordagranna delsträngar ur problembiblioteket (granskat av Marknadschefen).
 * - Den statiska HTML:en bär rubriken, alla val och den förvalda panelen, i samma ordning som sidan.
 * - Märket säger bara 20 års utförandegaranti: ingen certifiering, ingen MATAKI, ingen produktgaranti.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { HOME_SNABBKONTROLL as S } from "@/data/home-snabbkontroll";
import { ATGARDER_RAD, problems, SAKERHETSRUTA } from "@/data/problems";
import { HOME_GARANTI } from "@/data/home-erbjudande";
import { prerenderContent } from "../../scripts/prerender-content";

describe("snabbkontrollen", () => {
  it("åtta val, alla finns i problembiblioteket och länkar till sin sida", () => {
    expect(S.rader).toHaveLength(8);
    for (const r of S.rader) {
      const p = problems.find((x) => x.slug === r.slug);
      expect(p, r.slug).toBeDefined();
      expect(r.situation).toBe(p!.title);
      expect(r.lank).toBe(`/takproblem/${r.slug}`);
    }
    expect(new Set(S.rader.map((r) => r.slug)).size).toBe(8);
  });

  it("tecken, akut och åtgärder är ordagranna början ur problembiblioteket", () => {
    for (const r of S.rader) {
      const p = problems.find((x) => x.slug === r.slug)!;
      expect(p.symptom.startsWith(r.tecken), r.slug).toBe(true);
      expect(p.akut.startsWith(r.akut), r.slug).toBe(true);
      expect(p.atgarder.startsWith(r.atgarder), r.slug).toBe(true);
      for (const t of [r.tecken, r.akut, r.atgarder]) {
        expect(t.length, r.slug).toBeGreaterThan(20);
        expect(t, r.slug).toMatch(/[.!?]$/);
      }
    }
    expect(S.atgarderRad).toBe(ATGARDER_RAD);
    expect(S.sakerhet).toBe(SAKERHETSRUTA);
  });

  it("inga priser, garantier eller tidslöften i snabbkontrollens text", () => {
    const allt = JSON.stringify(S);
    // Unicode-gräns: \b klyver "krävs" vid ä
    expect(allt).not.toMatch(/(?<!\p{L})kr(?!\p{L})|kronor|garanti|MATAKI|inom 24/iu);
  });

  it("startsidans statiska HTML har snabbkontrollen direkt efter garantierna", () => {
    const c = prerenderContent("/")!;
    const p = c.paragraphs;
    const iGaranti = p.indexOf(HOME_GARANTI.felText);
    const iRubrik = p.indexOf(S.heading);
    expect(iGaranti).toBeGreaterThan(-1);
    expect(iRubrik).toBe(iGaranti + 1);
    const forst = S.rader[0];
    const ordning = [
      S.heading,
      S.intro,
      ...S.rader.map((r) => r.situation),
      forst.situation,
      `${S.rubriker.tecken}: ${forst.tecken}`,
      `${S.rubriker.akut} ${forst.akut}`,
      `${S.rubriker.atgarder}: ${forst.atgarder} ${S.atgarderRad}`,
      S.cta,
      `${S.lasMer} ${forst.situation.toLowerCase()}`,
      S.sakerhet,
      S.allaLank,
    ];
    expect(p.slice(iRubrik, iRubrik + ordning.length)).toEqual(ordning);
  });
});

describe("garantimärket", () => {
  const kalla = readFileSync(resolve(__dirname, "../components/GarantiMarke.tsx"), "utf8");
  const synlig = kalla.replace(/\/\*[\s\S]*?\*\//g, "");

  it("säger 20 års garanti från RoslagsTak (Vidar 2026-12-04)", () => {
    expect(synlig).toContain('aria-label="20 års garanti från RoslagsTak"');
    expect(synlig).toContain("GARANTI · ROSLAGSTAK · GARANTI · ROSLAGSTAK ·");
    expect(synlig).not.toContain("UTFÖRANDE");
  });

  it("nämner inte certifiering, MATAKI, produktgaranti eller tätskikt", () => {
    expect(synlig).not.toMatch(/certifi|auktoris|MATAKI|produktgaranti|t[äa]tskikt|30/i);
  });

  it("står i heronas hörn på stora skärmar och i garantisektionen bara på mindre", () => {
    expect(readFileSync(resolve(__dirname, "../components/Hero.tsx"), "utf8")).toMatch(/<GarantiMarke[^>]*hidden[^>]*lg:block/);
    expect(readFileSync(resolve(__dirname, "../components/HomeGaranti.tsx"), "utf8")).toMatch(/<GarantiMarke[^>]*lg:hidden/);
  });
});
