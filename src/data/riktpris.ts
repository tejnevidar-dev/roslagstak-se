/**
 * Riktpris per material (P2-2, utkast innehall/prissidor-material-utkast.md, grindsvar 383, Juristens svar 2026-10-25 ändring 1-4).
 * Beloppen, ordet "från" (Vidar 2026-12-08: alla priser med "från") och enheterna hämtas ur prices.ts (priceRange), aldrig skrivna för hand, så att ett pris aldrig kan byta ord
 * eller belopp jämfört med /priser. Inga fält om kundens tak, inga summor (varken av material och tillval eller av tillvalen), inget i lagring.
 * Mot besökaren heter verktyget "Riktpris per material"; ord som antyder att verktyget räknar ut kundens pris används inte (låst i p2-2-riktpris.test.tsx). Delas av React-sidorna och scripts/prerender-content.ts.
 */
import { PRICE_FACTORS_TEXT, ROT_FORBEHALL, STALLNING_MENING, prisPost } from "./prices";

export const RIKTPRIS_NAMN = "Riktpris per material";
export const RIKTPRIS_LANKTEXT = "Se riktpris per material";
export const RIKTPRIS_ANKARE = "riktpris";
/** Verktygets plats: /priser#riktpris. */
export const RIKTPRIS_SIDA = `/priser#${RIKTPRIS_ANKARE}`;

/** Orden i priceRange ("Från 1 300 kr/m² (efter ROT, inkl. moms)") delat i ord, belopp och enhet. */
export const prisDelar = (post: string): { ord: string; belopp: string; enhet: string } => {
  const m = prisPost(post).priceRange.match(/^(Från) ([\d ]+) (kr\/m²|kr\/löpmeter|kr) \(efter ROT, inkl\. moms\)$/);
  if (!m) throw new Error(`Prisposten "${post}" har ett oväntat format: ${prisPost(post).priceRange}`);
  return { ord: m[1].toLowerCase(), belopp: m[2], enhet: m[3] };
};

export interface RiktprisMaterial {
  slug: string;
  /** Namnet i rubriker och val. */
  namn: string;
  /** Prisposten i prices.ts. */
  post: string;
  /** Materialets egen sida, med ankaret på prisavsnittet. */
  sida: string;
  /** Rubrik (H2) på prisavsnittet. */
  rubrik: string;
}

export const RIKTPRIS_MATERIAL: RiktprisMaterial[] = [
  { slug: "betongpannor", namn: "betongpannor", post: "Betongpannetak", sida: "/material/betongpannor#pris", rubrik: "Vad kostar betongpannor?" },
  { slug: "lertegel", namn: "lertegel", post: "Lertegeltak", sida: "/tjanster/tegeltak#pris", rubrik: "Vad kostar lertegel?" },
  { slug: "tp20", namn: "TP20-plåt", post: "TP20 plåttak", sida: "/material/tp20-plattak#pris", rubrik: "Vad kostar TP20-plåt?" },
  { slug: "pannplat", namn: "pannplåt", post: "Pannplåttak", sida: "/material/pannplat#pris", rubrik: "Vad kostar pannplåt?" },
  { slug: "dubbelfalsat", namn: "dubbelfalsad plåt (bandtäckning)", post: "Dubbelfalsat plåttak", sida: "/tjanster/platarbeten#pris", rubrik: "Vad kostar dubbelfalsad plåt (bandtäckning)?" },
  { slug: "papptak", namn: "papptak", post: "Papptak", sida: "/material/papptak#pris", rubrik: "Vad kostar papptak?" },
];

/** Juristens meningar efter belopp och ROT (ändring 1), ordagrant. Meningen "Priset förutsätter fullt ROT-avdrag." är struken (Marknadschefens grind 2026-10-25): R2 står en gång i samma stycke, se RIKTPRIS_FRISKRIVNING. */
const INTE_PRIS_FOR_DITT_TAK = "Det här är inget pris för ditt tak.";
const FAST_PRIS_OFFERT = "Fast pris får du i offerten efter en kostnadsfri takkontroll.";

/** Resultatraden för ett material. {från|ca} och beloppet kommer ur priceRange. */
export const riktprisRad = (m: RiktprisMaterial): string => {
  const d = prisDelar(m.post);
  return `Riktpris för ${m.namn}: ${d.ord} ${d.belopp} ${d.enhet} efter ROT-avdrag, inkl. moms. ${INTE_PRIS_FOR_DITT_TAK} ${FAST_PRIS_OFFERT}`;
};

