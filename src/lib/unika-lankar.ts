/**
 * En rad per mål i länklistor: samma adress (utan avslutande snedstreck och #ankare) visas bara en gång, första etiketten gäller.
 * Förut kunde t.ex. /takbyte-akersberga visa "Takläggare i Åkersberga" två gånger, eftersom sidans fasta länk och briefens
 * egen länklista pekade på samma ortssida. Serverns HTML deduplicerar redan på href (generate-static-heads.mjs).
 */
export const unikaPaHref = <T,>(lankar: readonly T[], href: (l: T) => string): T[] => {
  const sedda = new Set<string>();
  return lankar.filter((l) => {
    const nyckel = href(l).split("#")[0].replace(/\/+$/, "") || "/";
    if (sedda.has(nyckel)) return false;
    sedda.add(nyckel);
    return true;
  });
};
