/**
 * Snabbkontroll på startsidan (Vidar 2026-12-04: "Delen 'snabbkontroll' på db taks hemsida var också smart").
 * Egen form och egna ord: besökaren väljer det hen ser och får typiska tecken, när det är akut och vanliga åtgärder.
 * All text hämtas ordagrant ur problembiblioteket (src/data/problems.ts, granskat och godkänt av Marknadschefen):
 * de första meningarna ur symptom, akut och åtgärder. Inget nytt påstående, ingen livslängd, inget pris.
 * Delas av HomeSnabbkontroll.tsx (React) och scripts/prerender-content.ts (statisk HTML).
 */
import { ATGARDER_RAD, problems, SAKERHETSRUTA } from "./problems";

/** De första n meningarna. Delar bara där en ny mening börjar med versal, så "t.ex." och liknande inte klyvs. */
const meningar = (text: string, n: number): string => text.split(/(?<=[.!?])\s+(?=[A-ZÅÄÖ])/).slice(0, n).join(" ");

/** slug i problembiblioteket och antal meningar ur [symptom, akut, åtgärder]. Ordningen är visningsordningen. */
const VAL: [slug: string, s: number, a: number, å: number][] = [
  ["fuktflack-i-innertaket", 1, 1, 3],
  ["trasiga-takpannor", 1, 1, 2],
  ["lackage-vid-skorsten", 1, 2, 2],
  ["fukt-pa-vinden", 1, 2, 1],
  ["mossa-pa-taket", 1, 1, 2],
  ["rostig-plat", 1, 1, 1],
  ["igensatta-hangrannor", 1, 1, 1],
  ["stormskador-pa-taket", 1, 2, 1],
];

export interface SnabbkontrollRad {
  slug: string;
  situation: string;
  tecken: string;
  akut: string;
  atgarder: string;
  lank: string;
}

export const HOME_SNABBKONTROLL = {
  heading: "Vad ser du på ditt tak?", // Vidar 2026-12-04: "Snabbkontroll" bort ur rubriken
  intro: "Välj det som stämmer bäst. Du får typiska tecken, när det är akut och vad som brukar göras.",
  valLabel: "Välj vad du ser",
  rubriker: { tecken: "Typiska tecken", akut: "När är det akut?", atgarder: "Vanliga åtgärder" },
  atgarderRad: ATGARDER_RAD,
  sakerhet: SAKERHETSRUTA,
  cta: "Boka kostnadsfri takkontroll",
  lasMer: "Läs mer om",
  allaLank: "Alla takproblem",
  rader: VAL.map(([slug, s, a, å]): SnabbkontrollRad => {
    const p = problems.find((x) => x.slug === slug);
    if (!p) throw new Error(`snabbkontrollen: problemet ${slug} saknas i problems.ts`);
    return {
      slug,
      situation: p.title,
      tecken: meningar(p.symptom, s),
      akut: meningar(p.akut, a),
      atgarder: meningar(p.atgarder, å),
      lank: `/takproblem/${slug}`,
    };
  }),
} as const;
