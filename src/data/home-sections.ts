/**
 * Texten i startsidans hero och tjänsteavsnitt (Hero, Services-rubriken).
 * Egen modul så att React-komponenterna och den statiska HTML:en (scripts/prerender-content.ts) använder exakt samma
 * strängar. Orden får bara ändras här. Paritetstestet src/test/home-static-parity.test.ts kontrollerar båda sidorna.
 *
 * Förädling 2026-12-03: etiketten över H1, förtroenderaden (TrustBar) och snabbvalen (QuickAccess) är borttagna. De
 * upprepade det heron redan säger. Fast pris, garantin och den kostnadsfria takkontrollen står i heron.
 */

export const HOME_HERO = {
  text: "Vi byter, renoverar och reparerar tak på villor, fritidshus och i bostadsrättsföreningar i Storstockholm och Roslagen. Först gör vi en kostnadsfri takkontroll, sedan får du ett fast pris i offerten.",
  /** Våra ledord (Vidar 2026-12-04: ansvar, kommunikation, kompetens, respekt): ersätter faktalistan. Varje rad får bara lova det som redan är belagt på sajten. */
  ledordRubrik: "Våra ledord",
  ledord: [
    { ord: "Ansvar", text: "20 års garanti på det arbete vi utför." },
    { ord: "Kommunikation", text: "Svar inom 24 timmar och ett fast pris i offerten." },
    { ord: "Kompetens", text: "Fackmässigt arbete enligt tillverkarnas anvisningar." },
    { ord: "Respekt", text: "Det är ditt hem. Tillägg görs bara efter ditt godkännande." },
  ],
  /** Orter som nämns i heron, med länk till alla områden. */
  areas: ["Stockholm", "Täby", "Lidingö", "Åkersberga", "Vaxholm", "Norrtälje"],
  areasLink: "Alla områden vi arbetar i",
};

/** Meningen före områdeslänken i heron. */
export const homeHeroAreasText = () =>
  `Vi tar uppdrag i bland annat ${HOME_HERO.areas.slice(0, -1).join(", ")} och ${HOME_HERO.areas[HOME_HERO.areas.length - 1]}.`;

export const HOME_SERVICES_INTRO = {
  heading: "Våra tjänster",
  text: "Villa, radhus, fritidshus eller bostadsrättsförening. Du har samma kontaktperson från takkontrollen till färdigt tak.",
};
