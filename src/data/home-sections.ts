/**
 * Texten i startsidans hero och tjänsteavsnitt (Hero, Services-rubriken).
 * Egen modul så att React-komponenterna och den statiska HTML:en (scripts/prerender-content.ts) använder exakt samma
 * strängar. Orden får bara ändras här. Paritetstestet src/test/home-static-parity.test.ts kontrollerar båda sidorna.
 *
 * Förädling 2026-12-03: etiketten över H1, förtroenderaden (TrustBar) och snabbvalen (QuickAccess) är borttagna. De
 * upprepade det heron redan säger. Fast pris, garantin och den kostnadsfria takkontrollen står i heron.
 */
import { GARANTI_RENOVERING_CHIP } from "./guarantee";

export const HOME_HERO = {
  text: "Vi byter, renoverar och reparerar tak på villor, fritidshus och i bostadsrättsföreningar i Roslagen och Storstockholm, från vår bas i Norrtälje. Först gör vi en kostnadsfri takkontroll, sedan får du ett fast pris i offerten.",
  chips: ["10 års utförandegaranti", GARANTI_RENOVERING_CHIP, "Fast pris, tillägg bara efter ditt godkännande", "Fackmässigt arbete enligt tillverkarnas anvisningar", "Svar inom 24 timmar"],
  /** Orter som nämns i heron, med länk till alla områden. */
  areas: ["Norrtälje", "Vaxholm", "Ljusterö", "Blidö", "Väddö"],
  areasLink: "Alla områden vi arbetar i",
};

/** Meningen före områdeslänken i heron. */
export const homeHeroAreasText = () =>
  `Vi tar uppdrag i bland annat ${HOME_HERO.areas.slice(0, -1).join(", ")} och ${HOME_HERO.areas[HOME_HERO.areas.length - 1]}.`;

export const HOME_SERVICES_INTRO = {
  heading: "Våra tjänster",
  text: "Villa, radhus, fritidshus eller bostadsrättsförening. Du har samma kontaktperson från takkontrollen till färdigt tak.",
};
