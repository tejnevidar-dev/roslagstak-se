/**
 * Säljsidorna: de åtta ägarsidorna /taklaggare-<ort> (Norrtälje, Täby, Åkersberga, Vallentuna, Danderyd, Vaxholm, Lidingö, Stockholm) byggda som säljsidor (SEO-revisionen P1-4).
 * Texten kommer ordagrant ur Innehålls grindade utkast (ledning/marknad/innehall/saljsida-<ort>-utkast.md, grindsvar 379–393); inga nya påståenden. Det som utkasten markerar som
 * "Vad Vidar behöver leverera" (omdömen med citat, lokalt jobb, foton) visas inte. Priserna kommer ur prices.ts (EN källa med /priser). EN källa för LocationPage.tsx (React)
 * och scripts/prerender-content.ts (serverns HTML), så att de inte kan skilja sig. Bara relativa importer.
 *
 * Texterna använder samma lilla markdown som bloggen: [text](/länk) och **fet** (src/lib/inline-md.tsx).
 */
import { PRICE_FACTORS_TEXT, ROT_FORBEHALL, beloppLopande } from "./prices";

export type SaljBlock =
  | { typ: "p"; text: string }
  | { typ: "ol"; rader: string[] }
  | { typ: "ul"; rader: string[] }
  /** Tabell med rubrikrad; cellerna kan innehålla [text](/länk). */
  | { typ: "tabell"; rubriker: string[]; rader: string[][] }
  /** Källrad under ett stycke: "Källa: <titel>" med länk till kommunens sida. */
  | { typ: "kalla"; titel: string; url: string; datum: string | null };

export interface SaljSektion {
  id: string;
  rubrik: string;
  block: SaljBlock[];
}

export interface Saljsida {
  slug: string;
  namn: string;
  prep: "i" | "på";
  /** Överst (avsnitt 1): texten bredvid formuläret. */
  topp: string[];
  /** Raden under formuläret. */
  kontakt: string;
  sektioner: SaljSektion[];
  /** Länkrad "Orter i <kommun>" efter avsnitten: ortslänkarna som den tidigare löpande texten hade och som annars försvinner ur serverns HTML (Marknadschefens besked 2026-10-28). Bara ortsnamn. */
  lankrad: { rubrik: string; lankar: { href: string; label: string }[] } | null;
}

/** Orterna vars /takomlaggning-<ort> blir 301 till /takbyte-<ort> i p16: länkblocket "Tjänster, priser och guider" länkar dem inte (grindsvar 411, F2). Stockholm och Norrtälje står utanför p16. */
export const SALJSIDA_UTAN_TAKOMLAGGNINGSLANK = ["taby", "akersberga", "vallentuna", "danderyd", "lidingo", "sollentuna", "nacka", "huddinge", "rimbo", "hallstavik"];

/** Formulärets rubrik på säljsidorna (LeadForms standardrubrik). Undertexten är LEAD_FORM_SUBTITLE. */
export const SALJSIDA_FORMULAR_TITEL = "Boka kostnadsfri takkontroll";

/** J1 (tillåtna-listan, seo-cc rad 31): inga andra orter, ingen "många" eller "regelbundet". Skärgårdsformen gäller öar (Lidingö) och Vaxholm, grindsvar 391. */
const J1_TRE = "Vi har gjort kompletta takbyten på Blidö, på Singö och i Grisslehamn. Se [Nytt tak på Blidö](/projekt/takrenovering-blido), [Nytt tak på Singö](/projekt/takbyte-singo) och [Nytt tak i Grisslehamn](/projekt/takbyte-grisslehamn).";
const J1_SKARGARD = "Vi har gjort kompletta takbyten på Blidö och Singö. Se [Nytt tak på Blidö](/projekt/takrenovering-blido) och [Nytt tak på Singö](/projekt/takbyte-singo).";

/** Tre jobb i Norrtälje kommun, ordagrant ur project-texts.ts (src/test/saljsidor.test.ts kontrollerar att det stämmer).
 *  E1 (seo-experiment-logg.md): Grisslehamn och Singö först, nyast först. Samma rader och texter som förut. */
