/**
 * Gren 179 (#9), PÅ-LÄGE (prov, hålls, pushas inte utan Vidars ja): flaggan BRF_NOINDEX i src/data/avindexerade-brf.ts står på true. De 37 BRF-ortssidorna är noindex, står inte i den spårade sajtkartan,
 * och hubben /brf är oförändrad. Spegelbilden av provet som gäller medan flaggan är av.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { BRF_NOINDEX, brfNoindexVagar } from "../data/avindexerade-brf";
import { brfLocationSlugs } from "../data/brf-locations";
import { isNoindexPath } from "../lib/canonical";

describe("gren 179: BRF noindex (på-läge)", () => {
  it("flaggan är på: alla 37 ortssidor är noindex och saknas i sajtkartan, hubben /brf är kvar", () => {
    expect(BRF_NOINDEX).toBe(true);
    expect(brfNoindexVagar().length).toBe(37);
    const sitemap = readFileSync(resolve(__dirname, "../../public/sitemap.xml"), "utf8");
    for (const s of brfLocationSlugs) {
      expect(isNoindexPath(`/brf/${s}`), s).toBe(true);
      expect(sitemap, s).not.toContain(`<loc>https://roslagstak.se/brf/${s}</loc>`);
    }
    expect(isNoindexPath("/brf")).toBe(false);
    expect(sitemap).toContain("<loc>https://roslagstak.se/brf</loc>");
  });
  it("listan som flaggan styr: 37 sidor under /brf/, aldrig hubben /brf", () => {
    expect(brfLocationSlugs.length).toBe(37);
    expect(brfNoindexVagar().every((p) => /^\/brf\/[a-z0-9-]+$/.test(p))).toBe(true);
  });
});
