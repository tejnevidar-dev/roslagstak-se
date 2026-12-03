/**
 * Startsidans rad med leverantörer och samarbetspartners (Vidar 2026-12-02).
 * Placering efter referensjobben, som hos de konkurrenter som visar loggor (besttak, aj-tak): nedre delen av sidan, nära bevisen.
 *
 * Regel 5: raden visar VILKA vi köper material och tjänster av, inget annat. Inga ord om certifiering, auktorisation,
 * behörighet eller partnerskap med leverantörerna (gäller särskilt MATAKI). Loggorna länkas inte.
 * Loggfilerna är officiella och hämtade 2026-12-02 från varumärkenas egna webbplatser (källa per rad nedan).
 * XL-Bygg visas bara i den gemensamma XL-Bygg/C24-loggan, inte som egen logga (Vidar 2026-12-02).
 */
export interface HomeLeverantor {
  namn: string;
  roll: string;
  src: string;
  bredd: number;
  hojd: number;
  /** Var filen kommer ifrån. Visas inte på sajten. */
  kalla: string;
}

export interface HomePartner {
  namn: string;
  beskrivning: string;
  url: string;
  /** false tills domänen svarar. Namnet visas då som text utan länk. */
  lankad: boolean;
}

export const HOME_LEVERANTORER: HomeLeverantor[] = [
  {
    namn: "Benders",
    roll: "Takpannor",
    src: "/loggor/benders.png",
    bredd: 360,
    hojd: 157,
    kalla: "benders.se/press, benders_logotyper.zip (Benders.CMYK.logo.jpg)",
  },
  {
    namn: "MATAKI",
    roll: "Underlagstak",
    src: "/loggor/mataki.svg",
    bredd: 247,
    hojd: 34,
    kalla: "mataki.se, sidhuvudets logotyp (Mataki logo 4-färg utan Payoff.svg)",
  },
  {
    namn: "Lindab",
    roll: "Plåt och takavvattning",
    src: "/loggor/lindab.svg",
    bredd: 147,
    hojd: 48,
    kalla: "lindab.se, sidhuvudets logotyp (logotype.svg)",
  },
  {
    namn: "XL-Bygg C24",
    roll: "Bygghandel",
    src: "/loggor/xl-bygg-c24.png",
    bredd: 480,
    hojd: 134,
    kalla: "c24bygg.se, xl_c24.png (gemensamma loggan, Vidar 2026-12-02)",
  },
  {
    namn: "PreZero",
    roll: "Avfallshantering",
    src: "/loggor/prezero.svg",
    bredd: 93,
    hojd: 36,
    kalla: "prezero.com/se, sidhuvudets logotyp (vit text bytt till mörk för ljus bakgrund)",
  },
];

/**
 * Juristen 2026-12-03 (fortroende-granskning-2026-12-03.md punkt 4) och Vidars beslut 22: inga loggor utan skriftligt
 * tillstånd från varumärket (webb, färg eller gråskala, placering). Tills tillstånd finns nämns materialen som ord i en
 * saklig lista. Bygghandel och avfall nämns inte här. HOME_LEVERANTORER ovan visas inte längre; filerna i public/loggor
 * ligger kvar (live-URL:er, radering kräver Vidars OK).
 */
export interface HomeMaterial {
  namn: string;
  vad: string;
}

export const HOME_MATERIAL: HomeMaterial[] = [
  { namn: "Benders", vad: "Takpannor" },
  { namn: "MATAKI", vad: "Underlagstak, som standard Haloten PRO eller Haloten STEEL" },
  { namn: "Lindab", vad: "Plåt och takavvattning" },
];

export const HOME_PARTNERS: HomePartner[] = [
  {
    namn: "Kompentra",
    beskrivning: "Digitala kurser för bygg, väg och transport",
    // Canonical är www (kompentra.se svarar 301 dit, kontrollerat 2026-12-02).
    url: "https://www.kompentra.se",
    lankad: true,
  },
  {
    namn: "StegMontören",
    beskrivning: "Montering av brandstegar och utrymningsstegar",
    // Domänen stavas med ö (stegmontören.se). Länken går till sajtens canonical, www-adressen i punycode, så att ingen omdirigering ligger emellan (kontrollerat 2026-12-02).
    url: "https://www.xn--stegmontren-yfb.se",
    lankad: true,
  },
];

export const HOME_PARTNERS_TEXT = {
  eyebrow: "Leverantörer",
  heading: "Material vi använder",
  partnersRubrik: "Samarbetspartners",
};