const NORRTALJE_JOBB: SaljBlock = {
  typ: "tabell",
  rubriker: ["Jobb", "Vad", "Material", "När", "Yta"],
  rader: [
    ["[Nytt tak i Grisslehamn](/projekt/takbyte-grisslehamn)", "Komplett takbyte med ny papp, ny läkt, ny avvattning och nya plåtdetaljer", "svarta betongpannor från Benders", "september 2026", "120 kvadratmeter"],
    ["[Nytt tak på Singö](/projekt/takbyte-singo)", "Komplett takbyte. Delar av råsponten byttes.", "röda betongpannor på huvudtaket, röd TP20-plåt på de lägre delarna", "september 2026", "120 kvadratmeter"],
    ["[Nytt tak på Blidö](/projekt/takrenovering-blido)", "Komplett takbyte med nytt underlag, ny läkt, nya plåtdetaljer och nya hängrännor. Befintlig råspont behölls.", "svarta betongpannor från Benders", "sommaren 2026", "cirka 100 kvadratmeter"],
  ],
};

/** Garantimeningen på säljsidorna: bara vår utförandegaranti (MATAKI-produktgarantin borttagen på Vidars ord 2026-12-04). */
export const SALJSIDA_GARANTI =
  "Vi lämnar 20 års garanti på det arbete vi utför.";

interface OrtUppgifter {
  namn: string;
  prep: "i" | "på";
  /** Raderna i avsnittet "Det här gör vi i <ort>": tjänsten och länken eller länkarna (utkastets tabell). */
  tjanster: string[];
  jobb: "tre" | "skargard" | "norrtalje";
  /** Avsnitt 9: stycket om husen (faktarutan), stycket om bygglov med kommunens egen lydelse och, där utkastet anger den, kommunsidan som källa. */
  hus: string;
  bygglov: string | null;
  kalla: { titel: string; url: string; datum: string | null } | null;
  lankrad?: { rubrik: string; lankar: { href: string; label: string }[] };
}

const TJANSTER_GEMENSAMMA = [
  "**Takreparation:** [Takreparation](/takreparation)",
  "**Hängrännor:** [Hängrännor](/tjanster/takavvattning)",
  "**Takkontroll:** [Takkontroll](/takkontroll)",
];

/** Raden "Takbyte och takomläggning" länkar bara till /takbyte-<ort>, aldrig till /takomlaggning-<ort> (Marknadschefens grind 410: de blir 301 till /takbyte-<ort> i fas 2, p16). */
const komboRader = (namn: string, slug: string, prep: string): string[] => [
  `**Takbyte och takomläggning:** [Takbyte ${prep} ${namn}](/takbyte-${slug})`,
  `**Takrenovering:** [Takrenovering ${prep} ${namn}](/takrenovering-${slug})`,
];

