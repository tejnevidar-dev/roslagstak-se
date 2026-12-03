/**
 * Fasta texter på tjänst × ort- och material × ort-sidorna (ServiceLocationPage.tsx): delas av sidan (React) och av
 * scripts/prerender-content.ts (statisk HTML), så att besökaren och sökmotorn får samma ord (AG1, paket 20). Ändra texten här.
 */

export const SERVICE_LOCATION_TEXT = {
  relatedHeading: (prep: string, locationName: string) => `Relaterade tjänster ${prep} ${locationName}`,
  asideHeading: "Kostnadsfri takkontroll",
  asideText: (serviceName: string, prep: string, locationName: string) =>
    `Boka en kostnadsfri takkontroll för ${serviceName.toLowerCase()} ${prep} ${locationName}. Vi svarar inom 24 timmar.`,
  /* "Varför RoslagsTak?" med fyra löften är borttagen 2026-12-03 (CD-granskning): löftena står redan i sidans faktarad. */
  nearbyHeading: (serviceName: string) => `${serviceName} i närheten`,
  allLocationsHeading: (serviceName: string) => `${serviceName} på fler orter`,
};
