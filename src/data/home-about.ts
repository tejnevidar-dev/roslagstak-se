/**
 * Startsidans avsnitt "Om RoslagsTak" och "Så jobbar vi" (About.tsx): texterna delas av komponenten (React) och av
 * scripts/prerender-content.ts (statisk HTML), så att besökaren och sökmotorn får samma ord (AC4). Ändra texten här, inte i komponenten.
 */

/* Förädling 2026-12-03: rubriken säger vad avsnittet är, bildtexten säger var och när bilden är tagen. */
export const HOME_ABOUT_CAPTION = { text: "Grisslehamn, september 2026. Svarta betongpannor från Benders." };

export const HOME_ABOUT_INTRO = { heading: "Om RoslagsTak" };

export const HOME_ABOUT_P1 =
  "RoslagsTak har sin bas i Norrtälje och byter och lägger om tak på villor och fritidshus i Roslagen, Storstockholm och Mälardalen. Vi lägger betongpannor, lertegel, TP20-plåt, dubbelfalsat plåttak och papptak, och gör takomläggningar och takreparationer. Vi lägger taken fackmässigt enligt tillverkarnas monteringsanvisningar, och du får ett fast pris i offerten.";
export const HOME_ABOUT_P2 =
  "Du har samma kontaktperson från takkontrollen till färdigt tak. Takkontrollen är kostnadsfri. En av våra säljare tittar på taket på plats, ungefär 1–2 timmar. Sedan får du en rapport om takets skick och, om taket behöver åtgärdas, en offert med fast pris. Du bestämmer själv om och när.";
/** Tredje stycket har två länkar i React ("Projekt" och "Recensioner"); delarna ligger var för sig så att länkarna kan ritas. */
export const HOME_ABOUT_P3 = {
  before:
    "På Blidö i Norrtälje fick ett hus sommaren 2026 ett komplett takbyte med nytt underlag, ny läkt, svarta betongpannor från Benders, nya plåtdetaljer, skorstensbeslag och hängrännor. På Singö i Norrtälje kommun blev ett takbyte klart i september 2026, med röda betongpannor på huvudtaket, röd TP20-plåt på de lägre delarna och delvis ny råspont. I Grisslehamn fick ett hus i september 2026 ett komplett takbyte med svarta betongpannor från Benders. Alla tre jobben finns med bilder under ",
  linkProjects: "Projekt",
  middle: ", och våra omdömen från Google finns under ",
  linkReviews: "Recensioner",
  after: ".",
};
export const homeAboutP3Text = () =>
  `${HOME_ABOUT_P3.before}${HOME_ABOUT_P3.linkProjects}${HOME_ABOUT_P3.middle}${HOME_ABOUT_P3.linkReviews}${HOME_ABOUT_P3.after}`;

/* HOME_WORKFLOW och HOME_CORE_VALUES ("Så jobbar vi", tre kärnvärden) är borttagna 2026-12-03: innehållet står konkret i
   src/data/home-erbjudande.ts (vad ingår, arbetsgången, garantierna). */
