import { describe, it, expect } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

/** Vidar 2026-12-07: "nej, du kan ta bort ama". Ingen text mot kund nämner AMA; kommentarer i koden får göra det. */
const utanKommentarer = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:"'])\/\/.*$/gm, "$1");

describe("AMA är borta ur sajtens texter", () => {
  it("ingen källfil i src (utom proven) eller serverns HTML-text har AMA utanför kommentarer", () => {
    const fel: string[] = [];
    const gå = (d: string) => {
      for (const n of readdirSync(d)) {
        const p = join(d, n);
        if (statSync(p).isDirectory()) { if (n !== "test" && n !== "assets") gå(p); }
        else if (/\.(ts|tsx|json)$/.test(n) && /\bAMA\b/.test(utanKommentarer(readFileSync(p, "utf8")))) fel.push(p);
      }
    };
    gå("src");
    if (/\bAMA\b/.test(utanKommentarer(readFileSync("scripts/prerender-content.ts", "utf8")))) fel.push("scripts/prerender-content.ts");
    expect(fel).toEqual([]);
  });
  it("tillåtna påståenden har inte längre AMA", () => {
    expect(readFileSync("src/data/seo-regler/tillatna-pastaenden.json", "utf8")).not.toContain("AMA");
  });
});
