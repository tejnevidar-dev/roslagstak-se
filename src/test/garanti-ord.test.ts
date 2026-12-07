// Vidar 2026-12-07: "nej du ska inte skriva utförande garanti du ska bara skriva garanti" – överallt på sajten.
// Skyddet: ingen kundsynlig text i sajtkoden får säga "utförandegaranti", "garanti på utförandet" eller "år på utförandet".
// Kommentarer, regelfilernas orsak/villkor/källa och ändringsloggen räknas inte. Hur garantin är uppbyggd ska stå i garantibladet.
import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";

const ROT = join(__dirname, "..", "..");
const FEL = /utförandegarant|garanti på utförandet|år på utförandet/i;
// Bloggens förklaring av skillnaden mellan garantityper (blog-posts.ts) är en upplysning, inte ett löfte.
const TILLATET = ["En garanti på utförandet och en garanti på materialet är olika saker"];
// Regelfilerna beskriver förbjudna mönster och negativa fixturer; ändringsloggen är historik.
const HOPPA = [/[\\/]test[\\/]/, /[\\/]seo-regler[\\/]/, /overrides[\\/]_logg\.json$/];
const METAFALT = new Set(["orsak", "villkor", "kalla", "kommentar"]);

const utanKommentarer = (kod: string) =>
  kod
    .replace(/\/\*[\s\S]*?\*\//g, "")
    .split("\n")
    .map((r) => r.replace(/(^|[^:"'`\\])\/\/.*$/, "$1"))
    .join("\n");

const strangar = (v: unknown, nyckel = ""): string[] => {
  if (typeof v === "string") return METAFALT.has(nyckel) ? [] : [v];
  if (Array.isArray(v)) return v.flatMap((x) => strangar(x));
  if (v && typeof v === "object") return Object.entries(v).flatMap(([k, x]) => strangar(x, k));
  return [];
};

const filer: string[] = [];
(function samla(d: string) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) samla(p);
    else if (/\.(ts|tsx|json)$/.test(n) && !HOPPA.some((re) => re.test(p))) filer.push(p);
  }
})(join(ROT, "src"));
for (const f of [["scripts", "prerender-content.ts"], ["scripts", "kontroll-efter-slapp.mjs"], ["index.html"], ["public", "llms.txt"]]) filer.push(join(ROT, ...f));

const traffar = (text: string) => {
  let t = text;
  for (const ok of TILLATET) t = t.split(ok).join("");
  return t.split("\n").filter((r) => FEL.test(r));
};

describe("bara \"20 års garanti\" (Vidar 2026-12-07)", () => {
  it("sajtkoden säger aldrig utförandegaranti eller garanti på utförandet", () => {
    const fel: string[] = [];
    for (const p of filer) {
      const raw = readFileSync(p, "utf8");
      const text = p.endsWith(".json") ? strangar(JSON.parse(raw)).join("\n") : utanKommentarer(raw);
      for (const r of traffar(text)) fel.push(`${relative(ROT, p)}: ${r.trim().slice(0, 160)}`);
    }
    expect(fel).toEqual([]);
  });

  it("skyddet fångar de gamla formuleringarna", () => {
    expect(traffar("Vi lämnar 20 års utförandegaranti.")).toHaveLength(1);
    expect(traffar("20 års garanti på utförandet")).toHaveLength(1);
    expect(traffar('v: "20 år på utförandet"')).toHaveLength(1);
    expect(traffar("Vi lämnar 20 års garanti på det arbete vi utför.")).toHaveLength(0);
    expect(traffar(TILLATET[0])).toHaveLength(0);
  });

  it("kommentarer räknas inte, strängar gör det", () => {
    expect(traffar(utanKommentarer("// vår utförandegaranti\nconst a = 1;"))).toHaveLength(0);
    expect(traffar(utanKommentarer('const a = "20 års utförandegaranti";'))).toHaveLength(1);
  });
});
