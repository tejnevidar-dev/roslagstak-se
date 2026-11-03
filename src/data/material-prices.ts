/**
 * Prisavsnittet "Vad kostar <material>?" på materialsidorna (Marknadschefens ändrade beslut 2026-10-04,
 * sokordsagare-2026-10-04.md avsnitt 4: materialets egen sida äger "<material> pris"). P2-2 (grindsvar 383, Juristens svar 2026-10-25): avsnittet har nu
 * materialets beskrivning, riktpriset med R2 och ställningsmeningen i samma stycke, vad som påverkar priset, ROT, nästa steg och länkar, byggt i
 * riktpris.ts ur prices.ts (aldrig belopp för hand). Inga räkneexempel, inga totalsummor, inga normalspann. Delas av MaterialPage.tsx och scripts/prerender-content.ts.
 */
import { ROT_FORBEHALL, beloppLopande } from "./prices";
import { PRISAVSNITT_NASTA_STEG, PRISAVSNITT_ROT, RIKTPRIS_LANKTEXT, RIKTPRIS_SIDA, prisavsnittFor } from "./riktpris";

export interface PrisAvsnitt {
  rubrik: string;
  /** Styckena i visningsordning (markdown: [text](/länk)). */
  stycken: string[];
}

/** Styckena i prisavsnittet för ett material (slug i riktpris.ts). Används även för lertegel och dubbelfalsat plåt på tjänstesidorna. */
export const prisavsnittStycken = (slug: string): PrisAvsnitt => {
  const a = prisavsnittFor(slug);
  return {
    rubrik: a.rubrik,
    stycken: [
      a.beskrivning,
      a.riktpris,
      a.paverkar,
      `${PRISAVSNITT_ROT} [ROT-avdrag på tak](/rot-avdrag).`,
      PRISAVSNITT_NASTA_STEG,
      `[Alla riktpriser](/priser) · [${RIKTPRIS_LANKTEXT}](${RIKTPRIS_SIDA}) · [Boka kostnadsfri takkontroll](/takkontroll)`,
    ],
  };
};

/**
 * Intromeningen på /material/tp20-plattak säger att riktpriserna för pannplåt och dubbelfalsad plåt också står på sidan (paket 83, P1). Prisavsnittet har bara TP20-priset,
 * så en rad före länkraden visar var de andra två står. Inga belopp i raden: de hämtas där de visas.
 */
const medSystermaterial = (a: PrisAvsnitt): PrisAvsnitt => {
  const stycken = [...a.stycken];
  stycken.splice(stycken.length - 1, 0, "Riktpriserna för [pannplåt](/material/pannplat#pris) och [dubbelfalsad plåt](/tjanster/platarbeten#pris) står på deras egna sidor.");
  return { ...a, stycken };
};

/** Materialsidorna (slug i materials.ts) → material i riktpris.ts. Lertegel och dubbelfalsat har inga egna materialsidor (grindsvar 383). */
export const MATERIAL_PRISAVSNITT: Record<string, PrisAvsnitt> = {
  betongpannor: prisavsnittStycken("betongpannor"),
  "tp20-plattak": medSystermaterial(prisavsnittStycken("tp20")),
  pannplat: prisavsnittStycken("pannplat"),
  papptak: prisavsnittStycken("papptak"),
};

/** Ankaret på prisavsnittet (och på prisrutan på tjänstesidorna): /material/<slug>#pris. */
export const PRIS_ANKARE = "pris";

/**
 * Kort svar först i introt (Innehåll 2026-11-03, innehall/kortsvar-tjanstesidor-2026-11-03.md, grind 420): priset ur prices.ts och R2 ordagrant i samma stycke.
 * Prisavsnittet längre ned har sin egen R2 (Marknadschefen: R2 ska stå i samma stycke som varje pris), så R2 står två gånger på sidan.
 */
export const MATERIAL_KORT_SVAR: Record<string, string> = {
  betongpannor: `**Kort svar.** Som riktpris, efter ROT-avdrag och inkl. moms: betongpannor ${beloppLopande("Betongpannetak")}. ${ROT_FORBEHALL} Exakt pris beror på takets storlek, lutning, material och skick.`,
};

/** Prisavsnittet som stycken för den statiska HTML:en (länkar borttagna ur texten; länkarna läggs som inlineLinks). */
export const prisAvsnittForSpegel = (a: PrisAvsnitt, strip: (s: string) => string): string[] => a.stycken.map(strip);
