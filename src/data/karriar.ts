// Karriärsidan /karriar (Vidar 2026-12-07: "det sista vi ska lägga till är en karriär sida, ta insperation från
// svenska entreprenadgruppen"). Upplägget följer deras karriärsida: bild-hero, intro, i korthet, varför oss,
// lediga tjänster och ansökan.
// Vidar 2026-12-07 (andra omgången): "vi söker både anställda och folk med f skatt", texterna ska förfinas så att de
// ger ett seriösare intryck, ett ansökningsformulär i stället för mejl, "Norra Stockholm och Södra stockholm" med
// exempelorter.
// Källa för varje sakuppgift: ledning/rekrytering/annons-konsult.md (v2, Juristen OK 2026-12-03), med ändringarna:
// garantin heter "10 års garanti" som på resten av livesajten (redesignen, ej publicerad, har "20 års garanti" enligt Vidar 2026-12-07), ingen provisionssats (Vidar 2026-12-04: avvaktar) och inga
// påhittade villkor för anställda (lön, förmåner, utrustning): de står i avtalet och tas i första samtalet.
// Inga påhittade siffror, förmåner eller medarbetare. Riktar sig bara till säljare, aldrig till UE (regel 6).

import { ARBETSFORMER, OMRADEN } from "../../functions/api/ansokan";

// Kontakt för frågor om personuppgifter: samma adress som integritetsinformationen på /cookies.
export const KARRIAR_KONTAKT_EPOST = "vidar@roslagstak.se";

export const KARRIAR_OMRADEN = [
  {
    id: "norra",
    namn: "Norra Stockholm",
    orter: ["Täby", "Danderyd", "Sollentuna", "Vallentuna", "Åkersberga", "Upplands Väsby"],
  },
  {
    id: "sodra",
    namn: "Södra Stockholm",
    orter: ["Huddinge", "Haninge", "Tyresö", "Nacka", "Botkyrka"],
  },
] as const;

export type KarriarOmradeId = (typeof KARRIAR_OMRADEN)[number]["id"];

const orterText = (orter: readonly string[]) => `${orter.slice(0, -1).join(", ")} och ${orter[orter.length - 1]}`;

export const KARRIAR_HERO = {
  eyebrow: "Karriär",
  title: "Bli säljare hos RoslagsTak",
  text: "Vi söker säljare till Norra och Södra Stockholm, som anställda eller med eget företag. Du möter villaägare som funderar på sitt tak, gör en ordentlig bedömning och följer kunden tills det nya taket är på plats.",
  knappTjanster: "Se lediga tjänster",
  knappAnsok: "Ansök nu",
};

export const KARRIAR_INTRO = {
  rubrik: "Ett säljjobb där helheten räknas",
  stycken: [
    "RoslagsTak byter och renoverar tak åt villaägare. Hos oss är säljaren kundens kontaktperson genom hela affären: du gör takkontrollen, tar fram offerten och finns kvar tills taket är färdigt. Vi ansvarar för utförandet.",
    "Du arbetar både med varma kunder, villaägare som själva har hört av sig via våra sociala kanaler, och med kunder du hittar på egen hand i ditt område.",
  ],
};

export const KARRIAR_KORTHET = [
  { etikett: "Område", varde: "Norra och Södra Stockholm" },
  { etikett: "Kunder", varde: "Varma förfrågningar och egna kunder" },
  { etikett: "Arbetsform", varde: "Anställning eller eget företag med F-skatt" },
  { etikett: "Urval", varde: "Löpande" },
];

// Ordningen är verklig (från första kontakt till färdigt tak), därför numrerad.
export const KARRIAR_STEG = {
  rubrik: "Så ser arbetet ut",
  steg: [
    {
      rubrik: "Kunden",
      text: "Varma kunder har själva hört av sig via våra sociala kanaler. Egna kunder hittar du genom dörrknackning och flyers i villaområden.",
    },
    {
      rubrik: "Takkontrollen",
      text: "Du besöker kunden, går upp på taket med fallskydd och bedömer skicket. En takkontroll tar normalt 1–2 timmar.",
    },
    {
      rubrik: "Offerten",
      text: "Du tar fram offerten i vårt CRM-system. Vi går igenom och godkänner den innan den skickas till kunden.",
    },
    {
      rubrik: "Hela vägen",
      text: "Du är kundens kontaktperson under hela takbytet, tills arbetet är klart.",
    },
  ],
};

export const KARRIAR_VARFOR = {
  rubrik: "Varför RoslagsTak?",
  punkter: [
    {
      rubrik: "Ett erbjudande du kan stå för",
      text: "Fast pris i offerten, 10 års garanti och ROT-avdraget direkt på fakturan för den som har rätt till det. Vi har F-skatt och ansvarsförsäkring.",
    },
    {
      rubrik: "Inte bara kalla samtal",
      text: "Du arbetar med förfrågningar från villaägare som själva har hört av sig via våra sociala kanaler, och bygger samtidigt upp egna kunder i ditt område.",
    },
    {
      rubrik: "Ärlig försäljning",
      text: "Vi säljer aldrig med skrämseltaktik eller påhittade påståenden, och ett nej från kunden är ett nej. Alla säljare klarar ett digitalt prov på våra regler mot kund innan de får tillgång till CRM-systemet.",
    },
  ],
};

