import { beloppLopande, withRotForbehall } from "./prices";

/** Frågor och svar på startsidan och /offert (components/FAQ.tsx). Egen modul så att den statiska HTML:en kan använda samma text. */
export const homeFaqs = [
  {
    question: "Vad kostar ett takbyte i Roslagen?",
    answer: withRotForbehall(
      `Som riktpris, efter ROT-avdrag och inkl. moms: betongpannor och TP20-plåt ${beloppLopande("TP20 plåttak")}, lertegel och pannplåt ${beloppLopande("Lertegeltak")}, dubbelfalsat plåttak ${beloppLopande("Dubbelfalsat plåttak")}. Exakt pris beror på takets storlek, lutning och underlagets skick. Du får ett fast pris i offerten efter en kostnadsfri takkontroll.`,
    ),
  },
  {
    question: "Vad ingår i priset för ett takbyte?",
    answer:
      "Byggställning, rivning av det gamla taket och bortforsling till deponi, kontroll av råsponten, nytt underlagstak, ny läkt och ny taktäckning ingår normalt. Plåtdetaljer, skorstensbeslag, genomföringar, hängrännor och taksäkerhet beror på ditt tak och står med pris i offerten. Byte av skadad råspont och dolda skador görs bara efter ditt godkännande, med foton och ett skriftligt pris.",
  },
  {
    question: "Lägger ni tak på öar i skärgården?",
    answer: "Ja. På Blidö och Singö har vi gjort kompletta takbyten, se Projekt. Till öar med vägfärja eller bro, som Blidö, Yxlan, Ljusterö och Singö, kör vi material och ställning som på fastlandet. Har ditt hus ingen bilväg: berätta var det ligger när du hör av dig, så går vi igenom hur en takkontroll kan ordnas.",
  },
  {
    question: "Vilka taktyper erbjuder ni?",
    answer: "Vi arbetar med TP20 plåttak, dubbelfalsat plåttak (bandtäckning), pannplåttak, betongpannetak, lertegeltak och papptak. Vi hjälper dig välja rätt material baserat på ditt hus och din budget.",
  },
  {
    question: "Hur lång garanti ger ni på takarbeten?",
    answer: "Det finns tre skydd, och de gäller var för sig. Vår garanti: vi lämnar 10 års utförandegaranti på det arbete vi utför, räknat från slutgenomgången. Blir arbetet sämre under de 10 åren räknas det som ett fel, om inte vi kan visa att det beror på till exempel en olyckshändelse eller bristande underhåll. Tillverkarens garanti: vid takbyte och takomläggning lägger vi som standard underlagstak från MATAKI (Haloten PRO eller Haloten STEEL), med 30 års produktgaranti från tillverkaren på MATAKI:s villkor. Den garantin gäller produkten och lämnas av MATAKI, inte av oss. Önskar du ett annat underlagstak står garantin för det i offerten. Lagen: konsumenttjänstlagen gäller alltid, oavsett garantier. Upptäcker du ett fel ska du reklamera inom skälig tid, och inom två månader är alltid i tid. För arbete på en byggnad kan du reklamera senast 10 år efter att arbetet blev klart.",
  },
  {
    question: "Kan jag använda ROT-avdrag för takbyte?",
    answer: "Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden, högst 50 000 kr per person och år, om du äger bostaden och har utrymme kvar. Har du rätt till ROT-avdrag drar vi av det på fakturan och begär utbetalningen från Skatteverket.",
  },
  {
    question: "Hur betalar jag?",
    answer: "Du betalar mot faktura inom 10 dagar, om inget annat står i offerten. Vi fakturerar när arbetet är klart, eller enligt den betalningsplan som står i offerten. Har du rätt till ROT-avdrag drar vi av det direkt på fakturan, så att du bara betalar arbetskostnaden minus avdraget, plus material och övriga kostnader. Betala aldrig kontant eller till en säljare.",
  },
  {
    question: "Hur snabbt får jag svar på min förfrågan?",
    answer: "Vi svarar inom 24 timmar. Därefter bokar vi en kostnadsfri takkontroll. När arbetet görs bestämmer vi tillsammans med dig.",
  },
  {
    question: "Utför ni takkontroll?",
    answer: "Ja, vi erbjuder en kostnadsfri takkontroll. En av våra säljare tittar på taket på plats, ungefär 1–2 timmar, bland annat på takmaterial, plåtdetaljer och avvattning, och på vinden när den går att komma åt. Efteråt får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris – kostnadsfritt och utan förpliktelser.",
  },
  {
    question: "Vilka områden i Roslagen täcker ni?",
    answer: "Vi tar uppdrag i Roslagen och Storstockholm. Alla orter finns på sidan Områden.",
  },
  {
    question: "Kan ni riva eternittak med asbest?",
    answer: "Nej. Vi river inte asbest och har inget tillstånd för det. Vi samordnar med en behörig saneringsfirma, som river det gamla taket. Vi lägger det nya. Boka en kostnadsfri takkontroll så går vi igenom ditt tak.",
  },
];
