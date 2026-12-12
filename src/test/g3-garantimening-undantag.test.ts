/**
 * Grindsvar 525 (ruta 23:1x): regeln garanti-ord-utanfor-g1-g3 har ett smalt undantag för exakt G3-meningen med
 * slutgenomgången (Juristen 2026-12-09, mening 3). Inget mönster: varje avvikelse ska stoppas. CRM:et läser samma
 * mönster ordagrant ur forbjudna-monster.json (repo-rules.ts, flaggor ?? "i"), så testet körs med både "i" och "iu".
 */
import { describe, expect, it } from "vitest";
import monster from "@/data/seo-regler/forbjudna-monster.json";
import pastaenden from "@/data/seo-regler/tillatna-pastaenden.json";
import { checkText, type Regel } from "@/lib/overrides-validate";

const regel = (monster.monster as Regel[]).find((r) => r.id === "garanti-ord-utanfor-g1-g3")!;
const MENING = "Vår garanti: vi lämnar 20 års garanti på det arbete vi utför, räknat från slutgenomgången.";
const stoppar = (text: string, flaggor = regel.flaggor ?? "i") => new RegExp(regel.monster, flaggor).test(text);

describe("G3-meningen med slutgenomgången (grindsvar 525)", () => {
  it("meningen står ordagrant i G3 i tillatna-pastaenden.json", () => {
    const g3 = pastaenden.pastaenden.find((p) => p.id === "G3")!;
    expect(g3.formuleringar).toContain(MENING);
  });

  for (const flaggor of ["i", "iu"]) {
    it(`passerar exakt, ensam och i en längre text (flaggor ${flaggor})`, () => {
      expect(stoppar(MENING, flaggor)).toBe(false);
      expect(stoppar(`Takbyte i Täby med fast pris. ${MENING}`, flaggor)).toBe(false);
    });

    it.each([
      ["en ändrad bokstav i slutet", MENING.replace("slutgenomgången", "slutgenomgångem")],
      ["en ändrad bokstav i mitten", MENING.replace("arbete", "arbate")],
      ["en ändrad bokstav i början", MENING.replace("Vår garanti", "Var garanti")],
      ["utan \"20 års\"", MENING.replace("20 års garanti", "garanti")],
      ["annat antal år", MENING.replace("20 års", "25 års")],
      ["utan avslutande punkt", MENING.slice(0, -1)],
      ["med dubbelt blanksteg", MENING.replace("vi lämnar", "vi  lämnar")],
      ["utan \"Vår garanti:\"", MENING.replace("Vår garanti: vi", "Garanti: vi")],
    ])(`STOPP: %s (flaggor ${flaggor})`, (_namn, text) => {
      expect(stoppar(text, flaggor)).toBe(true);
    });

    it(`ett annat garantiord i samma text stoppas fortfarande (flaggor ${flaggor})`, () => {
      expect(stoppar(`${MENING} Full garanti på allt.`, flaggor)).toBe(true);
      expect(stoppar(`Vår garanti gäller. ${MENING}`, flaggor)).toBe(true);
    });
  }

  it("checkText ger samma utfall i title och description", () => {
    for (const falt of ["title", "description"] as const) {
      expect(checkText(falt, MENING, [regel])).toEqual([]);
      expect(checkText(falt, MENING.replace("20 års garanti", "garanti"), [regel]).map((t) => t.regel)).toEqual([regel.id]);
    }
  });
});
