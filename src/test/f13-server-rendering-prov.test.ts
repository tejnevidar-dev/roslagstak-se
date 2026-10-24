// @vitest-environment node
/**
 * Gren 199, F13 etapp 0 (förprov inför etapp 1): ritar appens ruttträd (AppRoutes) med Reacts server-API (renderToPipeableStream, väntar på allReady så att lazy() och Suspense-laddarna från gren 192 hinner klart)
 * i en StaticRouter utan webbläsare, och jämför mot den förrenderade texten (scripts/prerender-content.ts). Mäter likheten; kräver bara att ritningen lyckas och att sidans H1 står i resultatet.
 * Inget i sajten ändras. Sätt UT_F13=<fil> för att skriva mätningen som JSON.
 */
import { beforeAll, describe, expect, it, vi } from "vitest";
import { createElement } from "react";
import { PassThrough } from "node:stream";
import { writeFileSync } from "node:fs";
import { prerenderContent } from "../../scripts/prerender-content";

const SIDOR = ["/taklaggare-taby", "/takbyte-taby", "/omraden/norra-stockholm", "/tjanster/tegeltak", "/blogg/byta-tak-brf-guide-styrelse"];
const ord = (s: string) => s.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
const resultat: Record<string, unknown> = {};

const ritaServer = async (url: string): Promise<string> => {
  const { renderToPipeableStream } = await import("react-dom/server");
  const { StaticRouter } = await import("react-router-dom/server");
  const { HelmetProvider } = await import("react-helmet-async");
  const { LazyMotion, domAnimation } = await import("framer-motion");
  const AppRoutes = (await import("../AppRoutes")).default;
  const tree = createElement(HelmetProvider, null, createElement(LazyMotion, { features: domAnimation, strict: true }, createElement(StaticRouter, { location: url }, createElement(AppRoutes))));
  return new Promise((resolve, reject) => {
    let html = "";
    const ut = new PassThrough();
    ut.on("data", (d) => (html += d.toString()));
    ut.on("end", () => resolve(html));
    const s = renderToPipeableStream(tree, {
      onAllReady() {
        s.pipe(ut);
      },
      onError(e) {
        reject(e);
      },
    });
    setTimeout(() => reject(new Error("tidsgräns " + url)), 25000);
  });
};

describe("F13 etapp 0: server-ritning av ruttträdet", () => {
  beforeAll(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://prov.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "prov-nyckel");
  });
  for (const url of SIDOR)
    it(`${url} ritas på servern och har sin H1`, async () => {
      const html = await ritaServer(url);
      const text = html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#x27;|&#39;/g, "'");
      const forre = prerenderContent(url);
      expect(forre, url).toBeTruthy();
      const h1 = forre!.h1;
      expect(text.replace(/\s+/g, " "), `${url}: H1 "${h1}"`).toContain(h1);
      // likhet: andel av förrenderingens ord (som femordsfraser) som också står i serverns ritning
      const sv = new Set<string>();
      const so = ord(text);
      for (let i = 0; i + 5 <= so.length; i++) sv.add(so.slice(i, i + 5).join(" "));
      const fo = ord([forre!.h1, forre!.intro, ...forre!.paragraphs.map((p) => (typeof p === "string" ? p : ""))].join(" "));
      let tr = 0, tot = 0;
      for (let i = 0; i + 5 <= fo.length; i++) { tot++; if (sv.has(fo.slice(i, i + 5).join(" "))) tr++; }
      resultat[url] = { serverOrd: so.length, forrenderingOrd: fo.length, forrenderingsfraserIServer: tot ? Math.round((1000 * tr) / tot) / 10 : null };
      if (process.env.UT_F13) writeFileSync(process.env.UT_F13, JSON.stringify(resultat, null, 1));
    }, 40000);
});
