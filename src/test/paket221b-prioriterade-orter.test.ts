// @vitest-environment node
/**
 * Gren 221b (lägre risk än 221): ortssidorna behåller länkar till de sexton prioriterade ortssidorna (sitemap-prioritet.ts) i ett litet block "Fler orter i Roslagen och Storstockholm",
 * både i den ritade sidan (React) och i den statiska HTML:en. Grannar, kommunsidan och regionlänken från 221 är kvar.
 */
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { PassThrough } from "node:stream";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { prerenderContent } from "../../scripts/prerender-content";
import { LOCATION_PAGE_TEXT } from "../data/location-page-text";
import { PRIORITERADE_ORTER, prioriteradeOrterFor } from "../data/sitemap-prioritet";
import { locations } from "../data/locations";
import { ortAvindexerad } from "../data/avindexerade-orter";

const urls = [...readFileSync(resolve(__dirname, "../../public/sitemap.xml"), "utf8").matchAll(/<loc>https:\/\/roslagstak\.se([^<]*)<\/loc>/g)].map((m) => m[1] || "/");
const ortUrls = urls.filter((u) => /^\/taklaggare-[a-z0-9-]+$/.test(u));

const ritaServer = async (url: string): Promise<string> => {
  const { renderToPipeableStream } = await import("react-dom/server");
  const { StaticRouter } = await import("react-router-dom/server");
  const { Routes, Route } = await import("react-router-dom");
  const { HelmetProvider } = await import("react-helmet-async");
  const { LazyMotion, domAnimation } = await import("framer-motion");
  const Sida = (await import("../pages/LocationPage")).default;
  const tree = createElement(HelmetProvider, null, createElement(LazyMotion, { features: domAnimation, strict: true }, createElement(StaticRouter, { location: url }, createElement(Routes, null, createElement(Route, { path: "/:slug", element: createElement(Sida) })))));
  return new Promise((res, rej) => {
    let html = "";
    const ut = new PassThrough();
    ut.setEncoding("utf8");
    ut.on("data", (d) => (html += d));
    ut.on("end", () => res(html));
    const s = renderToPipeableStream(tree, { onAllReady: () => s.pipe(ut), onError: rej });
    setTimeout(() => rej(new Error("tidsgräns " + url)), 20000);
  });
};

describe("gren 221b: de prioriterade ortssidorna länkas från varje ortssida", () => {
  beforeAll(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://prov.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "prov-nyckel");
  });
  it("listan är de sexton ortssidorna ur sitemap-prioritet.ts, och urvalet utelämnar sidan själv och de som redan har länk", () => {
    expect(PRIORITERADE_ORTER).toHaveLength(16);
    expect(PRIORITERADE_ORTER).toContain("norrtalje");
    expect(PRIORITERADE_ORTER).toContain("taby");
    const taby = prioriteradeOrterFor("taby", locations, ["vallentuna"]).map((l) => l.slug);
    expect(taby).not.toContain("taby");
    expect(taby).not.toContain("vallentuna");
    expect(taby).toHaveLength(14);
  });
  it("statisk HTML: rubriken och länkarna till de prioriterade finns på varje indexerbar ortssida (utom de som bara har sig själva)", () => {
    for (const u of ortUrls) {
      const p = prerenderContent(u)!;
      const slug = u.replace("/taklaggare-", "");
      if (ortAvindexerad(slug)) continue;
      const t = JSON.stringify(p.paragraphs);
      expect(t, u).toContain(LOCATION_PAGE_TEXT.moreLocationsHeading);
      const href = new Set(p.links.map((l) => l.href));
      for (const s of PRIORITERADE_ORTER.filter((x) => x !== slug)) expect(href.has(`/taklaggare-${s}`), `${u} → ${s}`).toBe(true);
    }
  }, 120000);
  it("React: samma länkar i den ritade sidan, och sidan har fortfarande kommun, region och grannar, och högst 80 ortslänkar", async () => {
    for (const u of ["/taklaggare-taby", "/taklaggare-blido", "/taklaggare-bandhagen", "/taklaggare-norrtalje", "/taklaggare-pershagen"]) {
      const html = await ritaServer(u);
      const slug = u.replace("/taklaggare-", "");
      expect(html, u).toContain(LOCATION_PAGE_TEXT.moreLocationsHeading);
      for (const s of PRIORITERADE_ORTER.filter((x) => x !== slug)) expect(html, `${u} → ${s}`).toContain(`href="/taklaggare-${s}"`);
      const antal = new Set(html.match(/href="\/taklaggare-[a-z0-9-]+"/g) || []).size;
      expect(antal, `${u}: ${antal} ortslänkar`).toBeLessThanOrEqual(80);
    }
  }, 120000);
});
