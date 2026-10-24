/**
 * Paket 83 (Marknadschefens tillägg 2026-10-13 16:55, innehall/leverans-2026-10-13.md Del 6 punkt 3, P1 och P2): /material/tp20-plattak (dit /platttak-yxlan pekas om)
 * säger var priserna står och har en nästa-steg-rad sist i prisavsnittet. P1 bara på materialsidan, inte i taktyper-text.ts. Inget nytt påstående.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { materials } from "@/data/materials";
import { MATERIAL_PRISAVSNITT } from "@/data/material-prices";
import { PRISAVSNITT_NASTA_STEG } from "@/data/riktpris";
import { prerenderContent, styckenMedLankar } from "../../scripts/prerender-content";

const P1 = "TP20 är en trapetsprofilerad takplåt. Den är lätt och läggs i långa längder. Riktpriser för TP20, pannplåt och dubbelfalsad plåt står längre ned på sidan.";
const P2 = "Gäller det ditt eget tak? Boka en kostnadsfri takkontroll utan förpliktelser."; // paket 83:s rad, ersatt av nästa-steg-stycket i P2-2
const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

describe("paket 83: /material/tp20-plattak", () => {
  it("P1: raden under rubriken säger var priserna står, i React-datan och i serverns HTML", () => {
    expect(materials.find((m) => m.slug === "tp20-plattak")!.detail!.intro).toBe(P1);
    expect(prerenderContent("/material/tp20-plattak")!.intro).toBe(P1);
  });
  it("P1 står inte i översikten över taktyper (samma mening utan tillägget)", () => {
    const rad = readFileSync("src/data/taktyper-text.ts", "utf8");
    expect(rad).toContain("TP20 är en trapetsprofilerad takplåt. Den är lätt och läggs i långa längder.");
    expect(rad).not.toContain("står längre ned på sidan");
  });
  it("P2 (ersatt av P2-2, grindsvar 383): nästa-steg-stycket i prisavsnittet, med länk till /takkontroll, står på varje materialsida som har ett prisavsnitt", () => {
    for (const slug of ["betongpannor", "tp20-plattak", "pannplat", "papptak"]) {
      const a = MATERIAL_PRISAVSNITT[slug];
      expect(a.stycken, slug).toContain(PRISAVSNITT_NASTA_STEG);
      expect(a.stycken[a.stycken.length - 1], slug).toContain("[Boka kostnadsfri takkontroll](/takkontroll)");
    }
    const sida = prerenderContent("/material/tp20-plattak")!;
    const p = sida.paragraphs.map((x) => (typeof x === "string" ? x : ""));
    expect(p.filter((x) => x === PRISAVSNITT_NASTA_STEG).length).toBe(1);
    expect(p).not.toContain(P2);
    const html = styckenMedLankar(p, sida.inlineLinks, esc);
    expect(html.some((h) => h.includes('<a href="/takkontroll">Boka kostnadsfri takkontroll</a>'))).toBe(true);
    expect(sida.links.some((l) => l.href === "/takkontroll")).toBe(true);
  });
  it("React: MaterialPage ritar prisavsnittets stycken med renderInline", () => {
    const k = readFileSync("src/pages/MaterialPage.tsx", "utf8");
    expect(k).toContain("MATERIAL_PRISAVSNITT[material.slug].stycken.map");
    expect(k).toContain("renderInline(t)");
  });
});
