/**
 * Garantispärr för importskripten (grindsvar 431, Marknadschefen 2026-12-08).
 *
 * Vidar strök MATAKI-garantin 2026-12-04 (ledning/beslut.md). import-guide.ts, import-material.ts,
 * import-material-extra.ts och import-project.ts läser källtexter i ledning/marknad/innehall/ och skriver dem till sajtens
 * datafiler. En gammal mening i en källfil får aldrig komma tillbaka på sajten vid nästa import, så skripten stoppar här.
 *
 * Fälls:
 *  - mataki och garanti i samma mening (ett garantipåstående om MATAKI)
 *  - "produktgaranti" och "tätskiktsgaranti" i alla böjningar
 *  - AMA som eget ord
 *  - "utförandegaranti" i alla böjningar
 *  - ett antal år som inte är 20 framför "garanti" (garantin är 20 år)
 *
 * Tillåtet: MATAKI eller Haloten som material eller leverantör (beslut.md 2026-12-04), så länge meningen inte talar om garanti.
 */

export type GarantiTraff = { rad: number; regel: string; mening: string };

const REGLER: { regel: string; test: (mening: string) => boolean }[] = [
  { regel: "garantipåstående om MATAKI (mataki och garanti i samma mening)", test: (m) => /mataki/i.test(m) && /garanti/i.test(m) },
  { regel: '"produktgaranti"', test: (m) => /produktgaranti/i.test(m) },
  { regel: '"tätskiktsgaranti"', test: (m) => /t[äa]tskiktsgaranti/i.test(m) },
  { regel: "AMA som ord", test: (m) => /(?<![\p{L}\d])AMA(?![\p{L}\d])/u.test(m) },
  { regel: '"utförandegaranti"', test: (m) => /utf[öo]randegaranti/i.test(m) },
  {
    regel: "annat antal år än 20 framför garanti",
    /* "10 års garanti", "10-årig garanti", "5–10 års materialgaranti", "30 år lång garanti". Talet 20 ensamt är tillåtet. */
    test: (m) =>
      /(?<![\p{L}\d])(?!20(?![\p{L}\d]))(?:\d{1,3}(?:\s*[–-]\s*\d{1,3})?|tio|femton|trettio|fyrtio|femtio)\s*(?:[–-]\s*)?(?:års?|åriga?)\s+(?:[\p{L}-]+\s+){0,3}[\p{L}-]*garanti/iu.test(
        m,
      ),
  },
];

/** Delar en rad i meningar: efter punkt, utropstecken eller frågetecken följt av blanksteg. */
const meningar = (rad: string) => rad.split(/(?<=[.!?])\s+/).filter((s) => s.trim());

/** Alla garantiträffar i en källtext, med radnummer (1-baserat). Tom lista = ren text. */
export function garantiTraffar(text: string): GarantiTraff[] {
  const traffar: GarantiTraff[] = [];
  text
    .replace(/\r/g, "")
    .split("\n")
    .forEach((rad, i) => {
      for (const mening of meningar(rad)) {
        for (const r of REGLER) {
          if (r.test(mening)) traffar.push({ rad: i + 1, regel: r.regel, mening: mening.trim() });
        }
      }
    });
  return traffar;
}

const utanMarkdown = (s: string) =>
  s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\*+/g, "")
    .replace(/\s+/g, " ")
    .trim();

/**
 * Spärren som skripten anropar innan de skriver. Den kontrollerar texten som skriptet publicerar (titel, meta, brödtext,
 * avsnitt), inte källfilens redaktionella noteringar: en rättad källfil får skriva "Ingen MATAKI-garanti (G2 BORTTAGEN)"
 * i sina belägg utan att importen stoppas, eftersom de raderna aldrig når sajten.
 * Returnerar felmeddelandet (med radnummer i källfilen där meningen går att hitta) eller null när texten är ren.
 */
export function garantiSparr(fil: string, kalla: string, publicerat: (string | undefined)[]): string | null {
  const traffar = garantiTraffar(publicerat.filter((t): t is string => Boolean(t)).join("\n"));
  if (!traffar.length) return null;
  const kallrader = kalla.replace(/\r/g, "").split("\n").map(utanMarkdown);
  const radI = (mening: string) => {
    const nyckel = utanMarkdown(mening).slice(0, 40);
    const i = kallrader.findIndex((r) => r.includes(nyckel));
    return i > -1 ? String(i + 1) : "?";
  };
  return [
    `${fil}: texten som skulle publiceras innehåller ${traffar.length} garantipåstående(n) som är strukna (beslut.md 2026-12-04). Importen avbryts, ingenting är skrivet.`,
    ...traffar.map((t) => `  rad ${radI(t.mening)} – ${t.regel}: "${t.mening.length > 160 ? `${t.mening.slice(0, 157)}...` : t.mening}"`),
    "Rätta källfilen (Innehåll) och kör importen igen. MATAKI eller Haloten som material eller leverantör är tillåtet, men inte i en mening om garanti.",
  ].join("\n");
}
