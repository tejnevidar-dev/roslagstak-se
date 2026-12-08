/**
 * Garantispärren i importskripten (grindsvar 431, 2026-12-08). De gamla meningarna är ordagranna ur källfilerna före
 * rättelsen (ledning/marknad/innehall/importkallor-rattelse-2026-12-08.md). De rena är de rättade meningarna, som också
 * står ordagrant i live project-texts.ts.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { garantiSparr, garantiTraffar } from "../../scripts/garanti-sparr";

const GAMLA: [string, string][] = [
  [
    "Vi lämnar 10 års garanti på utförandet. Tätskiktet har 30 års garanti via tillverkaren MATAKI, på tillverkarens villkor.",
    "annat antal år än 20 framför garanti",
  ],
  ["Tätskiktet har 30 års garanti via tillverkaren MATAKI, på tillverkarens villkor.", "garantipåstående om MATAKI"],
  ["Därefter får kunden en offert med fast pris, arbetet utförs enligt AMA och kunden har en kontaktperson.", "AMA som ord"],
  ["Underlagstaket har 30 års produktgaranti från MATAKI.", '"produktgaranti"'],
  ["Du får en tätskiktsgaranti på taket.", '"tätskiktsgaranti"'],
  ["Utförandegarantin gäller i tio år.", '"utförandegaranti"'],
  ["Vi lämnar en 10-årig garanti på arbetet.", "annat antal år än 20 framför garanti"],
  ["Arbetet utförs enligt AMA Hus.", "AMA som ord"],
];

const RENA = [
  "Vi lämnar 20 års garanti på det arbete vi utför.",
  "Vi lämnar 20-årig garanti på det arbete vi utför.",
  "Vi monterade ny papp (Mataki Haloten Pro) på hela taket.",
  "Här lades Mataki Haloten Pro.",
  "Underlagstaket är Haloten PRO från MATAKI, en svensk tillverkare av takpapp.",
  "Det synliga tätskiktet är papp som ligger i våder.",
  "Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden.",
  "Taket håller i 30 år med rätt underhåll.",
  "Vi har ett ramavtal med leverantören av panama-plåt.",
];

describe("garantispärren i importskripten", () => {
  it.each(GAMLA)("fäller den gamla meningen: %s", (mening, regel) => {
    const traffar = garantiTraffar(mening);
    expect(traffar.map((t) => t.regel).some((r) => r.startsWith(regel))).toBe(true);
  });

  it.each(RENA)("släpper igenom den rena meningen: %s", (mening) => {
    expect(garantiTraffar(mening)).toEqual([]);
  });

  it("MATAKI och garanti i olika meningar fälls inte", () => {
    expect(garantiTraffar("Vi lade Mataki Haloten Pro. Vi lämnar 20 års garanti på det arbete vi utför.")).toEqual([]);
  });

  it("stoppar på den publicerade texten och pekar ut raden i källfilen", () => {
    const kalla = [
      "# Projekttext",
      "**Grind:** GODKÄND",
      "- **Belägg:** Ingen MATAKI-garanti (G2 BORTTAGEN).",
      "## Beskrivning",
      "Vi lade ny papp (Mataki Haloten Pro).",
      "Vi lämnar 10 års garanti på utförandet.",
    ].join("\n");
    const fel = garantiSparr("prov.md", kalla, ["Vi lade ny papp (Mataki Haloten Pro).", "Vi lämnar 10 års garanti på utförandet."]);
    expect(fel).toContain("Importen avbryts");
    expect(fel).toContain("rad 6");
    expect(fel).not.toContain("rad 3");
  });

  it("en rättad källfil går igenom även när dess belägg nämner den strukna garantin", () => {
    const kalla = "- **Belägg:** Ingen MATAKI-garanti (G2 BORTTAGEN).\nVi lämnar 20 års garanti på det arbete vi utför.";
    expect(garantiSparr("prov.md", kalla, ["Vi lämnar 20 års garanti på det arbete vi utför."])).toBeNull();
  });

  it("alla fyra importskripten anropar spärren innan de skriver", () => {
    for (const skript of ["import-guide.ts", "import-material.ts", "import-material-extra.ts", "import-project.ts"]) {
      const kod = readFileSync(resolve(__dirname, "../../scripts", skript), "utf8");
      const sparr = kod.indexOf("garantiSparr(");
      expect(sparr, skript).toBeGreaterThan(-1);
      expect(kod.indexOf("writeFileSync(", sparr), skript).toBeGreaterThan(sparr);
      expect(kod.slice(0, sparr).includes("writeFileSync(f"), skript).toBe(false);
    }
  });
});
