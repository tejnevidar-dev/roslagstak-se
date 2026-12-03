/**
 * Startsidans kommersiella avsnitt (uppdraget "Trust, credibility & commercial development", Vidar 2026-12-03):
 * vad som ingår i ett takbyte, riktpriser, arbetsgången i sex steg och garantierna hållna isär.
 * Texterna delas av HomeErbjudande.tsx (React) och scripts/prerender-content.ts (statisk HTML).
 *
 * Varje mening är belagd. Källorna står vid varje block. Inget här är ett nytt villkor, en ny period eller ett nytt pris:
 * priserna kommer ur prices.ts (redan publicerade), garantimeningarna ur guarantee.ts (Juristens lydelse).
 * Sådant som kräver Vidars ja (prisexempel, garantinamn, tidsfrister vid reklamation, uppföljningssamtal) står INTE här
 * utan i ledning/marknad/redesign/fortroende/beslutslista.md.
 */
import { GARANTI_UTFORANDE } from "./guarantee";
import { priceData, STALLNING_MENING } from "./prices";
import { RIKTPRIS_FRISKRIVNING } from "./riktpris";

/* ── Vad ingår i ett takbyte ──────────────────────────────────────────────
   Källor: CRM:s egenkontrollmall "Takarbete" (crm/src/lib/self-check-templates.ts: råspont, underlagspapp, ströläkt, bärläkt),
   UE-arbetsordern (crm/src/lib/offer-extract/work-moments.ts: rivning och hantering av befintligt takmaterial till deponi),
   beslut.md 2026-09-29 P2 (standardställning ingår), meningen om underlag, infästning och plåtdetaljer (paket 93-låst, flyttad hit från kärnvärdet "Hantverk enligt AMA"), guarantee.ts (MATAKI Haloten PRO/STEEL som standard),
   offer-villkor.ts (dolda skador: foton och skriftligt pris före, Juristens lydelse ordagrant), prices.ts (tillval). */
/** Samma tre lägen på /priser (Vidar 2026-12-03 punkt 18–20). Säger inget om vad riktpriserna innehåller utöver PRICE_NOTE:
    om ställning och deponi ingår i ett visst exempel är Vidars fråga (prisexemplet), inte den här texten. */
export const PRISER_INGAR = {
  heading: "Vad ingår i ett takbyte",
  intro:
    "Offerten listar varje moment för ditt tak och vad det kostar. Så här går gränsen mellan det som normalt ingår, det som beror på taket och det som är tillägg.",
};

export const HOME_INGAR = {
  heading: "Vad ingår i ett takbyte",
  intro:
    "Offerten listar varje moment för just ditt tak och vad det kostar. Det är i underlaget, infästningen och plåtdetaljerna som ett tak avgörs. Här går gränsen mellan det som normalt ingår, det som beror på taket och det som är tillägg.",
  columns: [
    {
      title: "Ingår normalt",
      items: [
        "Byggställning",
        "Rivning av det gamla taket och bortforsling till deponi",
        "Kontroll av råsponten",
        "Nytt underlagstak, som standard Haloten PRO eller Haloten STEEL",
        "Ny ströläkt och bärläkt",
        "Ny taktäckning i det material du väljer",
      ],
    },
    {
      title: "Beror på ditt tak",
      items: [
        "Plåtdetaljer: fotplåt, vindskiveplåt, ränndalar och beslag",
        "Skorstensbeslag och genomföringar",
        "Hängrännor och stuprör",
        "Taksäkerhet: takstege, gångbrygga och snörasskydd",
        "Ställning utöver standard, till exempel på brant tak eller hus i flera plan",
      ],
      note: "Det som behövs på ditt tak står i offerten, med pris.",
    },
    {
      title: "Tillägg, bara efter ditt ja",
      items: ["Byte av skadad råspont", "Dolda skador som syns först när det gamla taket är borta"],
      note: "Upptäcker vi dolda skador, till exempel röta i läkt eller råspont, visar vi dig foton och ett skriftligt pris innan något görs. Tilläggsarbete utförs bara efter ditt godkännande.",
    },
  ],
} as const;

/* ── Vad kostar det ───────────────────────────────────────────────────────
   Riktpriserna är exakt de som står på /priser (prices.ts), med Juristens förbehåll (RIKTPRIS_FRISKRIVNING). */
export const HOME_PRIS = {
  heading: "Riktpriser för takbyte",
  intro: "Per kvadratmeter takyta, efter ROT-avdrag och inkl. moms. Ditt fasta pris står i offerten efter takkontrollen.",
  rows: priceData
    .filter((c) => c.category === "Panntak" || c.category === "Plåttak")
    .flatMap((c) => c.items)
    .map((i) => ({ name: i.name, price: i.priceRange.replace(/\s*\(efter ROT, inkl\. moms\)/, ""), description: i.description })),
  note: RIKTPRIS_FRISKRIVNING,
  link: "Alla priser, tillval och hur ROT-avdraget fungerar",
} as const;

