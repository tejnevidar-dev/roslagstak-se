// Karriärsidan /karriar (Vidar 2026-12-07: "det sista vi ska lägga till är en karriär sida, ta insperation från
// svenska entreprenadgruppen"). Upplägget följer deras karriärsida: bild-hero med två knappar, "mer än ett säljjobb",
// varför oss, i korthet, lediga uppdrag och kontakt.
// Källa för varje sakuppgift: ledning/rekrytering/annons-konsult.md (v2, Juristen OK 2026-12-03), med två ändringar:
// garantin heter "20 års garanti" (Vidar 2026-12-07) och provisionssatsen står inte här (Vidar 2026-12-04: avvaktar).
// Vidar 2026-12-07: "vi söker just nu säljare i Stockholm norra och Stockholm södra, delas för kalla kunder men även för
// varma kunder. Varma kunder är leads som vi har fått in genom våra sociala kanaler."
// Inga påhittade siffror, förmåner eller medarbetare. Riktar sig bara till säljare, aldrig till UE (regel 6).

// [KONTAKT] i annonsen: egen adress för uppdrag, inte info@ (det blir leads i CRM). Ska skapas i Zoho av Vidar.
export const KARRIAR_EPOST = "uppdrag@roslagstak.se";

export const KARRIAR_HERO = {
  eyebrow: "Karriär",
  title: "Sälj tak med oss",
  text: "Vi söker säljare i Stockholm norra och Stockholm södra. Du tar hand om villaägaren från första takkontrollen till färdigt tak, både med varma kunder från våra kanaler och kunder du hittar själv.",
  knappUppdrag: "Se lediga uppdrag",
  knappKontakt: "Skicka en presentation",
};

export const KARRIAR_INTRO = {
  rubrik: "Mer än ett säljuppdrag",
  stycken: [
    "RoslagsTak byter och renoverar tak åt villaägare. Som säljare hos oss är du kundens kontaktperson hela vägen: du gör takkontrollen, tar fram offerten och finns kvar tills taket är klart. Vi sköter utförandet.",
    "Du driver ditt eget företag och bestämmer själv dina tider, din arbetsmängd och var i området du arbetar.",
  ],
};

// Ordningen är verklig (från första kontakt till färdigt tak), därför numrerad.
export const KARRIAR_STEG = {
  rubrik: "Så ser uppdraget ut",
  steg: [
    { rubrik: "Du bokar takkontroller", text: "Du får varma kunder: förfrågningar som har kommit in via våra sociala kanaler. Du hittar också egna kunder, till exempel genom dörrknackning och flyers i villaområden." },
    { rubrik: "Du gör takkontrollen", text: "1–2 timmar per kund. Uppdraget innebär att gå upp på tak med fallskydd." },
    { rubrik: "Du tar fram offerten", text: "Offerten görs i vårt CRM-system. Vi godkänner den innan den går till kunden." },
    { rubrik: "Du är kundens kontaktperson", text: "Hela vägen, även under takbytet." },
  ],
};

export const KARRIAR_VARFOR = {
  rubrik: "Varför RoslagsTak?",
  punkter: [
    { rubrik: "Något du kan stå för", text: "Takbyten och takrenovering till fast pris, med 20 års garanti. ROT-avdrag på arbetskostnaden när kunden har rätt till det. Vi har F-skatt och ansvarsförsäkring." },
    { rubrik: "Ditt företag, ditt upplägg", text: "Du styr dina tider och ditt område. Du får gärna ha andra uppdragsgivare, så länge de inte säljer takarbeten." },
    { rubrik: "Ärlig försäljning", text: "Vi säljer aldrig med skrämseltaktik eller påhittade påståenden, och ett nej är ett nej. Innan du får åtkomst till vårt CRM-system klarar du ett digitalt prov på våra regler mot kund." },
  ],
};

export const KARRIAR_KORTHET = [
  { etikett: "Område", varde: "Stockholm norra och Stockholm södra" },
  { etikett: "Kunder", varde: "Varma leads och egna kunder" },
  { etikett: "Form", varde: "Eget företag med F-skatt" },
  { etikett: "Ersättning", varde: "Provision enligt säljaravtalet" },
];

export interface KarriarUppdrag {
  id: string;
  titel: string;
  meta: string[];
  sammanfattning: string;
  krav: string[];
  meriterande: string;
}

const KRAV = [
  "har ett eget företag med F-skatt och är momsregistrerad",
  "har körkort och egen bil, eftersom uppdraget innebär resor mellan kunder i ditt område",
  "kan gå upp på tak med fallskydd, och har egen fallskyddsutrustning, utbildning i fallskydd och en olycksfallsförsäkring som gäller vid arbete på tak (eller skaffar det innan första takkontrollen)",
  "är ärlig och lyssnar",
  "talar och skriver svenska så att kunden förstår bedömningen och offerten",
];
const MERITERANDE =
  "Det är meriterande om du har sålt tak, fönster, fasad, solceller, värmepumpar eller andra hemmaprojekt till villaägare, eller har arbetat på provision tidigare. Branschbakgrund är inget krav.";
const sammanfattning = (omrade: string) =>
  `Du säljer takbyten och takrenovering till villaägare i ${omrade}, både till varma kunder som har hört av sig via våra sociala kanaler och till kunder du hittar själv. Du gör takkontrollen, tar fram offerten och är kundens kontaktperson tills taket är klart. Ersättningen är provision. Villkoren och beräkningsgrunden står i säljaravtalet. Du fakturerar med moms och står för dina egna kostnader.`;

export const KARRIAR_UPPDRAG: KarriarUppdrag[] = [
  {
    id: "saljare-stockholm-norra",
    titel: "Säljare, Stockholm norra",
    meta: ["Försäljning", "Stockholm norra", "Eget företag, provision"],
    sammanfattning: sammanfattning("Stockholm norra"),
    krav: KRAV,
    meriterande: MERITERANDE,
  },
  {
    id: "saljare-stockholm-sodra",
    titel: "Säljare, Stockholm södra",
    meta: ["Försäljning", "Stockholm södra", "Eget företag, provision"],
    sammanfattning: sammanfattning("Stockholm södra"),
    krav: KRAV,
    meriterande: MERITERANDE,
  },
];

export const KARRIAR_ANSOKAN = {
  rubrik: "Är det oss du letar efter?",
  text: "Skicka en kort presentation av dig och ditt företag. Vi läser ansökningarna löpande.",
  knapp: "Skicka din presentation",
};

// Juristens stycke ordagrant (annons-konsult.md, A4). [KONTAKT] ersatt med KARRIAR_EPOST i sidan.
export const KARRIAR_UPPGIFTER =
  "VT6 Invest AB (varumärket RoslagsTak) behandlar det du skickar för att bedöma din ansökan om uppdrag. Grunden är vårt berättigade intresse av att hitta säljare och att vidta åtgärder inför ett avtal med dig. Vi delar inte uppgifterna med någon utanför bolaget. Vi raderar ansökan senast 24 månader efter att uppdragen har tillsatts, eller tidigare om du ber om det. Du har rätt att få veta vad vi har sparat om dig, få det rättat eller raderat, och att klaga hos Integritetsskyddsmyndigheten.";

export const KARRIAR_SEO = {
  title: "Karriär – säljuppdrag hos RoslagsTak",
  description:
    "Vi söker säljare i Stockholm norra och Stockholm södra: varma kunder från våra kanaler och egna kunder, på provision. Läs om uppdraget och skicka din presentation.",
};
