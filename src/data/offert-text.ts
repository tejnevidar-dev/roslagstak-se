/**
 * /offerts texter (QuotePage.tsx, QuoteConfigurator.tsx, FreeConsultation.tsx): delas av sidan (React) och av
 * scripts/prerender-content.ts (statisk HTML), så att besökaren och sökmotorn får samma ord (AD3). Ändra texten här.
 * Sidans H1 ("Få pris på ditt takprojekt") ligger kvar i QuotePage.tsx och rörs inte.
 */
export const QUOTE_PAGE = {
  eyebrow: "Offert",
  text: "Beskriv ditt tak i några steg, så svarar vi inom 24 timmar. Du kan också be oss ringa upp och boka en kostnadsfri takkontroll.",
  relatedTitle: "Läs vidare innan du bestämmer dig",
};

/** Konfiguratorns rubrikdel och förvalda läge ("Konfigurera själv"); rådgivningsflikens texter visas först efter ett klick. */
export const QUOTE_CONFIG = {
  heading: "Hur vill du ha hjälp?",
  intro: "Beskriv taket själv, eller bli kontaktad av en av våra säljare.",
  bannerTitle: "Beskriv ditt tak",
  bannerText: "Fyll i dina takval nedan och lämna dina uppgifter. Det kostar inget och förpliktar inte till något.",
  finePrintConfigure: "Helt kostnadsfritt. Vi svarar inom 24 timmar.",
  finePrintConsultation: "Helt kostnadsfritt. Vi svarar inom 24 timmar från att formuläret skickas in.",
  privacy: "Vi sparar dina uppgifter för att kunna kontakta dig om din förfrågan. Läs mer i vår",
  privacyLink: "integritetsinformation",
};

export const FREE_CONSULT = {
  heading: "Hjälp att välja taktyp",
  text: "Ring oss eller skicka en förfrågan, så går vi igenom vilken taktyp som passar ditt hus, på ön eller på fastlandet.",
  items: [
    { no: "01", title: "Ring direkt", text: "", href: "tel:+46701543639", cta: "Ring" },
    { no: "02", title: "Skriv till oss", text: "Skicka ett meddelande. Vi svarar inom 24 timmar.", href: "#kontakt", cta: "Skicka meddelande" },
    { no: "03", title: "Inga förpliktelser", text: "Takkontrollen är kostnadsfri. Du bestämmer själv om och när något ska göras.", href: "#offert", cta: "Räkna på ditt tak" },
  ],
};