const ORTER: Record<string, OrtUppgifter> = {
  "norrtalje": {
    lankrad: {
      rubrik: "Orter i Norrtälje kommun",
      lankar: [
        { href: "/taklaggare-rimbo", label: "Rimbo" },
        { href: "/taklaggare-radmanso", label: "Rådmansö" },
        { href: "/taklaggare-hallstavik", label: "Hallstavik" },
        { href: "/taklaggare-almsta", label: "Älmsta" },
        { href: "/taklaggare-bergshamra", label: "Bergshamra" },
        { href: "/taklaggare-herrang", label: "Herräng" },
        { href: "/taklaggare-grisslehamn", label: "Grisslehamn" },
        { href: "/taklaggare-yxlan", label: "Yxlan" },
        { href: "/taklaggare-blido", label: "Blidö" },
        { href: "/taklaggare-singo", label: "Singö" },
      ],
    },
    namn: "Norrtälje",
    prep: "i",
    tjanster: [
      "**Takbyte och takomläggning:** [Takomläggning](/tjanster/takomlaggning) och [Takbyte i Norrtälje](/takbyte-norrtalje)",
      "**Takrenovering:** [Takrenovering i Norrtälje](/takrenovering-norrtalje)",
    ],
    jobb: "norrtalje",
    hus: "Husen i Norrtälje kommun är villor, gårdar och torp, bruks- och gruvbostäder och fritidshus, från 1800-talets gårdar och sommarvillor till 2000-talets villor.",
    bygglov: "Enligt Norrtälje kommun: \"Exempel på fasadändringar är att byta färg, fasadbeklädnad, takmaterial eller glasa in balkong.\" \"Bygglov krävs för fasadändring om åtgärden omfattas av utökad lovplikt i en detaljplan.\" \"Bygglov krävs för fasadändring om din fastighet ligger utanför detaljplanerat område och är belägen inom ett område som är särskilt värdefullt.\"",
    kalla: { titel: "Norrtälje kommun, Fasadändring", url: "https://www.norrtalje.se/sjalvservice/bygga-bo-miljo/fasadandring/", datum: "Senast granskad 2026-09-17" },
  },
  "taby": {
    lankrad: { rubrik: "Orter i Täby kommun", lankar: [{ href: "/taklaggare-taby-kyrkby", label: "Täby kyrkby" }] },
    namn: "Täby",
    prep: "i",
    tjanster: komboRader("Täby", "taby", "i"),
    jobb: "tre",
    hus: "Husen i Täby kommun är villor från 1900-talets första årtionden, villor från 1930–1960-talen, typhus från 1960–1980-talen och kvarvarande fritidshus. Bebyggelsen spänner från 1880-talets järnväg och 1907 års avstyckningsplan till 1980-talets typhus.",
    bygglov: "Enligt Täby kommun: \"En fasadändring kan vara att byta kulör, fasadbeklädnad eller taktäckningsmaterial.\" \"Det behövs inget bygglov för fasadändringar på en- och tvåbostadshus om byggnaden inte är särskilt värdefull, ligger i ett särskilt värdefullt område eller har utökad lovplikt i detaljplanen.\"",
    kalla: { titel: "Täby kommun, Fasadändring", url: "https://www.taby.se/bygga-bo-och-miljo/bygga-riva-och-forandra/behover-jag-bygglov/fasadandring", datum: "Senast uppdaterad: 30 juni 2026" },
  },
  "akersberga": {
    namn: "Åkersberga",
    prep: "i",
    tjanster: komboRader("Åkersberga", "akersberga", "i"),
    jobb: "tre",
    hus: "Husen i Österåkers kommun är villor, äldre trävillor och fritidshus och sommarstugor ombyggda till permanentbostäder, från sekelskiftet 1900 (Österskär och Linanäs) till 2000-talet.",
    bygglov: "Enligt Österåkers kommun behöver du söka bygglov för fasadändring om \"Fastigheten ligger i ett kulturhistoriskt särskilt värdefullt område, eller\", \"Byggnaden du ändrar är kulturhistoriskt särskilt värdefull, eller\" och \"Din fastighet eller byggnad är skyddad enligt en detaljplan.\" \"Det gäller även om åtgärden ”bara” handlar om exempelvis ommålning, nytt tak eller att byta fönster.\"",
    kalla: { titel: "Österåkers kommun, Ordlista och förklaringar", url: "https://www.osteraker.se/byggabomiljo/bygganyttandraellerriva/ordlistaochforklaringar.4.367d658917909e8fc2bb66.html", datum: "Senast uppdaterad: 27 oktober 2026" },
  },
  "vallentuna": {
    namn: "Vallentuna",
    prep: "i",
    tjanster: komboRader("Vallentuna", "vallentuna", "i"),
    jobb: "tre",
    hus: "Husen i Vallentuna kommun är villor, och på landsbygden villor och lantbruk, byggda från 1950-talet till 2010-talet i tätorten och Lindholmen.",
    bygglov: "Enligt Vallentuna kommun: \"Behöver jag bygglov för fasadförändringar som ommålning, nytt tak eller nya fönster? För en- och tvåbostadshus krävs inte bygglov för sådana ändringar.\" \"Det krävs alltid bygglov om fastigheten ligger inom ett kulturhistoriskt särskilt värdefullt område eller om den byggnad som åtgärden utförs på är kulturhistoriskt särskilt värdefull.\"",
    kalla: { titel: "Vallentuna kommun, Fasadändring", url: "https://www.vallentuna.se/bygga-bo-och-miljo/bygglov-och-anmalan/behover-jag-bygglov/fasadandring", datum: null },
  },
  "danderyd": {
    namn: "Danderyd",
    prep: "i",
    tjanster: komboRader("Danderyd", "danderyd", "i"),
    jobb: "tre",
    hus: "Husen i Danderyds kommun är villor, och de äldsta delarna har individuellt uppförda villor i olika stilar. Djursholm byggdes från 1889, Stocksund från 1890, Enebyberg från 1906 till 1940-talet och Nora från 1926.",
    bygglov: "Enligt Danderyds kommun: \"Om du vill ändra det yttre utseendet på en byggnad innebär det en fasadändring. Det kan exempelvis vara att måla om, byta fasadmaterial, takmaterial eller ändra fönster och dörrar.\" Bygglov behövs för att \"utföra en fasadändring om din fastighet/byggnad befinner sig inom ett kulturhistoriskt värdefullt område eller om din byggnad är kulturhistoriskt värdefull.\" \"I vissa detaljplaner finns bestämmelser hur byggnaders fasad- eller takmaterial ska vara utförda och detta är viktigt att ta reda på innan du gör förändringar av din byggnad.\"",
    kalla: { titel: "Danderyds kommun, Vad vill du bygga?", url: "https://www.danderyd.se/bygga-bo-och-miljo/bygga-andra-riva/regler-och-riktlinjer/", datum: null },
  },
  "vaxholm": {
    namn: "Vaxholm",
    prep: "i",
    tjanster: [
      "**Takbyte och takomläggning:** [Takomläggning](/tjanster/takomlaggning)",
      "**Takrenovering:** [Takrenovering i Vaxholm](/takrenovering-vaxholm)",
    ],
    jobb: "skargard",
    hus: "Husen i Vaxholm är villor och fritidshus, och i staden också flerbostadshus, byggda från sekelskiftet 1900 (Ytterbystrand 1903 och Engarn) till 2000-talet.",
    bygglov: "Enligt Vaxholms stad: \"Om du vill göra en fasadändring kan det krävas bygglov. Exempel på fasadändringar är att byta färg, byta fasadbeklädnad eller byta tak.\" \"För en- och tvåbostadshus och tillhörande komplementbyggnader finns vissa undantag från lovplikt för fasadändringar som till exempel ändring av färg, fasadbeklädnad eller taktäckningsmaterial. Förutsättningen för att ändringen ska vara bygglovsbefriad är att åtgärden inte väsentligt ändrar byggnadens eller områdets karaktär.\" \"Om en byggnad eller ett bebyggelseområde har särskilt höga kulturhistoriska värden kan bygglov krävas även för åtgärder som annars är lovbefriade.\"",
    kalla: { titel: "Vaxholms stad, Vad vill du bygga, ändra eller riva?", url: "https://www.vaxholm.se/bygga-bo--miljo/bygga-nytt-andra-eller-riva/vad-vill-du-bygga-andra-eller-riva", datum: "Senast uppdaterad 13 oktober 2026" },
  },
  "lidingo": {
    namn: "Lidingö",
    prep: "på",
    tjanster: komboRader("Lidingö", "lidingo", "på"),
    jobb: "skargard",
    hus: "Husen på Lidingö är villor från 1900-talets början och villor från 1950-talet och framåt, byggda från 1906 (villastaden) till 1990-talet (Södra Sticklinge) och 2000–2020 (Gåshaga).",
    bygglov: "Enligt Lidingö stad: \"På en- och tvåbostadshus slopas bygglov för fasadändringar. Målning, byte fasad- eller taktäckningsmaterial, takfönster med mera.\" Och: \"I områden eller för byggnader som är särskilt värdefulla krävs bygglov för till exempel nybyggnad, tillbyggnad och fasadändring.\"",
    kalla: { titel: "Lidingö stad, Ändrade lagar och regler för byggande", url: "https://lidingo.se/bygga-bo/bygglov/andrade-lagar-och-regler-for-byggande/", datum: "Publiceringsdatum: 22 april 2026" },
  },
  "stockholm": {
    namn: "Stockholm",
    prep: "i",
    tjanster: komboRader("Stockholm", "stockholm", "i"),
    jobb: "tre",
    hus: "Villorna i Stockholms kommun ligger i ytterstaden, i Västerort och Söderort. De är villor, egnahem och självbyggda småstugor, från villastäderna 1898 och framåt, stadens trädgårdsstäder 1908–1929 och småstugorna 1927–1947.",
    bygglov: null,
    kalla: null,
  },
  "sollentuna": {
    lankrad: { rubrik: "Orter i Sollentuna kommun", lankar: [{ href: "/taklaggare-edsberg", label: "Edsberg" }] },
    namn: "Sollentuna",
    prep: "i",
    tjanster: komboRader("Sollentuna", "sollentuna", "i"),
    jobb: "tre",
    hus: "Husen i Sollentuna kommun är villor. Tomterna i Häggvik såldes från 1917, de flesta husen är från 1950–1980-talen, Falkberget är från 1990–2000-talen och Silverdal från 2002.",
    bygglov: "Enligt Sollentuna kommun är en fasadändring \"en ändring av en byggnad som innebär att byggnaden byter kulör, fasadbeklädnad eller taktäckningsmaterial eller att byggnadens yttre karaktärsdrag påverkas på annat sätt.\" Bygglov behövs för att \"Utföra en fasadändring om din fastighet/byggnad befinner sig inom ett kulturhistoriskt värdefullt område eller om din byggnad är kulturhistoriskt värdefull.\" Kommunen skriver också: \"I vissa detaljplaner finns bestämmelser hur byggnaders fasad- eller takmaterial ska vara utförda och detta är viktigt att ta reda på innan du gör förändringar av din byggnad.\"",
    kalla: { titel: "Sollentuna kommun, Byta takmaterial", url: "https://www.sollentuna.se/bygga-bo--miljo/bygga-nytt-andra-eller-riva/byta-takmaterial/", datum: "Sidan uppdaterades 11 december 2025" },
  },
  "nacka": {
    lankrad: { rubrik: "Orter i Nacka kommun", lankar: [{ href: "/taklaggare-saltsjo-boo", label: "Saltsjö-Boo" }] },
    namn: "Nacka",
    prep: "i",
    tjanster: komboRader("Nacka", "nacka", "i"),
    jobb: "tre",
    hus: "Husen i Nacka kommun är arkitektritade villor, trävillor, egnahem och sommarhus och sportstugor som har blivit villor, byggda från 1870-talets sommarvillor (Björknäs) och 1890-talet (Saltsjöbaden) till 2008 (södra Hedvigslund).",
    bygglov: "Enligt Nacka kommun räknas \"Byte av färg eller material på fasad eller tak.\" som fasadändring. \"Inom detaljplan krävs inte längre bygglov för fasadändringar på en- eller tvåbostadshus samt på komplementbyggnader eller komplementbostadshus. Däremot får åtgärden inte strida mot detaljplan.\" \"Bygglov krävs för samtliga fasadändringar på fastigheten om områdets karaktär eller byggnadsverkets yttre karaktärsdrag påverkas.\"",
    kalla: { titel: "Nacka kommun, Fasadändringar", url: "https://www.nacka.se/boende-miljo/bygga-nytt-andra-eller-riva/lovfria-atgarder/fasadandringar/", datum: "Sidan uppdaterades: 21 april 2026" },
  },
  "huddinge": {
    namn: "Huddinge",
    prep: "i",
    tjanster: komboRader("Huddinge", "huddinge", "i"),
    jobb: "tre",
    hus: "Husen i Huddinge kommun är villor, egnahem och fritidshus ombyggda till permanentbostäder. Villatomterna kommer från 1902 (Fullersta) och 1910-talet, småhusen från 1960-talet och de nya villorna i Glömsta från 1990-talet.",
    bygglov: "Enligt Huddinge kommun: \"En fasadändring innebär att en byggnad byter kulör, fasadbeklädnad eller taktäckningsmaterial.\" \"I de flesta fall får du numera göra fasadändringar utan bygglov på ditt småhus. Bor du i ett område eller byggnad som har särskilda kulturmiljövärden måste du dock söka bygglov.\"",
    kalla: { titel: "Huddinge kommun, För dig som småhusägare", url: "https://www.huddinge.se/bostad-och-miljo/bygglov/smahusagare", datum: "Uppdaterad: 12 mars 2026" },
  },
  "rimbo": {
    namn: "Rimbo",
    prep: "i",
    tjanster: komboRader("Rimbo", "rimbo", "i"),
    jobb: "tre",
    hus: "Husen i Rimbo är småhus och flerbostadshus. Den första stadsplanen kom under 1920-talet, med villor i trädgårdsstadens anda, och husen är mest från 1970- och 1980-talen.",
    bygglov: null,
    kalla: null,
  },
  "hallstavik": {
    namn: "Hallstavik",
    prep: "i",
    tjanster: komboRader("Hallstavik", "hallstavik", "i"),
    jobb: "tre",
    hus: "Husen i Hallstavik är villor och flerbostadshus. Tätorten är mest från 1950- och 1960-talen, och delar är från sekelskiftet 1900 till 1920-talet.",
    bygglov: null,
    kalla: null,
  },
};