export interface RiktprisTillval {
  slug: string;
  namn: string;
  post: string;
}

export const RIKTPRIS_TILLVAL: RiktprisTillval[] = [
  { slug: "raspont", namn: "råspontbyte", post: "Råspontbyte" },
  { slug: "skorsten", namn: "skorstensinklädnad", post: "Skorstensinklädnad" },
  { slug: "takstege", namn: "takstege och gångbrygga", post: "Takstege + gångbrygga" },
  { slug: "snoraskydd", namn: "snörasskydd", post: "Snörasskydd" },
  { slug: "hangrannor", namn: "hängrännor (komplett med stuprör)", post: "Takavvattning (hängrännor)" },
];

/** En rad per tillval, med sin egen enhet (Juristens ändring 2). Aldrig en summa. */
export const tillvalRad = (t: RiktprisTillval): string => {
  const d = prisDelar(t.post);
  return `Riktpris för ${t.namn}: ${d.ord} ${d.belopp} ${d.enhet} efter ROT-avdrag, inkl. moms.`;
};

export const TILLVAL_MENING = "Tillvalen visas var för sig. Vad de kostar för ditt tak står i offerten.";

/** Friskrivningen under resultatet: R2 ordagrant (ROT-förbehållet och ställningsmeningen, som på /priser). Ställningsmeningen gäller materialpriset, inte tillvalen. */
export const RIKTPRIS_FRISKRIVNING = `${ROT_FORBEHALL} ${STALLNING_MENING}`;
/** Under tillvalen: R2:s ROT-del, utan ställningsmeningen (Juristens ändring 5). */
export const TILLVAL_FRISKRIVNING = ROT_FORBEHALL;

export const RIKTPRIS_TEXT = {
  rubrik: RIKTPRIS_NAMN,
  ingress: "Välj material, så ser du riktpriset per kvadratmeter efter ROT-avdrag. Ditt fasta pris får du i offerten efter en kostnadsfri takkontroll.",
  materialRubrik: "Välj material",
  tillvalRubrik: "Tillval",
  /** Verktyget kräver JavaScript; riktpriserna finns också i listan ovanför och i prisavsnittet på varje materials sida. */
  /** Står i den statiska HTML:en, där alla riktpriser skrivs ut eftersom valet av material kräver JavaScript. */
  utanJs: "Valet av material kräver JavaScript. Utan det visas alla riktpriser här.",
  knapp: "Boka kostnadsfri takkontroll",
  knappTill: "/takkontroll",
};

// --- Prisavsnitt på materialens egna sidor -----------------------------------------------------------------------------------------------

/** Nästa-steg-stycket (P1, K1, K3, P2 ordagrant ur utkastet). */
export const PRISAVSNITT_NASTA_STEG =
  "Du får ett fast pris i offerten efter en kostnadsfri takkontroll. Efter takkontrollen får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris – kostnadsfritt och utan förpliktelser. Tillägg bara efter ditt godkännande.";
/** Juristens ROT-standardlydelse 2026-10-24. */
export const PRISAVSNITT_ROT = "Som privatperson kan du få ROT-avdrag, och det dras direkt på fakturan. Villkoren står under";

export interface Prisavsnitt {
  rubrik: string;
  /** Materialets beskrivning ur prislistan (M1). */
  beskrivning: string;
  /** Riktpris-stycket med R2 och ställningsmeningen i samma stycke. */
  riktpris: string;
  /** Vad som påverkar priset (PRICE_FACTORS_TEXT). */
  paverkar: string;
}

/** Prisavsnittet för ett material. Texten byggs ur prices.ts; R2 och ställningsmeningen står i samma stycke som beloppet. */
export const prisavsnittFor = (slug: string): Prisavsnitt => {
  const m = RIKTPRIS_MATERIAL.find((x) => x.slug === slug);
  if (!m) throw new Error(`Okänt material: ${slug}`);
  const d = prisDelar(m.post);
  return {
    rubrik: m.rubrik,
    beskrivning: prisPost(m.post).description,
    riktpris: `Riktpris: ${d.ord.charAt(0).toUpperCase() + d.ord.slice(1)} ${d.belopp} ${d.enhet} efter ROT-avdrag och inkl. moms. ${ROT_FORBEHALL} ${STALLNING_MENING}`,
    paverkar: `Riktpriserna gäller material och arbete. ${PRICE_FACTORS_TEXT}`,
  };
};
