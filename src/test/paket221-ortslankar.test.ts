// @vitest-environment node
/**
 * Gren 221 (SEO-revision 2026-10-24, åtgärd 22): blocket med alla ortslänkar på varje ortssida är borta och ersatt av grannar, kommunens sida och regionen i sidokolumnens block "Takläggare i närområdet".
 * Provet kräver att React-sidan inte längre har över 60 ortslänkar, att varje ortssida har blocket med region, att kommunsidan finns där den ska, och att varje indexerad ortssida fortfarande får minst tre inlänkar från andra sidor i serverns HTML.
 */
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { PassThrough } from "node:stream";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { prerenderContent } from "../../scripts/prerender-content";
import { LOCATION_PAGE_TEXT } from "../data/location-page-text";
import { locations } from "../data/locations";
import { regionLinkLabel, regionSlugs } from "../data/regions";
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

describe("gren 221: ortslänkarna", () => {
  beforeAll(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://prov.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "prov-nyckel");
  });
  it("rubriken för alla ortslänkar finns inte längre, grannrubriken finns på varje sida i serverns HTML", () => {
    for (const u of ortUrls) {
      const t = JSON.stringify(prerenderContent(u)!.paragraphs);
      expect(t, u).not.toContain(LOCATION_PAGE_TEXT.allLocationsHeading);
      expect(t, u).toContain(LOCATION_PAGE_TEXT.nearbyHeading);
    }
  });
  it("React-sidan har högst 60 ortslänkar och alltid regionlänken, och kommunens sida när orten har en", async () => {
    for (const u of ortUrls) {
      const html = await ritaServer(u);
      const antal = (html.match(/href="\/taklaggare-[a-z0-9-]+"/g) || []).length;
      expect(antal, `${u}: ${antal} ortslänkar`).toBeLessThanOrEqual(60);
      const l = locations.find((x) => "/taklaggare-" + x.slug === u)!;
      const regionHref = regionSlugs[l.region] ? `/omraden/${regionSlugs[l.region]}` : "/omraden";
      expect(html, u).toContain(`href="${regionHref}"`);
      expect(html, u).toContain(regionLinkLabel(l.region).replace(/&/g, "&amp;"));
      if (l.parentLocation) expect(html, u).toContain(`href="/taklaggare-${l.parentLocation.slug}"`);
    }
  }, 280000);
  it("varje indexerad ortssida får minst tre inlänkar från andra sidor i serverns HTML (som i dag: den statiska länklistan hade inte ortlänkblocket; mätt efter ändringen: median 6, 45 av 244 under fem)", () => {
    const inn = new Map<string, Set<string>>();
    for (const u of urls) {
      const p = prerenderContent(u);
      if (!p) continue;
      for (const l of p.links) {
        const h = l.href.split("#")[0].replace(/\/$/, "");
        if (h === u || !/^\/taklaggare-[a-z0-9-]+$/.test(h)) continue;
        (inn.get(h) ?? inn.set(h, new Set()).get(h)!).add(u);
      }
    }
    const fa = ortUrls.filter((u) => !ortAvindexerad(u.replace("/taklaggare-", "")) && (inn.get(u)?.size ?? 0) < 3).map((u) => `${u}: ${inn.get(u)?.size ?? 0}`);
    expect(fa.slice(0, 15)).toEqual([]);
  }, 250000);
});