export const SALJSIDA_SLUGS = Object.keys(ORTER);

const rotStycke = (namn: string, prep: string): string =>
  `Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden för takbyte och takrenovering ${prep} ${namn}, högst 50 000 kr per person och år, om du äger bostaden och har utrymme kvar. Hur stort avdraget blir avgör Skatteverket.`;

/** Riktpriserna med hängrännorna i samma stycke, och ROT-förbehållet (R2) direkt efter. Beloppen kommer ur prices.ts. */
const prisStycke = (): string =>
  `Som riktpris, efter ROT-avdrag och inkl. moms: betongpannor ${beloppLopande("Betongpannetak")}, TP20-plåt ${beloppLopande("TP20 plåttak")}, lertegel och pannplåt ${beloppLopande("Lertegeltak")}, dubbelfalsat plåttak ${beloppLopande("Dubbelfalsat plåttak")}. Hängrännor med stuprör, komplett: ${beloppLopande("Takavvattning (hängrännor)")}. ${ROT_FORBEHALL}`;

const jobbSektion = (o: OrtUppgifter): SaljSektion =>
  o.jobb === "norrtalje"
    ? { id: "jobb", rubrik: `Tre tak vi har bytt i ${o.namn} kommun`, block: [NORRTALJE_JOBB] }
    : { id: "jobb", rubrik: "Jobb vi har gjort", block: [{ typ: "p", text: o.jobb === "tre" ? J1_TRE : J1_SKARGARD }] };

