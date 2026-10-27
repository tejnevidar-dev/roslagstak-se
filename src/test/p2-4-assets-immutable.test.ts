/**
 * P2-4 (SEO-revisionen 2026-10-24): hashade filer under /assets/ cachas ett år som immutable. Provet läser public/_headers som den står.
 * HSTS finns avsiktligt inte här: det är en Cloudflare-inställning på zonen och sätts av Vidar.
 */
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { resolve } from "node:path";

const headers = readFileSync(resolve(__dirname, "../../public/_headers"), "utf8").replace(/\r\n/g, "\n");
const block = (rubrik: string) => headers.split("\n\n").find((b) => b.split("\n").some((l) => l.trim() === rubrik)) ?? "";

describe("P2-4: Cache-Control immutable för /assets/*", () => {
  it("/assets/* cachas ett år som immutable", () => {
    expect(block("/assets/*")).toContain("Cache-Control: public, max-age=31536000, immutable");
  });
  it("regeln står bara en gång, och typsnittsregeln och loggregeln är kvar", () => {
    expect(headers.split("\n").filter((l) => l.trim() === "/assets/*")).toHaveLength(1);
    expect(block("/fonts/*")).toContain("max-age=31536000, immutable");
    expect(block("/seo-overrides-logg.json")).toContain("noindex");
  });
  it("ingen annan regel sätter en cache som kan skriva över HTML-sidorna (inget /* med Cache-Control)", () => {
    expect(block("/*")).not.toContain("Cache-Control");
    expect(headers).not.toMatch(/Strict-Transport-Security/i);
  });
  it("filnamnen under /assets/ bär en innehållshash, annars vore immutable fel: Vites namnmönster är orört, och finns ett bygge är varje fil namn-hash.ändelse", () => {
    const cfg = readFileSync(resolve(__dirname, "../../vite.config.ts"), "utf8");
    expect(cfg).not.toMatch(/assetFileNames|chunkFileNames|entryFileNames/);
    const dist = resolve(__dirname, "../../dist/assets");
    if (!existsSync(dist)) return;
    for (const f of readdirSync(dist)) expect(f, f).toMatch(/-[A-Za-z0-9_-]{6,}\.[a-z0-9]+$/);
  });
});
