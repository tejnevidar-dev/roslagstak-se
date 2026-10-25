/**
 * P1-6 (förberedd, hålls, väntar på Vidars åtgärdsplan): konsolidering enligt seo-audit/06 P1-6 och Marknadschefens besked 2026-10-25.
 *  - takomläggning-X pekas om med 301 till takbyte-X (20 orter; /takomlaggning-stockholm (379 visningar, 4 klick) och /takomlaggning-norrtalje (sidfot, startsida, "Norrtälje först") lämnas utanför, Marknadschefen 2026-10-25),
 *  - innerstadens 14 flerbostadsområden pekas om till /taklaggare-stockholm (de fick 11 visningar sammanlagt, alla på Gröndal),
 *  - Mälardalens sex orter utanför Vidars område avindexeras (noindex, follow; raderna som pekade på dem pekar på /omraden/malardalen).
 * Samma listor används av src/test (provens undantag) och scripts. Bara relativa importer.
 */
export const P16_TAKOMLAGGNING: readonly string[] = [
  "rimbo", "hallstavik", "akersberga", "vallentuna", "taby", "solna", "sundbyberg", "danderyd", "sollentuna", "lidingo",
  "nacka", "varmdo", "tyreso", "haninge", "ekero", "jarfalla", "huddinge", "enskede", "salem", "sodertalje",
];
export const P16_INNERSTAD: readonly string[] = [
  "sodermalm", "ostermalm", "kungsholmen", "vasastan", "hammarby-sjostad", "liljeholmen", "arsta", "grondal", "aspudden", "abrahamsberg", "blackeberg", "kista", "akalla", "tensta",
];
export const P16_MALARDALEN: readonly string[] = ["vasteras", "strangnas", "mariefred", "eskilstuna", "enkoping", "nykoping"];

/** Adresserna som P1-6 pekar om: /takomlaggning-<ort> → /takbyte-<ort>, /taklaggare-<stadsdel> → /taklaggare-stockholm. */
export const p16Mal = (path: string): string | null => {
  const t = /^\/takomlaggning-([a-z0-9-]+)$/.exec(path);
  if (t && P16_TAKOMLAGGNING.includes(t[1])) return `/takbyte-${t[1]}`;
  const i = /^\/taklaggare-([a-z0-9-]+)$/.exec(path);
  if (i && P16_INNERSTAD.includes(i[1])) return "/taklaggare-stockholm";
  return null;
};
