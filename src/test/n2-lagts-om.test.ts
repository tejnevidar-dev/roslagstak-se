/**
 * N2 (grind 412, Marknadschefens val B): meningarna om att taken "kan redan ha lagts om" får inte sluta utan slutsats, eftersom de då läses som en gissning om taket utifrån husets ålder.
 * De sex meningarna (Rådmansö i locations.ts och orter/radmanso.ts, fyra villaområden i villa-areas.ts) har den grindade standardändelsen ", så skicket bedöms vid en kostnadsfri takkontroll".
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

const SLUT = ", så skicket bedöms vid en kostnadsfri takkontroll.";
const MENINGAR: [string, string][] = [
  ["src/data/locations.ts", "De flesta husen är i dag runt 45–75 år gamla, och taken kan redan ha lagts om en eller flera gånger"],
  ["src/data/orter/radmanso.ts", "De flesta husen är i dag runt 45–75 år gamla, och taken kan redan ha lagts om en eller flera gånger"],
  ["src/data/villa-areas.ts", "De första husen här är i dag över hundra år gamla, och taken kan redan ha lagts om"],
  ["src/data/villa-areas.ts", "De första husen i Gransäter är i dag över hundra år gamla, och taken kan redan ha lagts om"],
  ["src/data/villa-areas.ts", "De tidigaste villorna är i dag runt 120 år gamla, och taken kan redan ha lagts om"],
  ["src/data/villa-areas.ts", "Husen är alltså i dag omkring 55–75 år gamla, och taken kan redan ha lagts om"],
];

describe("N2: 'taken kan redan ha lagts om' har alltid en slutsats", () => {
  it.each(MENINGAR)("%s: %s", (fil, mening) => {
    const t = readFileSync(fil, "utf8");
    expect(t).toContain(mening + SLUT);
    expect(t.includes(mening + ".")).toBe(false);
  });
});