/* ── Så går ett takbyte till ──────────────────────────────────────────────
   Källor per steg:
   1. home-about.ts (svar inom 24 h, säljare på plats ca 1–2 h, kostnadsfritt, rapport om takets skick, bokningstiderna ur de tidigare kärnvärdena).
   2. offer-villkor.ts (offerten gäller 30 dagar, digital signering), prices.ts (fast pris, ROT dras på fakturan).
   3. crm/src/lib/arbetsmiljoplan.ts (kunden informeras om tider, avspärrning och var container och ställning står).
   4. offer-villkor.ts (dolda skador), self-check-templates.ts (råspont, underlag, läkt), "Ingår normalt" ovan.
   5. UE-ramavtalet 4.1 (tillverkarens monteringsanvisningar) och UE-regeln om väderskydd. Vidar 2026-12-03 punkt 10: sajten får
      förklara väderplanering och hur öppnade delar skyddas, men inga absoluta täthetslöften.
   6. home-about.ts (ROT på fakturan, samma kontaktperson). Slutgenomgången: Vidar 2026-12-03 punkt 3 (standard vid alla
      takbyten) och samma ord som tjänstesidorna och process-FAQ:n redan använder.
   Vidar 2026-12-03 punkt 4 och 11: egenkontroll till varje kund och uppföljningssamtal är beslutade men
   inte införda. De får INTE stå här som rutin förrän de finns i CRM och används. Texten som läggs till då står i
   ledning/marknad/redesign/fortroende/texter-efter-inforande.md. AMA påstås inte här (punkt 13). */
export const HOME_PROCESS = {
  heading: "Så går ett takbyte till",
  intro: "Samma kontaktperson följer dig genom alla sex stegen.",
  steps: [
    {
      title: "Kontakt och takkontroll",
      text: "Du hör av dig via formuläret eller telefon och får svar inom 24 timmar. En av våra säljare tittar på taket på plats, ungefär 1–2 timmar. Takkontrollen är kostnadsfri, och du får en rapport om takets skick. Den kan bokas måndag–fredag 07–20 och lördag–söndag 09–19.",
    },
    {
      title: "Offert och omfattning",
      text: "Offerten listar momenten, materialet och ett fast pris. Har du rätt till ROT-avdrag står det i offerten. Offerten gäller i 30 dagar, och du godkänner den genom att signera digitalt.",
    },
    {
      title: "Planering",
      text: "Vi bestämmer startdag tillsammans och går igenom arbetstiderna, var ställning och container ska stå och hur området runt huset spärras av.",
    },
    {
      title: "Rivning och underlag",
      text: "Ställningen sätts upp och det gamla taket rivs. Vi går igenom råsponten och lägger nytt underlagstak och ny läkt. Hittar vi dolda skador får du foton och ett skriftligt pris innan något görs.",
    },
    {
      title: "Nytt tak och plåt",
      text: "Taktäckningen och plåtdetaljerna läggs enligt tillverkarnas monteringsanvisningar. Vi planerar arbetet efter väderprognosen, och delar av taket som står öppna skyddas med täckning när vi inte arbetar.",
    },
    {
      title: "Avslut och faktura",
      text: "När taket är klart går vi igenom det tillsammans med dig, och du får slutfakturan, där ROT-avdraget redan är draget. Märker du något efteråt hör du av dig till samma kontaktperson.",
    },
  ],
} as const;

/* ── Garantier och ansvar ─────────────────────────────────────────────────
   Fyra saker hålls isär (briefen punkt 8):
   - vår garanti: GARANTI_UTFORANDE (guarantee.ts, Juristen 2026-10-25)
   - tillverkarens: samma innehåll som GARANTI_RENOVERING (30 år, underlagstaket, MATAKI:s villkor, aldrig "tätskiktsgaranti"), omformulerad
     så att startsidan håller sig till en lång och en kort MATAKI-form (sats2-efter-stoppet: kortformen i heron, långformen i FAQ).
     Ordalydelsen ska läsas av Juristen före publicering (beslutslistan).
   - lagen: ledning/jurist/reklamationsrutin-kund.md avsnitt 1, KtjL 17 § (markerad ✅ kontrollerad mot lagtexten)
   - försäkring: beslut.md (F-skatt, ansvarsförsäkring, BAS-U/BAS-P), samma ord som /om-oss
   "Om något blir fel": svar inom 24 h är belagt (reklamationsrutinen steg 2). Besiktning inom 7 dagar och ARN är INTE med (beslutslistan). */
export const HOME_GARANTI = {
  heading: "Garantier och ansvar",
  intro: "Fyra olika saker skyddar dig, och de är inte samma sak. Så här skiljer de sig åt.",
  items: [
    { title: "Vår garanti på arbetet", text: GARANTI_UTFORANDE },
    {
      title: "Tillverkarens garanti på underlagstaket",
      text: "Vid takbyte och takomläggning lägger vi som standard Haloten PRO eller Haloten STEEL från MATAKI som underlagstak. Tillverkaren lämnar 30 års produktgaranti på underlagstaket, på MATAKI:s villkor.",
    },
    {
      title: "Din rätt enligt lag",
      text: "Konsumenttjänstlagen gäller alltid, oavsett garanti. Vid arbete på en byggnad kan du reklamera fel i upp till 10 år efter att arbetet blev klart. Två månader efter att du märkte felet är alltid i tid.",
    },
    {
      title: "F-skatt och försäkring",
      text: "Vi har F-skatt och ansvarsförsäkring. Vi har BAS-P och BAS-U, byggarbetsmiljösamordnare för planering och utförande.",
    },
  ],
  felHeading: "Om något blir fel",
  felText:
    "Hör av dig till din kontaktperson och beskriv vad du ser, gärna med foton. Du får svar inom 24 timmar, och vi kommer ut och tittar. Är det ett fel som garantin täcker åtgärdar vi det.",
} as const;

/** Ställningsmeningen återanvänds av testerna för att se att priset och "ingår"-listan inte säger emot varandra. */
export const HOME_INGAR_STALLNING = STALLNING_MENING;
