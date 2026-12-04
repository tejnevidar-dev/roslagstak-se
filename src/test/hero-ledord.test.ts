import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { HOME_HERO } from "@/data/home-sections";

// Vidar 2026-12-04 kväll: ROT-länken bredvid omdömena bort ur heron, faktalistan ersatt av 3–4 ledord.
describe("heron: våra ledord", () => {
  const hero = readFileSync(resolve(__dirname, "../components/Hero.tsx"), "utf8");

  it("har 3–4 ledord under rubriken Våra ledord", () => {
    expect(HOME_HERO.ledordRubrik).toBe("Våra ledord");
    expect(HOME_HERO.ledord.length).toBeGreaterThanOrEqual(3);
    expect(HOME_HERO.ledord.length).toBeLessThanOrEqual(4);
    // Vidars ord 2026-12-04, i hans ordning
    expect(HOME_HERO.ledord.map((l) => l.ord)).toEqual(["Ansvar", "Kommunikation", "Kompetens", "Respekt"]);
    expect(hero).toContain("HOME_HERO.ledord.map");
  });

  it("lovar bara det som redan är belagt (regel 5)", () => {
    const t = JSON.stringify(HOME_HERO.ledord);
    expect(t).not.toMatch(/MATAKI|tätskikt|produktgaranti|AMA|certifi|auktoris|alltid|bäst|billig/i);
    expect(t).toContain("20 års garanti");
    expect(t).not.toMatch(/\b(10|30) års/);
  });

  it("ROT-länken står inte längre i heron", () => {
    expect(hero).not.toContain("/rot-avdrag");
    expect(hero).not.toContain("ROT-avdrag på tak");
  });
});