// Två sätt att arbeta. Eget företag: ordagrant ur annons-konsult.md v2. Anställd: inga villkor som inte är beslutade.
export const KARRIAR_FORMER = {
  rubrik: "Anställd eller eget företag",
  intro: "Du kan arbeta hos oss på två sätt. Vilket som passar dig bäst går vi igenom i första samtalet.",
  former: [
    {
      rubrik: "Anställd säljare",
      text: "Du blir anställd hos oss. Lön, villkor och arbetstider går vi igenom i första samtalet, och de står i ditt anställningsavtal.",
    },
    {
      rubrik: "Eget företag med F-skatt",
      text: "Du fakturerar oss från ditt företag, med F-skatt och momsregistrering, och får provision enligt säljaravtalet. Du står för dina egna kostnader, egen fallskyddsutrustning och en olycksfallsförsäkring som gäller vid arbete på tak. Du får gärna ha andra uppdragsgivare, så länge de inte säljer takarbeten.",
    },
  ],
};

export interface KarriarTjanst {
  id: string;
  omrade: KarriarOmradeId;
  titel: string;
  meta: string[];
  sammanfattning: string;
  krav: string[];
  meriterande: string;
}

const KRAV = [
  "har körkort och egen bil, eftersom du reser mellan kunder i området",
  "kan och vill gå upp på tak med fallskydd",
  "är ärlig, lyssnar på kunden och håller det du lovar",
  "talar och skriver svenska så att kunden förstår bedömningen och offerten",
];
const MERITERANDE =
  "Det är meriterande om du har sålt tak, fönster, fasad, solceller, värmepumpar eller andra hemmaprojekt till villaägare, eller har arbetat på provision. Branschbakgrund är inget krav.";

export const KARRIAR_TJANSTER: KarriarTjanst[] = KARRIAR_OMRADEN.map((o) => ({
  id: `saljare-${o.id}-stockholm`,
  omrade: o.id,
  titel: `Säljare, ${o.namn}`,
  meta: ["Försäljning", o.namn, "Anställning eller F-skatt"],
  sammanfattning: `Du säljer takbyten och takrenovering till villaägare i ${o.namn}, till exempel i ${orterText(o.orter)}. Du arbetar både med varma kunder som har hört av sig via våra sociala kanaler och med kunder du hittar själv. Du gör takkontrollen, tar fram offerten och är kundens kontaktperson tills taket är klart.`,
  krav: KRAV,
  meriterande: MERITERANDE,
}));

export const KARRIAR_ANSOKAN = {
  rubrik: "Ansök",
  text: "Fyll i formuläret. Vi läser ansökningarna löpande och kontaktar dig om vi vill gå vidare. I första samtalet går vi igenom tjänsten, villkoren och om du vill vara anställd eller ha eget företag.",
};

export const KARRIAR_FORMULAR = {
  // Samma listor som funktionen /api/ansokan kontrollerar mot, så att de aldrig glider isär.
  arbetsform: ARBETSFORMER,
  omrade: OMRADEN,
  knapp: "Skicka ansökan",
  tackRubrik: "Tack, vi har tagit emot din ansökan.",
  tackText: "Vi läser ansökningarna löpande och kontaktar dig om vi vill gå vidare.",
  fel: "Ansökan kunde inte skickas just nu. Försök igen om en stund.",
  // Juristen 2026-12-07: ingen kryssruta (det är information, inte samtycke), och en varning under fritexten.
  kansligt: "Skriv inte känsliga uppgifter, till exempel om hälsa, religion eller facklig tillhörighet.",
  info: "Genom att skicka ansökan får vi dina uppgifter. Läs",
  infoLank: "om dina uppgifter",
};

// Juristens lydelse 2026-12-07 (ledning/jurist/karriar-integritet-granskning-2026-12-07.md). Rubriken "Om dina uppgifter",
// länken till Impressum och "Kontakt: ..." sätts av sidan. Vidar 2026-12-07: bolagsnamnet står inte i löptexten utan på
// /impressum (src/data/bolag.ts); första meningen pekar dit. Övriga meningar ordagranna.
export const KARRIAR_UPPGIFTER_ANSVARIG =
  "Personuppgiftsansvarig för det du skickar via formuläret är företaget som driver RoslagsTak. Namn, organisationsnummer och adress står under";
export const KARRIAR_UPPGIFTER =
  "Vi använder uppgifterna för att bedöma din ansökan om anställning eller uppdrag och för att kontakta dig. Grunden är att du har bett oss pröva din ansökan inför ett möjligt avtal. Efter beslutet sparar vi ansökan i 24 månader, eftersom vi har ett berättigat intresse av att kunna bemöta eventuella rättsliga anspråk. Därefter raderar vi den. Om du får anställning eller uppdrag förs uppgifterna över till ditt avtal. Uppgifterna lämnas inte ut till någon annan. Våra IT-leverantörer (e-post och webb) lagrar dem för vår räkning, och någon av dem kan behandla uppgifter utanför EU/EES med stöd av EU-kommissionens beslut eller standardavtalsklausuler. Du har rätt att få veta vilka uppgifter vi har om dig och att få dem rättade eller raderade. Du kan också invända mot att vi sparar dem och klaga hos Integritetsskyddsmyndigheten (imy.se).";

export const KARRIAR_SEO = {
  title: "Karriär – bli säljare hos RoslagsTak",
  description:
    "Vi söker säljare till Norra och Södra Stockholm, som anställda eller med eget företag och F-skatt. Läs om tjänsterna och ansök direkt på sidan.",
};