/** E1 (seo-experiment-logg.md): på Norrtäljesidan kommer referensjobben direkt efter toppen. Övriga säljsidor (kontrollen Vallentuna m.fl.) har byggordningen kvar. */
const jobbForst = (o: OrtUppgifter, sektioner: SaljSektion[]): SaljSektion[] =>
  o.jobb === "norrtalje" ? [...sektioner.filter((s) => s.id === "jobb"), ...sektioner.filter((s) => s.id !== "jobb")] : sektioner;

export const saljsidaFor = (slug: string): Saljsida | null => {
  const o = ORTER[slug];
  if (!o) return null;
  const hus: SaljBlock[] = [{ typ: "p", text: o.hus }];
  if (o.bygglov) hus.push({ typ: "p", text: o.bygglov });
  if (o.kalla) hus.push({ typ: "kalla", ...o.kalla });
  return {
    slug,
    namn: o.namn,
    prep: o.prep,
    // Utan B2 ("Vi tar uppdrag i Roslagen och Storstockholm", väntar på Marknadschefens ord) och utan K2 (står i steg 1 i processen), byggordningen D1 och rad 3
    topp: [
      "Takfirma med bas i Norrtälje.",
      "Vi gör takbyte, takomläggning, takrenovering, takreparation och hängrännor. Det första steget är en kostnadsfri takkontroll utan förpliktelser.",
    ],
    kontakt: "Ring 070-154 36 39 · Vi svarar inom 24 timmar.",
    lankrad: o.lankrad ?? null,
    sektioner: jobbForst(o, [
      {
        id: "tjanster",
        rubrik: `Det här gör vi ${o.prep} ${o.namn}`,
        block: [
          { typ: "ul", rader: [...o.tjanster, ...TJANSTER_GEMENSAMMA] },
          { typ: "p", text: "Material vi lägger: betongpannor, lertegel, TP20-plåt, pannplåt, dubbelfalsad plåt (bandtäckning) och papptak." },
        ],
      },
      {
        id: "sa-gar-det-till",
        rubrik: "Så går det till",
        block: [
          {
            typ: "ol",
            rader: [
              "**Kostnadsfri takkontroll utan förpliktelser.** En av våra säljare tittar på taket på plats, det tar ungefär 1–2 timmar. Du betalar inget och binder dig inte.",
              "**Rapport och offert.** Efter takkontrollen får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris.",
              "**Fast pris i offerten.** Tillägg bara efter ditt godkännande.",
              "**Arbetet.** Arbetet utförs av egen personal och underentreprenörer. Vi har F-skatt och ansvarsförsäkring. Vi har BAS-P och BAS-U, byggarbetsmiljösamordnare för planering och utförande. En kontaktperson hela vägen, från takkontroll till färdigt tak.",
            ],
          },
        ],
      },
      {
        id: "pris",
        rubrik: "Pris",
        block: [
          { typ: "p", text: prisStycke() },
          { typ: "p", text: PRICE_FACTORS_TEXT },
          { typ: "p", text: "Alla riktpriser finns på [prissidan](/priser)." },
          { typ: "p", text: rotStycke(o.namn, o.prep) },
        ],
      },
      { id: "garanti", rubrik: "Garanti", block: [{ typ: "p", text: SALJSIDA_GARANTI }] },
      jobbSektion(o),
      // Avsnitt 8 (omdömen) byggs inte: bandet "Omdömen på Google" längst ned räcker (Marknadschefens grindsvar 411, F3)
      { id: "hus-bygglov", rubrik: o.bygglov ? `Husen ${o.prep} ${o.namn} och bygglov` : `Husen ${o.prep} ${o.namn}`, block: hus },
    ]),
  };
};
