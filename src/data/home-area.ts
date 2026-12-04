/**
 * Startsidans områdesavsnitt (ServiceArea.tsx): texterna delas av komponenten (React) och av
 * scripts/prerender-content.ts (statisk HTML), så att besökaren och sökmotorn får samma ord (AC4). Ändra texten här, inte i komponenten.
 * Fetstil i SEO-texten är markerad med ** (renderas som <strong className="font-semibold"> i komponenten, tas bort i den statiska texten).
 *
 * Förädling 2026-12-03: etiketten, tvåfärgsrubriken, den stora siffran och löftesmeningarna är borttagna. Regionerna visas
 * med namn och ortslänkar (alla länkar finns kvar); regionbeskrivningarna står på /omraden. SEO-texten är omskriven med
 * samma orter, samma länkar och samma fetstilta sökord, men utan att "tar vi uppdrag" upprepas i varje mening.
 */
export const HOME_AREA_INTRO = {
  heading: "Områden vi arbetar i",
};

/** Antalet områden sätts av komponenten (regionerna med orter). */
export const homeAreaIntroText = (antal: number) =>
  `Vi utför takbyte, takomläggning och takrenovering och tar uppdrag i ${antal} områden i Storstockholm och Roslagen.`;

export const HOME_AREA_PANEL = {
  islandText: "Vi tar också uppdrag på öarna i skärgården. Förutsättningarna där går vi igenom vid takkontrollen.",
  allLink: "Se alla orter vi arbetar i",
};

export const HOME_AREA_SEO_HEADING = "Takläggare i Storstockholm och Roslagen";

export const HOME_AREA_SEO_PARAGRAPHS: string[] = [
  "Vi är **takläggare i Storstockholm och Roslagen**: [takläggare i Stockholm](/taklaggare-stockholm), i Täby och på Lidingö, och i Roslagen från Vaxholm till Norrtälje. Vi har gjort kompletta takbyten på Blidö, på Singö och i Grisslehamn.",
  "Vi tar uppdrag för **takbyte på öar i skärgården**, till exempel på Husarö, Ingmarsö, Svartlöga, Söderöra, Norröra, Humlö och Gräskö. Högmarsö, Arholma, Furusund, Rådmansö och Vätö hör också till vårt område.",
  "Längs kusten tar vi uppdrag i Spillersboda, Bergshamra och Svartnö, och på Väddö upp mot Singö, Grisslehamn och Arholma. I Vaxholm och Norrtälje är det villor, fritidshus och radhus.",
  "I Storstockholm sträcker sig området från [Solna](/takbyte-solna) och Danderyd i norr till Nacka och Södertälje i söder: Stockholm stad med Södermalm, Östermalm, Kungsholmen och Vasastan; norrort med Solna, Sundbyberg, Danderyd, Sollentuna och Upplands Väsby; nordväst med Järfälla, Upplands-Bro och Sigtuna; västerort med Bromma, Hässelby, Vällingby och Spånga; österut Lidingö, Nacka och Värmdö; sydöst Tyresö, Haninge, Vendelsö, Vega och Nynäshamn; söderut Huddinge, Älvsjö, Enskede, Farsta, Skarpnäck och Skärholmen; och sydväst Ekerö, Botkyrka, Salem och Södertälje.",
  "Söker du [takbyte i Stockholm](/takbyte-stockholm), [takomläggning i Norrtälje](/takomlaggning-norrtalje), **takbyte i Roslagen** eller **takrenovering på Väddö** börjar vi med en takkontroll på plats. Saknar huset bilväg, berätta var det ligger när du hör av dig, så går vi igenom hur kontrollen kan ordnas. Vi svarar inom 24 timmar."
];

/** Samma text utan fetstilsmarkeringen och länksyntaxen ([text](/länk) blir text), för den statiska HTML:en. */
export const stripBold = (s: string) => s.replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1").replace(/\*\*/g, "");
/** Interna länkar i texten ([text](/länk)), för länklistan i den statiska HTML:en. */
export const homeAreaLinks = (): { href: string; label: string }[] =>
  HOME_AREA_SEO_PARAGRAPHS.flatMap((p) => [...p.matchAll(/\[([^\]]+)\]\((\/[^)\s]*)\)/g)].map((m) => ({ href: m[2], label: m[1] })));
