/**
 * F13 etapp 1 (prototyp, ingen push): riktig förrendering av ortssidorna. Efter `vite build` och generate-static-heads ritar det här skriptet varje /taklaggare-<ort> med Reacts server-API
 * (renderToPipeableStream av AppRoutes i en StaticRouter, väntar på allReady så att lazy() och Suspense-laddarna från gren 192 hinner klart) och byter innehållet i <div id="root"> i dist/taklaggare-<ort>.html
 * mot det React ritar, med data-ssr="1". main.tsx hydrerar då (hydrateRoot) i stället för att rita om. Head, JSON-LD och allt utanför #root står kvar som förut.
 * Körs med vite-node (aliasen @/ och Vites filhantering): bunx vite-node scripts/ssr-ortssidor.ts -- --dist=dist [--bara=taby,norrtalje] [--ut=<json>]
 */
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";
import { createElement } from "react";
import { PassThrough } from "node:stream";
import { renderToPipeableStream } from "react-dom/server";
import { StaticRouter } from "react-router-dom/server";
import { HelmetProvider } from "react-helmet-async";
import { LazyMotion, domAnimation } from "framer-motion";
import AppRoutes from "../src/AppRoutes";
import DeferMount from "../src/components/DeferMount";

const args = process.argv.slice(2);
const arg = (n: string, d: string) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const dist = resolve(arg("dist", "dist"));
const bara = arg("bara", "").split(",").filter(Boolean);
const utJson = arg("ut", "");

const sitemap = readFileSync(resolve(dist, "sitemap.xml"), "utf8");
let slugs = [...sitemap.matchAll(/<loc>https:\/\/roslagstak\.se\/taklaggare-([a-z0-9-]+)<\/loc>/g)].map((m) => m[1]);
if (bara.length) slugs = slugs.filter((s) => bara.includes(s));

const rita = (url: string): Promise<string> =>
  new Promise((res, rej) => {
    const tree = createElement(HelmetProvider, null, createElement(LazyMotion, { features: domAnimation, strict: true }, createElement(DeferMount, { minHeight: 0 }, null), createElement(StaticRouter, { location: url }, createElement(AppRoutes))));
    // samma träd som App.tsx: DeferMount (toasts) ritar en tom platshållare före routern, och den måste finnas i serverns HTML för att hydreringen ska stämma
    let html = "";
    const ut = new PassThrough();
    ut.on("data", (d) => (html += d.toString()));
    ut.on("end", () => res(html));
    const s = renderToPipeableStream(tree, { onAllReady: () => s.pipe(ut), onError: rej });
    setTimeout(() => rej(new Error("tidsgräns " + url)), 30000);
  });

let klara = 0;
const mat: Record<string, { ssrBytes: number; fore: number }> = {};
const t0 = Date.now();
for (const slug of slugs) {
  const fil = [resolve(dist, `taklaggare-${slug}.html`), resolve(dist, `taklaggare-${slug}`, "index.html")].find(existsSync);
  if (!fil) continue;
  const html = readFileSync(fil, "utf8");
  const start = html.indexOf('<div id="root">');
  const slut = html.lastIndexOf("</div>", html.indexOf("</body>"));
  if (start < 0 || slut < start) throw new Error(`${slug}: #root hittades inte`);
  const inre = await rita(`/taklaggare-${slug}`);
  const ny = html.slice(0, start) + `<div id="root" data-ssr="1">${inre}` + html.slice(slut);
  writeFileSync(fil, ny);
  mat[slug] = { ssrBytes: inre.length, fore: slut - start };
  klara++;
}
console.log(`[ssr-ortssidor] ${klara} sidor skrivna på ${((Date.now() - t0) / 1000).toFixed(1)} s`);
if (utJson) writeFileSync(utJson, JSON.stringify(mat, null, 1));
process.exit(0);
