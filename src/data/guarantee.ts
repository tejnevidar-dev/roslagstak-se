/**
 * Garantimeningar. Vidar 2026-12-04: "30 års garanti från MATAKI ska vi ta bort" (kräver certifierad MATAKI-takläggare, det är vi inte).
 * Sajten nämner därför bara vår egen garanti: 10 års utförandegaranti. Ingen produktgaranti, ingen tätskiktsgaranti och inget
 * "30 år" i garantisammanhang. Tidigare lydelse (Juristen 2026-10-25) ligger i git-historiken.
 * GARANTI_RENOVERING behålls som namn för att inte röra alla anropare; texten är densamma som GARANTI_UTFORANDE.
 */
export const GARANTI_RENOVERING = "Vi lämnar 10 års utförandegaranti på det arbete vi utför.";

/** Bara utförandegaranti, för arbeten som inte lägger nytt tätskikt (t.ex. montering av taksäkerhet, juristens T1). */
export const GARANTI_UTFORANDE = "Vi lämnar 10 års utförandegaranti på det arbete vi utför.";

/** Garantirutan på eternitsidan (juristen 2026-10-03): garantierna gäller vårt arbete, inte saneringen. */
export const GARANTI_ETERNIT =
  "Vi lämnar 10 års garanti på utförandet av det nya taket. Saneringen utförs av saneringsfirman.";

/** Tjänste-slugs i /tjanster/<slug> som bara får utförandegarantin. */
export const NO_TATSKIKT_SERVICE_SLUGS: readonly string[] = ["taksakerhet", "takavvattning"];

/** Tjänster som inte har någon garanti att nämna (en takkontroll har ingen garanti). Varken garantirutan eller chipsen visas. */
export const NO_GARANTI_SERVICE_SLUGS: readonly string[] = ["takinspektion"];

/** Äldre lista (chipet om produktgarantin är borttaget överallt 2026-12-04). */
export const NO_TATSKIKT_CHIP_SERVICE_SLUGS: readonly string[] = ["takrenovering", "takkupor", "takomlaggning"];

/** Tjänste-slugs i /tjanster/<slug> som handlar om renovering, reparation eller hängrännor. */
export const RENOVERING_SERVICE_SLUGS: readonly string[] = ["takrenovering", "takavvattning", "platarbeten"];

/** Landningssidor (/takreparation, /akut-lackage, /hangrannor) som handlar om reparation och hängrännor. */
export const RENOVERING_LANDING_SLUGS: readonly string[] = ["takreparation", "akut-lackage", "hangrannor", "platslagare"];
