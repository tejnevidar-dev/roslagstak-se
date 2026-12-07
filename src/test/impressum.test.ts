// @vitest-environment node
/**
 * Impressum (Vidar 2026-12-07): bolagsnamnet står inte i löptexten utan på kontrollsidan /impressum, nådd från sidfotens hörn.
 * Bolagsuppgifterna finns på ett ställe (src/data/bolag.ts) så att namnbytet blir en ändring. Sidan är noindex och utanför sajtkartan.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { BOLAG } from "@/data/bolag";
import { KARRIAR_UPPGIFTER, KARRIAR_UPPGIFTER_ANSVARIG } from "@/data/karriar";

const las = (p: string) => readFileSync(p, "utf8");
const filer = (dir: string): string[] =>
  readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? filer(p) : /\.(ts|tsx)$/.test(n) ? [p.split("\\").join("/")] : [];
  });

describe("Impressum", () => {
  it("bolagsnamnet står i källkoden bara i bolag.ts (plus en kommentar i schema-graph), inte på /cookies eller i förrenderingen", () => {
    const med = filer("src").filter((p) => !p.startsWith("src/test/") && las(p).includes(BOLAG.namn));
    expect(med.sort()).toEqual(["src/data/bolag.ts", "src/lib/schema-graph.ts"]);
    expect(las("scripts/prerender-content.ts")).not.toMatch(/VT6|559539/);
    expect(las("src/pages/CookiesPage.tsx")).toContain('to="/impressum"');
  });

  it("karriärsidans text nämner inte bolaget utan pekar till Impressum", () => {
    expect(KARRIAR_UPPGIFTER_ANSVARIG + KARRIAR_UPPGIFTER).not.toMatch(/VT6|org\.?\s?nr/i);
    expect(las("src/pages/CareersPage.tsx")).toContain('to="/impressum"');
  });

  it("sidfoten länkar till /impressum, sidan finns som route och är noindex utanför sajtkartan", () => {
    expect(las("src/components/Footer.tsx")).toContain('to="/impressum"');
    expect(las("src/AppRoutes.tsx")).toContain('path="/impressum"');
    expect(las("src/pages/ImpressumPage.tsx")).toMatch(/<SEOHead[^>]*noindex/);
    expect(las("scripts/generate-static-heads.mjs")).toMatch(/noindexRoutes = \[[\s\S]*"\/impressum"/);
    expect(las("public/sitemap.xml")).not.toContain("/impressum");
  });
});
