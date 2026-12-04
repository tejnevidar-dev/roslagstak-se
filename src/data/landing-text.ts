/**
 * Landningssidornas (ServiceLandingPage.tsx: /takkontroll, /takreparation m.fl.) och formulärets fasta texter, delade med
 * scripts/prerender-content.ts (statisk HTML) så att besökaren och sökmotorn får samma ord (AD2). Ändra texten här.
 */

export const landingTrust = (_slug: string): string[] => [
  "20 års utförandegaranti",
  "Fast pris efter takkontroll",
  "Arbete enligt AMA",
  "Svar inom 24 timmar",
];

export const LANDING_TEXT = {
  takkontrollNote: "En kontaktperson · Fast pris · Utan förpliktelser",
  faqIntro: "Pris, garanti, ROT och hur det går till.",
  relatedHeading: "Läs vidare",
};

/** Raden under formulärets rubrik (LeadForm.tsx). */
export const LEAD_FORM_SUBTITLE = "Svar inom 24 timmar. Utan förpliktelser.";
