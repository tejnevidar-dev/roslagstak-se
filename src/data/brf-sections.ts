/**
 * BRF-sidornas texter (/brf och /brf/<ort>, BrfPage.tsx): delas av sidan (React) och av scripts/prerender-content.ts
 * (statisk HTML), så att besökaren och sökmotorn får samma ord (AC5). Ändra texten här, inte i komponenten.
 */
import { ortPrepNamn } from "./ort-prep";

export const BRF_FACTS = [
  { label: "Utförande", value: "10 års utförandegaranti" },
  { label: "Underlagstak", value: "30 års produktgaranti från MATAKI på underlagstaket, som standard" },
  { label: "Offert", value: "Fast pris efter kostnadsfri takkontroll" },
  { label: "Standard", value: "Arbete enligt AMA" },
];

export const BRF_STEPS = [
  {
    title: "Takkontroll",
    text: "Vi går igenom taket på plats och bedömer skick, underlag och vilka åtgärder som behövs. Takkontrollen är kostnadsfri.",
  },
  {
    title: "Åtgärdsförslag och fast offert",
    text: "Ni får en offert med fast pris. Vill styrelsen jämföra material tar vi fram alternativ, så att beslutet vilar på jämförbara underlag.",
  },
  {
    title: "Beslut i föreningen",
    text: "Styrelsen och stämman fattar beslutet. Vi svarar på frågor om underlag och material innan ni bestämmer er.",
  },
  {
    title: "Planering",
    text: "Ställning och etablering stäms av med styrelsen, och när arbetet görs bestämmer vi tillsammans. Föreningen har en kontaktperson genom hela processen.",
  },
  {
    title: "Genomförande",
    text: "Rivning, underlag, nytt tak och plåtdetaljer.",
  },
  {
    title: "Slutgenomgång",
    text: "Vi går igenom arbetet tillsammans med er när taket är klart.",
  },
];

export const BRF_BOENDE = [
  {
    title: "Planering tillsammans",
    text: "Ställning, etablering och de moment som märks mest planeras tillsammans med styrelsen, så att informationen till de boende kan komma i god tid.",
  },
  {
    title: "Ställning",
    text: "Ställningen reses innan arbetet börjar.",
  },
  {
    title: "En kontaktperson",
    text: "Styrelsen har en person att ringa under hela projektet, från takkontroll till slutgenomgång.",
  },
];

export const BRF_HERO_CAPTION = "3D-visualisering av ett tak med snörasskydd.";
/** Ögonbrynstexten över H1: orten, eller "BRF & fastigheter" på /brf. */
export const brfEyebrow = (place?: { prep: string; name: string }) => (place ? `BRF ${place.prep} ${place.name}` : "BRF & fastigheter");
export const brfHeroIntro = (place?: { name: string }) =>
  `Från kostnadsfri takkontroll och fast offert till slutgenomgång. Vi arbetar ${place ? `${ortPrepNamn(place.name)} ${place.name} och närområdet` : "i Storstockholm och Roslagen"}.`;

export const BRF_INTRO = {
  heading: "Ett takbyte är ett beslut för hela föreningen",
  text: "Taket är en stor post i underhållsplanen och ett beslut som ska hålla inför både medlemmar och nästa styrelse. Styrelsen får tre underlag att spara och jämföra.",
  items: [
    ["Takkontroll", "Takets skick bedömt på plats, som grund för underhållsplan och beslut."],
    ["Fast offert", "Fast pris. Tillägg bara efter föreningens godkännande."],
    ["Garantivillkor", "Vilka garantier som gäller för ert tak står i offerten."],
  ] as [string, string][],
};

/** Ortens avsnitt på /brf/<ort> (de två styckena ritas av BrfLocationPage). */
export const brfPlaceParagraphs = (place: { prep: string; name: string }) => [
  `För en bostadsrättsförening ${place.prep} ${place.name} börjar ett takbyte med en kostnadsfri takkontroll.`,
  "Styrelsen får ett underlag och ett fast pris att besluta på.",
];
export const brfPlaceHeading = (place: { prep: string; name: string }) => `Takbyte för bostadsrättsföreningar ${place.prep} ${place.name}`;
export const brfPlaceLine = (place: { prep: string; name: string }, nearby: string[]) =>
  `Takläggare ${place.prep} ${place.name}${nearby.length ? ` · Närliggande: ${nearby.join(", ")}` : ""}`;

export const BRF_PROCESS = {
  heading: "Så går ett takbyte till i en förening",
  intro: "Sex steg, från första takkontrollen till slutgenomgång. Föreningen fattar besluten, vi tar fram underlaget.",
};

export const BRF_OFFER = {
  heading: "Takbyte eller takkontroll",
  replace: {
    title: "Takbyte och takrenovering",
    // Förädling 2026-12-03: "fast pris efter kostnadsfri takkontroll" står redan i faktaraden högst upp och upprepas inte här.
    text: "Komplett takbyte eller renovering, från takkontroll till slutgenomgång.",
    items: ["Takomläggning i plåt, betongpannor och tegel", "Takrenovering och reparation", "Takavvattning och plåtarbeten", "Taksäkerhet på det nya taket"],
    link: "Läs om takomläggning",
  },
  check: {
    title: "Takkontroll",
    text: "En av våra säljare tittar på taket på plats. Behöver taket åtgärdas får föreningen en offert med fast pris.",
    items: ["Kostnadsfri takkontroll utan förpliktelser", "En kontaktperson hela vägen", "Svar inom 24 timmar"],
    link: "Boka kostnadsfri takkontroll",
  },
};

export const BRF_ECONOMY = {
  heading: "Taket i underhållsplanen",
  paragraphs: [
    "Ett tak som byts i tid går att planera in i budget och underhållsplan. Ett akut takbyte blir en oplanerad kostnad som styrelsen måste lösa snabbt. Med en takkontroll i god tid vet ni vad taket kräver och när.",
    "Ett takbyte kan finansieras via föreningens underhållsfond, lån eller en justering av avgiften. Vi lämnar ett fast prisunderlag som styrelsen kan ta med i ekonomin och till förvaltare eller bank.",
    "Efter en kostnadsfri takkontroll får ni en rapport om takets skick, som styrelsen kan planera efter.",
  ],
};

export const BRF_RESIDENTS = { heading: "Arbetet och de boende" };

export const BRF_FORM = {
  heading: "Boka kostnadsfri takkontroll",
  text: "Berätta kort om föreningen och taket. Vi svarar inom 24 timmar och bokar en tid som passar styrelsen.",
  areaText: "Vi arbetar i Storstockholm och Roslagen.",
  areaLink: "Se alla områden",
  finePrint1: "Takkontroll och offert är kostnadsfria och förpliktar inte till något.",
  finePrint2: "Vi sparar dina uppgifter för att kunna kontakta dig om din förfrågan. Läs mer i vår",
  finePrint2Link: "integritetsinformation",
};

export const BRF_PLACES_HEADING = "Bostadsrättsföreningar i Storstockholm och Roslagen";
