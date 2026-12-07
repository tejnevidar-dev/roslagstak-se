// Företaget bakom varumärket RoslagsTak, på ETT ställe (Vidar 2026-12-07: bolagsnamnet ska inte stå utåt i löptexten,
// bara på en kontrollsida, Impressum, nådd från ett litet hörn i sidfoten). Vid namnbytet till RSTK AB ändras bara här.
// Uppgifterna är desamma som redan står på /cookies (CookiesPage.tsx).
export const BOLAG = {
  namn: "VT6 Invest AB",
  orgnr: "559539-3595",
  adress: "Stångholmsbacken 77, 127 40 Skärholmen",
  epost: "vidar@roslagstak.se",
  telefon: "070-154 36 39",
  telefonHref: "tel:0701543639",
} as const;

export const IMPRESSUM = {
  title: "Impressum",
  description: "Uppgifter om företaget som driver RoslagsTak.",
  intro: `RoslagsTak är ett varumärke som drivs av ${BOLAG.namn}.`,
};
