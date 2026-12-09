/**
 * Build-time content model for the static prerender.
 *
 * The app is a client-rendered SPA, so crawlers that do not execute JS see an
 * empty <div id="root">. This module returns the *important* text for every
 * route (H1, intro, body paragraphs, key internal links) so the build can put
 * it straight into the initial HTML. React clears #root on mount, so the same
 * content is then rendered by the app itself — no duplication, no cloaking:
 * the prerendered text is the same text the visitor sees.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { ortSeoOverrides } from "../src/data/seo-overrides";
import { adLandingCopy, getAdLanding } from "../src/data/ad-landings";
import { bookingCopy } from "../src/data/ad-landings";
import { locations } from "../src/data/locations";
import { avindexeradeOrtsvagar, lankbarHref, ortAvindexerad, synligaOrter } from "../src/data/avindexerade-orter";
import { prioriteradeOrterFor } from "../src/data/sitemap-prioritet";
import { avindexeradeGuidevagar, synligaGuider } from "../src/data/avindexerade-guider";
import { generateServiceLocationFAQs } from "../src/data/location-faqs";
import { ATGARDER_RAD, ATGARDER_RUBRIK, problems, SAKERHETSRUTA } from "../src/data/problems";
import { materials, MATERIAL_PRIS_LANK } from "../src/data/materials";
import { MATERIAL_KORT_SVAR, MATERIAL_PRISAVSNITT, prisAvsnittForSpegel } from "../src/data/material-prices";
import { RIKTPRIS_MATERIAL, RIKTPRIS_TEXT, RIKTPRIS_TILLVAL, RIKTPRIS_FRISKRIVNING, TILLVAL_FRISKRIVNING, TILLVAL_MENING, riktprisRad, tillvalRad, RIKTPRIS_LANKTEXT } from "../src/data/riktpris";
import { MATERIAL_EXTRAS, SERVICE_EXTRAS } from "../src/data/page-extras";
import { projectTexts } from "../src/data/project-texts";
import { projektOrtLank } from "../src/data/project-lank";
import { regionTexts } from "../src/data/region-texts";
import { withRotForbehall, priceData, priceFaqs, PRICE_HERO_TEXT, PRICE_NOTE, PRICE_ROT_TITLE, PRICE_ROT_TEXT, PRICE_FACTORS_TITLE, PRICE_FACTORS_TEXT, PRISEXEMPEL_150 } from "../src/data/prices";
import { allServiceSlugs, generateCombos, COMBO_SERVICE_PAGE, comboDefaultTitle, comboDefaultH1 } from "../src/data/service-location-combos";
import { comboLink, mapOverrideLinks } from "../src/data/combo-links";
import { ortServiceNode, comboServiceNode } from "../src/lib/schema-service";
import { blogPosts } from "../src/data/blog-posts";
import { KARRIAR_ANSOKAN, KARRIAR_FORMER, KARRIAR_HERO, KARRIAR_INTRO, KARRIAR_SEO, KARRIAR_STEG, KARRIAR_TJANSTER, KARRIAR_UPPGIFTER, KARRIAR_UPPGIFTER_ANSVARIG, KARRIAR_VARFOR } from "../src/data/karriar";
import { BOLAG, IMPRESSUM } from "../src/data/bolag";
import { stripInlineMd, inlineMdLinks, isHeading } from "../src/lib/inline-md";
import { saljsidaFor, SALJSIDA_FORMULAR_TITEL, SALJSIDA_UTAN_TAKOMLAGGNINGSLANK, type Saljsida, type SaljBlock } from "../src/data/saljsidor";
import { buildBody, type BodyItem } from "../src/lib/body-items";
import { problemsForLocation, regionLinksForProblems, takkontrollLink } from "../src/data/problem-links";
import { hubLinksFor, REGION_EXTRA_LINKS } from "../src/data/hub-links";
import { brfNoindexVagar } from "../src/data/avindexerade-brf";
import {
  TAKTVATT_SIDA_FAQS as TAKTVATT_FAQS,
  TAKTVATT_SIDA_H1 as TAKTVATT_H1,
  TAKTVATT_SIDA_INTRO as TAKTVATT_INTRO,
  TAKTVATT_SIDA_META as TAKTVATT_META,
  TAKTVATT_SIDA_SECTIONS as TAKTVATT_SECTIONS,
  TAKTVATT_SIDA_TITLE as TAKTVATT_TITLE,
} from "../src/data/taktvatt-text";
import { relatedForPost } from "../src/data/blog-related";
import { relatedPosts, guidesForTitle } from "../src/data/related-posts";
import { buildBlogPostingSchema } from "../src/lib/blog-schema";
import { guideContent } from "../src/data/blog-cta";
import { generateLocationFAQs } from "../src/data/location-faqs";
import { egnaFaqFor } from "../src/data/location-egna-faq";
import { buildFaqSchema, SITE_URL as SCHEMA_SITE_URL } from "../src/lib/schema";
import { roofTypeFaqs } from "../src/data/roof-type-faqs";
import { eternitFaqs } from "../src/data/eternit-content";
import { homeFaqs } from "../src/data/home-faqs";
import { HOME_HERO, HOME_SERVICES_INTRO, homeHeroAreasText } from "../src/data/home-sections";
import { HOME_REFERENS, HOME_REFERENS_ORDER } from "../src/data/home-referens";
import { HOME_ABOUT_CAPTION, HOME_ABOUT_INTRO, HOME_ABOUT_P1, HOME_ABOUT_P2, homeAboutP3Text } from "../src/data/home-about";
import { HOME_INGAR, HOME_PRIS, HOME_PROCESS, HOME_GARANTI, PRISER_INGAR } from "../src/data/home-erbjudande";
import { HOME_SNABBKONTROLL } from "../src/data/home-snabbkontroll";
import { HOME_AREA_INTRO, HOME_AREA_PANEL, HOME_AREA_SEO_HEADING, HOME_AREA_SEO_PARAGRAPHS, homeAreaIntroText, homeAreaLinks, stripBold } from "../src/data/home-area";
import { HOME_GUIDES, HOME_GUIDES_COUNT, homeGuideReadTime } from "../src/data/home-guides";
import { locationIndex as homeLocationIndex } from "../src/data/location-index";
import { processFaqs } from "../src/data/process-faqs";
import { brfFaqs, brfFaqsFor } from "../src/data/brf-faqs";
import {
  BRF_BOENDE, BRF_ECONOMY, BRF_FACTS, BRF_FORM, BRF_HERO_CAPTION, BRF_INTRO, BRF_OFFER, BRF_PLACES_HEADING, BRF_PROCESS, BRF_RESIDENTS, BRF_STEPS,
  brfEyebrow, brfHeroIntro, brfPlaceHeading, brfPlaceLine, brfPlaceParagraphs,
} from "../src/data/brf-sections";
import { RELATED_LINKS_INTRO, RELATED_LINKS_TITLE } from "../src/data/related-links-text";

/**
 * BRF-sidornas text i den statiska HTML:en (AC5): samma block, i samma ordning och med samma ord som BrfPage.tsx, ur src/data/brf-sections.ts.
 * `place` är orten på /brf/<ort> (utelämnad på /brf); `nearby` är närliggande orter som har egen BRF-sida.
 */
const brfBody = (opts: { place?: { prep: string; name: string }; nearby?: string[]; extra: BodyItem[]; faqs: { question: string; answer: string }[] }) => {
  const { place, nearby = [], extra, faqs } = opts;
  return buildBody([
    brfEyebrow(place),
    BRF_HERO_CAPTION,
    ...BRF_FACTS.flatMap((f) => [f.label, f.value]),
    { h: BRF_INTRO.heading },
    BRF_INTRO.text,
    ...BRF_INTRO.items.flatMap(([title, text]) => [title, text]),
    ...(place ? [{ h: brfPlaceHeading(place) }, ...brfPlaceParagraphs(place), brfPlaceLine(place, nearby)] : []),
    { h: BRF_PROCESS.heading },
    BRF_PROCESS.intro,
    ...BRF_STEPS.flatMap((s) => [{ h: s.title, level: 3 as const }, s.text]),
    { h: BRF_OFFER.heading },
    { h: BRF_OFFER.replace.title, level: 3 as const },
    BRF_OFFER.replace.text,
    ...BRF_OFFER.replace.items,
    BRF_OFFER.replace.link,
    { h: BRF_OFFER.check.title, level: 3 as const },
    BRF_OFFER.check.text,
    ...BRF_OFFER.check.items,
    BRF_OFFER.check.link,
    { h: BRF_ECONOMY.heading },
    ...BRF_ECONOMY.paragraphs,
    { h: BRF_RESIDENTS.heading },
    ...BRF_BOENDE.flatMap((b) => [{ h: b.title, level: 3 as const }, b.text]),
    { h: BRF_FORM.heading },
    BRF_FORM.text,
    `${BRF_FORM.areaText} ${BRF_FORM.areaLink}`,
    BRF_FORM.finePrint1,
    `${BRF_FORM.finePrint2} ${BRF_FORM.finePrint2Link}.`,
    ...(place ? [] : [{ h: BRF_PLACES_HEADING }]),
    ...extra,
    { h: "Frågor från styrelser om takbyte" },
    "Process, pris, garanti och vad som händer under arbetet.",
    ...faqs.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
    { h: RELATED_LINKS_TITLE },
    RELATED_LINKS_INTRO,
  ]);
};

import { LANDING_TEXT, LEAD_FORM_SUBTITLE, landingTrust } from "../src/data/landing-text";
import { AD_FAQS, AD_STEPS, AD_TEXT, AD_TRUST } from "../src/data/ad-landing-text";
import { QUOTE_CONFIG, QUOTE_PAGE, FREE_CONSULT } from "../src/data/offert-text";
import { GOOGLE_REVIEWS_TEXT } from "../src/data/google-reviews-text";
import { SERVICE_LOCATION_TEXT } from "../src/data/service-location-text";
import { MATERIAL_PAGE_TEXT, materialPricesSentence } from "../src/data/material-page-text";
import { REGION_PAGE_TEXT } from "../src/data/region-page-text";
import { PROBLEM_PAGE_TEXT } from "../src/data/problem-page-text";
import { PRICES_PAGE_TEXT } from "../src/data/prices-page-text";
import { briefFaqs, medTidOchMaterial } from "../src/data/brief-faq";
import { BLOG_TEMPLATE, blogHasAside } from "../src/data/blog-template-text";
import { ISLAND_TEXT, ROOF_PRICE_HEADING, ROOF_TYPES_HEADING, ROOF_TYPES_PAGE, ROOF_TYPE_ORDER, ROOF_TYPE_TEXTS, roofPriceText, roofTypesIntroText } from "../src/data/taktyper-text";
import { ROT_FORBEHALL as TAKTYP_ROT_FORBEHALL, STALLNING_MENING as TAKTYP_STALLNING } from "../src/data/prices";
import { RELATED_LINKS_INTRO as TAKTYP_RELATED_INTRO } from "../src/data/related-links-text";

const MONEY_LINKS = [
  { href: "/takkontroll", label: "Kostnadsfri takkontroll" },
  { href: "/tjanster/takomlaggning", label: "Takbyte och takomläggning" },
];
import { brfLocationSlugs } from "../src/data/brf-locations";
import { applyMall, OAR_UTAN_BILVAG, usesMall } from "../src/data/location-mall";
import { referensMening } from "../src/data/location-referens";
import { radUnderRubrik } from "../src/data/location-rad";
import { slimFor, slimFragor } from "../src/data/location-slim";
import { kommunInlankarMd } from "../src/data/kommun-inlankar";
import { sektionsStycken } from "../src/lib/sektionstext";
import { arOmpekad } from "../src/data/ompekade";
import { isNearBase, distanceFromBaseKm, distanceKm } from "../src/data/service-reach";
import { locationWhySections } from "../src/data/location-sections";
import { hasServiceCombos } from "../src/data/service-slugs";
import { isThinCombo } from "../src/data/thin-combos";
import { comboOverrides } from "../src/data/combo-overrides";
import { villaAreasParagraph, villaAreasByPage, villaAreasBlocks } from "../src/data/villa-areas";
import { LOCATION_PAGE_TEXT } from "../src/data/location-page-text";
import { buildLocalSections } from "../src/data/local-sections";
import { serviceStaticPage, serviceSchemaNodes } from "../src/data/service-page";

const villaAreaLinks = (key: string) =>
  (villaAreasByPage[key]?.areas ?? [])
    .filter((a) => lankbarHref(a.href))
    .map((a) => ({ href: a.href!, label: `Takläggare ${ortPrepNamn(a.name)} ${a.name}` }));
import { landingServices } from "../src/data/landing-services";
import { fitDescription, fitTitle } from "../src/lib/seo-fit";
import { CANONICAL_ALIASES } from "../src/lib/canonical";
import { regionBySlug, regionIntros, regionLinkLabel, regionNeighbors, regionOrder, regionSlugs } from "../src/data/regions";

// Fas 2.19: samma schemanoder som React-sidorna, exponerade för generate-static-heads.mjs.
export { buildOrganizationNode, buildWebSiteNode, buildWebPageNode, buildBreadcrumbNode } from "../src/lib/schema-graph";
export { buildLocalBusinessSchema, buildLocalBusinessLeanSchema } from "../src/lib/schema";

/** Inline-CSS för rubrik och ingress i den statiska HTML:en, spegling av Reacts hero (ServiceLandingPage, AdLandingPage, BookingPage).
 *  Archivo är samma webbtypsnitt som sajten (redesignen 2026-12-08; Fraunces och Karla här kostade 90 KiB extra i den kritiska vägen och gav typsnittsbyte vid hydrering). Den statiska textrutan ska aldrig vara mindre än Reacts, annars blir Reacts
 *  text en större LCP-kandidat vid hydrering: ingressen har därför lite större radavstånd (1.7 mot 1.625) och rubriken samma
 *  teckenstorlek men full bredd och radavstånd 1.25 (Reacts rubrik är balanserad till 20ch och 1.07; mätt på /takreparation). */
export const HERO_STYLES = {
  service: {
    h1: "font-family:Archivo,'Segoe UI',system-ui,sans-serif;font-weight:600;font-size:clamp(2.1rem,4.6vw,3.5rem);line-height:1.25;color:#1a365d;margin:0",
    intro: "font-family:Archivo,'Segoe UI',system-ui,sans-serif;font-size:18px;line-height:1.7;max-width:54ch;margin:24px 0 0;color:#4b5563",
  },
  ad: {
    h1: "font-family:Archivo,'Segoe UI',system-ui,sans-serif;font-weight:600;font-size:clamp(2.1rem,6vw,3.4rem);line-height:1.25;color:#1a365d;margin:0",
    intro: "font-family:Archivo,'Segoe UI',system-ui,sans-serif;font-size:18px;line-height:1.7;max-width:50ch;margin:20px 0 0;color:#4b5563",
  },
} as const;

export interface PrerenderPage {
  h1: string;
  intro: string;
  paragraphs: string[];
  links: { href: string; label: string }[];
  /** Unique <title> for the static HTML (before JS runs). Mirrors SEOHead. */
  title?: string;
  /** Unique meta description for the static HTML. */
  description?: string;
  /** Sidspecifik delningsbild för den statiska HTML:en (og:image/twitter:image), t.ex. ett
   *  projektfoto eller en materialbild — en STABIL sökväg under public/ (aldrig en Vite-import,
   *  det här scriptet körs via esbuild utan Vite:s tillgångsupplösning). Mirrors SEOHead. */
  ogImage?: string;
  /** Brödsmulor: samma stigar som sidans egen <Breadcrumbs>. `name` används för BreadcrumbList-
   *  schemat (position = index+1, item = SITE_URL+path för varje steg); `visibleName` (om satt)
   *  används i den synliga navigeringen i stället, för sidor där de skiljer sig åt (t.ex.
   *  ortssidans schema säger "Takläggare på Blidö" men den synliga texten bara "Blidö").
   *  Sista steget har alltid sin egen path (behövs för schemats sista item), men renderas aldrig
   *  som länk i den synliga navigeringen (mirrors Breadcrumbs.tsx: sista steget är alltid text). */
  breadcrumbs?: { name: string; path: string; visibleName?: string }[];
  /** Extra JSON-LD-objekt som skrivs som <script type="application/ld+json"> i den statiska HTML:en (t.ex. BlogPosting). */
  jsonLd?: Record<string, unknown>[];
  ogImageAlt?: string;
  /** Sidor vars React-hero har egen typografi: den statiska rubriken och ingressen skrivs då med samma storlek, radavstånd och
   *  bredd som Reacts, så att den statiska texten är LCP-elementet och Reacts text inte blir en större kandidat vid hydrering
   *  (LCP-utredning /akut-lackage, /hangrannor 2026-10-05). Se HERO_STYLES. */
  hero?: keyof typeof HERO_STYLES;
  /** Bilder i den statiska HTML:en, per styckeindex: bilden skrivs rakt före stycket. Bara stabila sökvägar under public/ (aldrig Vite-importer). */
  images?: Record<number, { src: string; alt: string; width: number; height: number; eager?: boolean }>;
  /** Rubriknivå per styckeindex (2 eller 3). Stycken som står här skrivs som <h2>/<h3> i den statiska HTML:en
   *  (G1 i konkurrentanalysen: crawlers utan JS ska se samma rubrikstruktur som besökaren). Texten i
   *  paragraphs är oförändrad, så ordräkning och meningsgrind påverkas inte. */
  headingAt?: Record<number, 2 | 3>;
  /** Länkar i löpande text: i det första stycket som innehåller länktexten skrivs den som <a> i den statiska HTML:en (texten är oförändrad; paket 79: jobbets namn i referensmeningen). */
  inlineLinks?: { href: string; label: string }[];
}

export { buildBody, type BodyItem } from "../src/lib/body-items";

/** Texten i ett säljsideblock som stycken (samma ordning och text som src/components/Saljsida.tsx ritar). */
const saljBlockTexter = (b: SaljBlock): string[] => {
  switch (b.typ) {
    case "p": return [stripInlineMd(b.text)];
    case "ol":
    case "ul": return b.rader.map(stripInlineMd);
    case "tabell": return [...b.rubriker, ...b.rader.flat().map(stripInlineMd)];
    case "kalla": return [`Källa: ${b.titel}${b.datum ? ` (${b.datum})` : ""}`];
  }
};
/** Säljsidans text efter ingressen, i den ordning besökaren ser den: resten av toppen, raden med telefonnumret, formulärets rubrik och undertext, och sedan avsnitten. */
const saljsidaItems = (s: Saljsida): BodyItem[] => [
  ...s.topp.slice(1),
  s.kontakt,
  SALJSIDA_FORMULAR_TITEL,
  LEAD_FORM_SUBTITLE,
  ...s.sektioner.flatMap((sek) => [{ h: sek.rubrik, level: 2 as const }, ...sek.block.flatMap(saljBlockTexter)]),
  ...(s.lankrad ? [`${s.lankrad.rubrik}: ${s.lankrad.lankar.map((l) => l.label).join(", ")}.`] : []),
];
/** Interna länkar i säljsidans löpande text. */
const saljsidaLankar = (s: Saljsida): { href: string; label: string }[] =>
  s.sektioner.flatMap((sek) => sek.block.flatMap((b) => (b.typ === "p" ? [b.text] : b.typ === "ol" || b.typ === "ul" ? b.rader : b.typ === "tabell" ? b.rader.flat() : []))).flatMap(inlineMdLinks).concat(s.lankrad?.lankar ?? []);

/** Stycken som HTML med länkar i löpande text (page.inlineLinks). Varje länk sätts i det FÖRSTA stycket som innehåller länktexten, en gång.
 *  Används av generate-static-heads.mjs och provas direkt i src/test/paket79-referens-hogre.test.ts. `esc` är HTML-escapen. */
export const styckenMedLankar = (
  stycken: string[],
  lankar: { href: string; label: string }[] | undefined,
  esc: (s: string) => string,
): string[] => {
  const html = stycken.map((p) => esc(p));
  for (const l of lankar ?? []) {
    const t = esc(l.label);
    // Gren 190: länktexten ska stå på hel ordgräns, inte inuti ett ord ("vid <a>Alby</a>sjön", "<a>Söderby</a>malm"): varken bokstav eller siffra före eller efter.
    const mal = new RegExp(`(?<![\\p{L}\\p{N}])${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?![\\p{L}\\p{N}])`, "u");
    const i = html.findIndex((h) => mal.test(h));
    if (i >= 0) html[i] = html[i].replace(mal, () => `<a href="${esc(l.href)}">${t}</a>`);
  }
  return html;
};
// SEO Command Center (S0): samma meta-funktion och beskärning som SEOHead, för generate-static-heads.mjs.
export { resolveMeta } from "../src/data/overrides";
import { buildOverrideBlocks } from "../src/data/overrides";
import { applyOverrideBlocks } from "../src/lib/innehall-apply";
import { ortPrep, ortPrepNamn } from "../src/data/ort-prep";
export { fitTitle, fitDescription, withSuffix } from "../src/lib/seo-fit";

/* Services live in a React component; read the data with a regex so the
   prerender never has to bundle JSX or lucide-react. */
const servicesSource = readFileSync(resolve("src/components/Services.tsx"), "utf8");
const services = [
  ...servicesSource.matchAll(
    /slug:\s*"([^"]+)",\s*\n\s*title:\s*"([^"]+)",[\s\S]*?description:\s*\n?\s*"([^"]+)"/g,
  ),
].map((m) => ({ slug: m[1], title: m[2], description: m[3] }));

/** Referensjobbens text kommer direkt ur src/data/project-texts.ts (ren data, ingen spegling). */
const projectSummaries = projectTexts.map((t) => ({ ...t, ogImageAlt: t.heroAlt }));


const PHONE = "070-154 36 39";

const primaryLinks = [
  { href: "/", label: "Hem" },
  { href: "/priser", label: "Priser för takarbeten" },
  { href: "/blogg", label: "Guider om tak" },
  { href: "/recensioner", label: "Recensioner" },
  { href: "/takkontroll", label: "Boka kostnadsfri takkontroll" },
  { href: "/kontakt", label: "Kontakt" },
];

const serviceLinks = services.map((s) => ({
  href: `/tjanster/${s.slug}`,
  label: s.title,
}));

const locationLinks = synligaOrter(locations).map((l) => ({
  href: `/taklaggare-${l.slug}`,
  label: `Takläggare ${ortPrep(l)} ${l.name}`,
}));

/** Gren 230 (P0-2): sidor bland de 32 prioriterade som startsidan länkar till i React (sidfoten och snabbkorten) men som saknades i den statiska länklistan, med samma länktexter som i React. */
const HEM_PRIORITERADE = [
  { href: "/offert", label: "Begär offert" }, // samma text som menyknappen (Header.tsx); M3 kräver att länkar med texten "Boka kostnadsfri takkontroll" går till /takkontroll
  { href: "/rot-avdrag", label: "ROT-avdrag på tak" },
  { href: "/takreparation", label: "Takreparation" },
  { href: "/hangrannor", label: "Hängrännor och stuprör" },
  { href: "/brf", label: "BRF & fastigheter" },
  { href: "/takrenovering-stockholm", label: "Takrenovering i Stockholm" },
];

const combos = generateCombos();
const comboByUrl = new Map(combos.map((c) => [c.url, c]));

/** Startsidans sektion "Referensjobb" (components/ReferenceCases.tsx): samma rubrik, kort, bild, text och länk i den statiska HTML:en. */
const referensCases = HOME_REFERENS_ORDER.map((slug) => projectTexts.find((p) => p.slug === slug)).filter((p): p is NonNullable<typeof p> => !!p);

const home: PrerenderPage = {
  h1: "Takläggare i Storstockholm och Roslagen — takbyte & takrenovering",
  intro:
    "RoslagsTak är en takfirma och takläggare i Storstockholm och Roslagen. Vi utför takbyte, takomläggning, takrenovering, takreparation och hängrännor. Vi lämnar 20 års garanti på det arbete vi utför.",
    paragraphs: [
      "Vi arbetar med TP20 plåttak, dubbelfalsat plåttak (bandtäckning), pannplåt, betongpannor, lertegel och papptak.",
      "Vi tar uppdrag i Storstockholm och Roslagen, från Täby, Danderyd och Sollentuna i norr till Nacka, Huddinge och Södertälje i söder. Du får ett fast pris i offerten och en kontaktperson genom hela processen.",
      "Vad som ingår står i offerten. Ett komplett takbyte omfattar normalt nytt underlag, ny läkt, nytt ytmaterial och nya plåtdetaljer, och byggställning ingår. Du får en kontaktperson hela vägen, från takkontroll till färdigt tak.",
      "Vi lämnar 20 års garanti på det arbete vi utför.",
      `Boka en kostnadsfri takkontroll. Vi svarar inom 24 timmar. Ring ${PHONE} eller boka på /kontakt.`,
    ],
  links: [...primaryLinks, { href: "/projekt", label: "Projekt" }, { href: "/takbyte-norrtalje", label: "Byta tak i Norrtälje" }, ...referensCases.map((c) => ({ href: `/projekt/${c.slug}`, label: c.title })), { href: "/recensioner", label: "Recensioner" }, { href: "/takomlaggning-norrtalje", label: "Takomläggning i Norrtälje" }, ...serviceLinks, ...locationLinks, ...homeAreaLinks().filter((l) => l.href !== "/takomlaggning-norrtalje"), ...HEM_PRIORITERADE],
};

/** Interna länkar som står som [text](/länk) i FAQ-svar: i den statiska HTML:en blir de riktiga länkar i länklistan, texten och schemat är rena. */
const faqLinks = (faqs: { answer: string }[]) => faqs.flatMap((f) => inlineMdLinks(f.answer));
/**
 * Startsidans sektioner i den statiska HTML:en (R4): hero-texten och faktalistan, referensjobben och tjänstelistan (Services).
 * Texterna kommer ur src/data/home-*.ts och services-arrayen i Services.tsx, samma strängar som React visar;
 * src/test/home-static-parity.test.ts och home-static-rest.test.ts kontrollerar det.
 * Ordning som på sidan: hero, referensjobb, tjänster, resten. (Förädling 2026-12-03: förtroenderaden och snabbvalen är borttagna.)
 */
const homeServiceCards = [
  ...servicesSource.matchAll(
    /slug:\s*"([^"]+)",\s*\n\s*title:\s*"([^"]+)",\s*\n\s*short:\s*"([^"]+)",\s*\n\s*description:\s*\n?\s*"([^"]+)",(?:\s*\n\s*homeText:\s*\n?\s*"([^"]+)",)?(\s*\n\s*hideOnHome:\s*true,)?/g,
  ),
]
  .map((m) => ({ slug: m[1], title: m[2], short: m[3], description: m[4], homeText: m[5] ?? m[4], hide: !!m[6] }))
  .filter((c) => !c.hide);
{
  type Delar = { paragraphs: string[]; headingAt: Record<number, 2 | 3> };
  const old = home.paragraphs;
  const para0 = old[0];
  const extras = old.slice(1, -1); // text som bara finns i den statiska HTML:en (ingen motsvarighet i React)
  const slut = old[old.length - 1];
  const pre = buildBody([
    HOME_HERO.text,
    HOME_HERO.ledordRubrik,
    ...HOME_HERO.ledord.flatMap((l) => [l.ord, l.text]),
    `${homeHeroAreasText()} ${HOME_HERO.areasLink}`,
  ]);
  // Referensjobb (ReferenceCases.tsx): blocken i samma ordning som sidan; bilden hör till platsetiketten överst i varje kort
  const refItems: BodyItem[] = [{ h: HOME_REFERENS.heading }];
  const refImagePos: number[] = [];
  for (const c of referensCases) {
    refImagePos.push(refItems.length);
    refItems.push(
      c.locationName,
      { h: c.title, level: 3 as const },
      HOME_REFERENS.labels.job,
      c.serviceName,
      ...(c.area ? [HOME_REFERENS.labels.area, c.area] : []),
      HOME_REFERENS.labels.material,
      c.material,
      ...(c.period ? [HOME_REFERENS.labels.period, c.period] : []),
      c.metaDescription ?? c.summary,
      HOME_REFERENS.readMore,
    );
  }
  refItems.push(HOME_REFERENS.allLink, HOME_REFERENS.nearLink);
  const ref = buildBody(refItems);
  // Förtroendeuppdraget 2026-12-03 (HomeIngar, HomeProcess, HomeGaranti): direkt efter referensjobben, samma ordning som sidan
  const ingar = buildBody([
    { h: HOME_INGAR.heading },
    HOME_INGAR.intro,
    ...HOME_INGAR.columns.flatMap((c) => [{ h: c.title, level: 3 as const }, ...c.items, ...("note" in c && c.note ? [c.note] : [])]),
    { h: HOME_PRIS.heading, level: 3 as const },
    HOME_PRIS.intro,
    ...HOME_PRIS.rows.flatMap((r) => [r.name, r.description, r.price]),
    HOME_PRIS.note,
    HOME_PRIS.link,
  ]);
  const process = buildBody([
    { h: HOME_PROCESS.heading },
    HOME_PROCESS.intro,
    ...HOME_PROCESS.steps.flatMap((st) => [{ h: st.title, level: 3 as const }, st.text]),
  ]);
  const garanti = buildBody([
    { h: HOME_GARANTI.heading },
    HOME_GARANTI.intro,
    ...HOME_GARANTI.items.flatMap((it) => [it.title, it.text]),
    { h: HOME_GARANTI.felHeading, level: 3 as const },
    HOME_GARANTI.felText,
  ]);
  // Snabbkontrollen (HomeSnabbkontroll.tsx, Vidar 2026-12-04): valen och den förvalda panelen, samma ordning som sidan
  const sk = HOME_SNABBKONTROLL;
  const skForst = sk.rader[0];
  const snabbkontroll = buildBody([
    { h: sk.heading },
    sk.intro,
    ...sk.rader.map((r) => r.situation),
    { h: skForst.situation, level: 3 as const },
    `${sk.rubriker.tecken}: ${skForst.tecken}`,
    `${sk.rubriker.akut} ${skForst.akut}`,
    `${sk.rubriker.atgarder}: ${skForst.atgarder} ${sk.atgarderRad}`,
    sk.cta,
    `${sk.lasMer} ${skForst.situation.toLowerCase()}`,
    sk.sakerhet,
    sk.allaLank,
  ]);
  const svc = buildBody([
    { h: HOME_SERVICES_INTRO.heading },
    HOME_SERVICES_INTRO.text,
    ...homeServiceCards.flatMap((c) => [{ h: c.title, level: 3 as const }, c.homeText]),
  ]);
  // Om RoslagsTak (About.tsx)
  const about = buildBody([
    HOME_ABOUT_CAPTION.text,
    { h: HOME_ABOUT_INTRO.heading },
    HOME_ABOUT_P1,
    HOME_ABOUT_P2,
    homeAboutP3Text(),
  ]);
  // Områden vi arbetar i (ServiceArea.tsx): regionerna med orter, samma ordning som React (ortslänkarna står i länklistan)
  const areas = regionOrder.filter((region) => homeLocationIndex.some((l) => l.region === region));
  const area = buildBody([
    { h: HOME_AREA_INTRO.heading },
    homeAreaIntroText(areas.length),
    HOME_AREA_PANEL.islandText,
    HOME_AREA_PANEL.allLink,
    ...areas.map((region) => ({ h: region, level: 3 as const })),
    { h: HOME_AREA_SEO_HEADING, level: 3 as const },
    ...HOME_AREA_SEO_PARAGRAPHS.map(stripBold),
  ]);
  // Guider om tak (GuidesTeaser.tsx): de första sex inläggen i blog-posts.ts
  const featured = synligaGuider(blogPosts).slice(0, HOME_GUIDES_COUNT);
  const guides = buildBody([
    { h: HOME_GUIDES.heading },
    HOME_GUIDES.allLink,
    ...featured.flatMap((post, i) =>
      i === 0
        ? [{ h: post.title, level: 3 as const }, post.excerpt, HOME_GUIDES.leadReadMore, homeGuideReadTime(post)]
        : [{ h: post.title, level: 3 as const }, post.excerpt, homeGuideReadTime(post)],
    ),
  ]);
  const delar: Delar[] = [{ paragraphs: [para0], headingAt: {} }, pre, ref, ingar, process, garanti, snabbkontroll, svc, { paragraphs: extras, headingAt: {} }, about, area, guides, { paragraphs: [slut], headingAt: {} }];
  const paragraphs: string[] = [];
  const headingAt: Record<number, 2 | 3> = {};
  const images: NonNullable<PrerenderPage["images"]> = {};
  let refStart = -1;
  for (const d of delar) {
    if (d === ref) refStart = paragraphs.length;
    for (const [k, v] of Object.entries(d.headingAt)) headingAt[Number(k) + paragraphs.length] = v;
    paragraphs.push(...d.paragraphs);
  }
  referensCases.forEach((c, k) => {
    images[refStart + refImagePos[k]] = { src: `/cases/${c.slug.replace(/^takbyte-|^takrenovering-/, "")}-480.webp`, alt: c.heroAlt, width: 480, height: 360 };
  });
  home.paragraphs = paragraphs;
  home.headingAt = headingAt;
  home.images = images;
}

/** FAQPage-nod för den statiska HTML:en (samma frågor och svar som sidan visar). */
const faqLd = (faqs: { question: string; answer: string }[], path: string): Record<string, unknown> =>
  buildFaqSchema(faqs.map((f) => ({ question: f.question, answer: stripInlineMd(f.answer) })), `${SCHEMA_SITE_URL}${path}`) as Record<string, unknown>;

const landingPages: Record<string, PrerenderPage> = Object.fromEntries(
  landingServices.map((s) => [
    s.path,
    {
      title: s.seoTitle,
      description: s.seoDescription,
      h1: `${s.h1} ${s.h1Accent}`,
      intro: s.intro,
      ...buildBody([
        s.eyebrow,
        ...landingTrust(s.slug),
        s.formTitle,
        LEAD_FORM_SUBTITLE,
        ...(s.slug === "takkontroll" ? [LANDING_TEXT.takkontrollNote] : []),
        { h: s.listHeading },
        ...(s.listIntro ? [s.listIntro] : []),
        ...s.list.flatMap((i) => [{ h: i.title, level: 3 as const }, i.text]),
        { h: s.stepsHeading },
        ...s.steps.flatMap((st) => [{ h: st.title, level: 3 as const }, st.text]),
        { h: s.extraHeading },
        ...s.extraParagraphs,
        s.priceNote,
        { h: s.faqTitle },
        LANDING_TEXT.faqIntro,
        ...s.faqs.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
        { h: LANDING_TEXT.relatedHeading },
        `Ring ${PHONE} eller skicka en förfrågan på ${s.path}. Vi svarar inom 24 timmar.`,
      ]),
      links: [...primaryLinks, ...s.related.map((r) => ({ href: r.to, label: r.label }))],
      breadcrumbs: [
        { name: "Hem", path: "/" },
        { name: s.breadcrumb, path: s.path },
      ],
      jsonLd: [faqLd(s.faqs, s.path)],
      hero: "service",
    } satisfies PrerenderPage,
  ]),
);

const staticPages: Record<string, PrerenderPage> = {
  ...landingPages,
  "/": home,
  "/offert": {
    title: "Offert på takbyte – fast pris efter kostnadsfri takkontroll",
    description:
      "Beskriv ditt tak i några steg, så svarar vi inom 24 timmar, eller boka kostnadsfri takkontroll. Fast pris och 20 års garanti.",
    h1: "Få pris på ditt takprojekt",
    intro:
      "Beskriv ditt tak i några steg, så svarar vi inom 24 timmar, eller boka kostnadsfri takkontroll.",
    ...buildBody([
      // Sidans block i samma ordning och med samma ord som QuotePage, QuoteConfigurator och FreeConsultation (AD3; H1 orörd)
      QUOTE_PAGE.eyebrow,
      QUOTE_PAGE.text,
      { h: QUOTE_CONFIG.heading },
      QUOTE_CONFIG.intro,
      QUOTE_CONFIG.bannerTitle,
      QUOTE_CONFIG.bannerText,
      QUOTE_CONFIG.finePrintConfigure,
      `${QUOTE_CONFIG.privacy} ${QUOTE_CONFIG.privacyLink}.`,
      { h: FREE_CONSULT.heading },
      FREE_CONSULT.text,
      ...FREE_CONSULT.items.flatMap((i) => [{ h: i.title, level: 3 as const }, ...(i.text ? [i.text] : [])]),
      { h: GOOGLE_REVIEWS_TEXT.title },
      GOOGLE_REVIEWS_TEXT.ingress,
      { h: QUOTE_PAGE.relatedTitle },
      RELATED_LINKS_INTRO,
      // Text som bara finns i den statiska HTML:en (ingen motsvarighet som eget block i React)
      "Du får ett fast pris i offerten efter kostnadsfri takkontroll, och vi lämnar 20 års garanti på det arbete vi utför.",
      "Vad som ingår står i offerten. Ett komplett takbyte omfattar normalt nytt underlag, ny läkt, nytt ytmaterial och nya plåtdetaljer, och byggställning ingår.",
      "Så går det till: du skickar in förfrågan, vi svarar inom 24 timmar och bokar en kostnadsfri takkontroll. En av våra säljare tittar på taket på plats, det tar ungefär 1–2 timmar. Efter takkontrollen får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris. Tillägg görs bara efter ditt godkännande.",
      "När du accepterat offerten planerar vi arbetet tillsammans med dig och beställer material. Du har en kontaktperson genom hela processen.",
      "Vanliga frågor om offerten: Är takkontrollen verkligen gratis? Ja, takkontrollen är kostnadsfri och du förbinder dig inte till något.",
      "Vi tar uppdrag i Roslagen och Storstockholm.",
      "Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden, och vi drar av det direkt på fakturan.",
      "Vad händer om vi hittar skador under arbetet? Skadad råspont syns först när det gamla taket är rivet. Hittar vi något visar vi dig omfattningen och lämnar ett skriftligt pris på tillägget innan vi fortsätter. Inget extraarbete görs utan ditt godkännande. Det enda undantaget är om något akut måste skyddas mot skada, till exempel ett öppet tak inför regn, och vi inte får tag på dig. Då gör vi bara det som är nödvändigt.",
      `Föredrar du att prata? Ring ${PHONE} och beskriv ditt takprojekt, vi svarar inom 24 timmar.`,
    ]),
    links: [...primaryLinks, ...serviceLinks],
    breadcrumbs: [{ name: "Hem", path: "/" }, { name: "Offert", path: "/offert" }],
  },
  "/taktyper": {
    title: "Taktyper – jämför takmaterial för villa",
    description:
      "Jämför taktyper: betongpannor, lertegel, TP20-plåt, pannplåt, dubbelfalsad plåt och papptak. Riktpriser efter ROT och mer om varje material.",
    h1: "Vilket tak passar ditt hus?",
    intro:
      "Vi lägger betongpannor, lertegel, TP20-plåt, pannplåt, dubbelfalsad plåt (bandtäckning) och papptak. Här ser du materialen sida vid sida, med riktpris och länk till mer om vart och ett.",
    ...buildBody([
      // Sidans block i samma ordning och med samma ord som RoofTypes, IslandSpecialist och RoofTypesPage (AD4; H1 och hero-text orörda)
      ROOF_TYPES_PAGE.eyebrow,
      { h: `${ROOF_TYPES_HEADING.titleA} ${ROOF_TYPES_HEADING.titleB}` },
      roofTypesIntroText(),
      ...ROOF_TYPE_ORDER.flatMap((id) => [{ h: ROOF_TYPE_TEXTS[id].name, level: 3 as const }, ROOF_TYPE_TEXTS[id].sentence]),
      { h: ROOF_PRICE_HEADING, level: 3 as const },
      roofPriceText(TAKTYP_STALLNING, TAKTYP_ROT_FORBEHALL),
      { h: ISLAND_TEXT.heading },
      ...ISLAND_TEXT.highlights.flatMap((h) => [{ h: h.title, level: 3 as const }, h.description]),
      ISLAND_TEXT.note,
      { h: ROOF_TYPES_PAGE.relatedTitle },
      TAKTYP_RELATED_INTRO,
      // Frågorna och svaren som FaqSection visar på sidan (samma data som FAQPage-schemat nedan)
      { h: "Frågor om taktyper och material" },
      "Pris, taklutning och vad som avgör valet av material.",
      ...roofTypeFaqs.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
    ]),
    links: [...primaryLinks, ...serviceLinks],
    breadcrumbs: [{ name: "Hem", path: "/" }, { name: "Taktyper", path: "/taktyper" }],
    jsonLd: [faqLd(roofTypeFaqs, "/taktyper")],
  },
  "/brf": {
    title: "Takbyte för BRF – bostadsrättsföreningar",
    description:
      "Takbyte och takkontroll för bostadsrättsföreningar i Storstockholm och Roslagen. Fast pris och 20 års garanti.",
    h1: "Takbyte för bostadsrättsföreningar, med underlag styrelsen kan besluta på",
    intro: brfHeroIntro(),
    ...brfBody({
      extra: [
        // Text som bara finns i den statiska HTML:en: garantiformuleringen och uppmaningen (ingen motsvarighet som eget block i React)
        "Vi lämnar 20 års garanti på det arbete vi utför.",
        `Boka en kostnadsfri takkontroll på /brf eller ring ${PHONE}. Vi svarar inom 24 timmar.`,
      ],
      faqs: brfFaqs,
    }),
    jsonLd: [faqLd(brfFaqs, "/brf")],
    links: [
      ...primaryLinks,
      ...serviceLinks,
      ...(brfLocationSlugs as readonly string[])
        .map((slug) => locations.find((l) => l.slug === slug))
        .filter((l): l is NonNullable<typeof l> => !!l)
        .map((l) => ({ href: `/brf/${l.slug}`, label: `BRF ${ortPrep(l)} ${l.name}` })),
    ],
  },
  "/hur-det-gar-till": {
    title: "Så går ett takbyte till — steg för steg",
    description:
      "Från råspont till färdigt plåtbeslag: se hur ett komplett takbyte byggs upp lager för lager.",
    h1: "Ett takbyte, steg för steg",
    intro:
      "Från råspont till färdigt plåtbeslag: se hur ett komplett takbyte byggs upp lager för lager.",
    paragraphs: [
      "Ordningen är underlag, läkt, takmaterial och plåtdetaljer.",
      "Du har en kontaktperson genom hela processen, och arbetet avslutas med en slutgenomgång.",
      "Steg 1 — takkontroll, rapport och offert: vi går igenom taket på plats, och du får en rapport om takets skick. Behöver taket åtgärdas lämnar vi också en offert med fast pris. Kostnadsfritt och utan förpliktelser.",
      "Steg 2 — planering: när du har accepterat offerten går vi igenom hur arbetet läggs upp innan vi börjar.",
      "Steg 3 — ställning: ställningen reses innan arbetet börjar.",
      "Steg 4 — rivning: gamla taket rivs. Skadad råspont syns först när det gamla taket är rivet. Då får du besked och pris innan vi går vidare, och inget extraarbete görs utan ditt godkännande.",
      "Steg 5 — underlag: ny underlagspapp, ströläkt och bärläkt läggs.",
      "Steg 6 — tätskikt och beslag: det nya taket monteras tillsammans med plåtbeslag kring skorsten, ventiler och genomföringar, och taksäkerhet och hängrännor, om de ingår i offerten.",
      "Steg 7 — slutgenomgång: vi går igenom hela arbetet tillsammans med dig. Vi lämnar 20 års garanti på det arbete vi utför.",
    ],
    links: [...primaryLinks, ...serviceLinks],
    breadcrumbs: [{ name: "Hem", path: "/" }, { name: "Så går det till", path: "/hur-det-gar-till" }],
  },
  "/priser": {
    title: "Takbyte pris 2026: tegel, betongpannor och plåt efter ROT",
    description:
      "Vad kostar takbyte med tegel, betongpannor eller plåt? Riktpriser per material efter ROT-avdrag, inkl. moms. Fast pris i offerten efter kostnadsfri takkontroll.",
    h1: "Vad kostar takbyte och takrenovering i Roslagen?",
    intro: PRICE_HERO_TEXT,
    // Samma block och ordning som Prices.tsx: kategori, post (namn, beskrivning, prisintervall), ROT, påverkar priset, frågor, uppmaning, omdömen, relaterat (AG1, paket 25)
    ...buildBody([
      PRICES_PAGE_TEXT.eyebrow,
      PRICE_NOTE,
      ...priceData.flatMap((cat) => [
        { h: cat.category },
        ...cat.items.flatMap((it) => [{ h: it.name, level: 3 as const }, it.description.trim(), it.priceRange]),
      ]),
      // Räkneexempel 150 m² betongpannor (Vidar 2026-12-04), samma data och ordning som PrisExempel.tsx
      PRISEXEMPEL_150.etikett,
      { h: PRISEXEMPEL_150.rubrik },
      PRISEXEMPEL_150.ingress,
      ...PRISEXEMPEL_150.forutsattningar.map((f) => `${f.etikett}: ${f.text}`),
      `Takyta: ${PRISEXEMPEL_150.yta}`,
      `${PRISEXEMPEL_150.summa.text}*: ${PRISEXEMPEL_150.summa.belopp} inkl. moms`,
      `* ${PRISEXEMPEL_150.forbehall}`,
      // Vad ingår i tre lägen (förtroendeuppdraget 2026-12-03), samma data som startsidan
      { h: PRISER_INGAR.heading },
      PRISER_INGAR.intro,
      ...HOME_INGAR.columns.flatMap((c) => [{ h: c.title, level: 3 as const }, ...c.items, ...("note" in c && c.note ? [c.note] : [])]),
      // Riktpris per material (P2-2): i den statiska HTML:en skrivs alla material ut, eftersom valet i React kräver JavaScript
      { h: RIKTPRIS_TEXT.rubrik },
      RIKTPRIS_TEXT.ingress,
      RIKTPRIS_TEXT.utanJs,
      ...RIKTPRIS_MATERIAL.map((m) => `${riktprisRad(m)} ${RIKTPRIS_FRISKRIVNING}`),
      { h: RIKTPRIS_TEXT.tillvalRubrik, level: 3 as const },
      ...RIKTPRIS_TILLVAL.map(tillvalRad),
      `${TILLVAL_MENING} ${TILLVAL_FRISKRIVNING}`,
      RIKTPRIS_TEXT.knapp,
      { h: PRICE_ROT_TITLE },
      PRICE_ROT_TEXT,
      { h: PRICE_FACTORS_TITLE },
      PRICE_FACTORS_TEXT,
      { h: PRICES_PAGE_TEXT.faqHeading },
      ...priceFaqs.flatMap((faq) => [{ h: faq.question, level: 3 as const }, stripInlineMd(faq.answer)]),
      { h: PRICES_PAGE_TEXT.ctaHeading },
      PRICES_PAGE_TEXT.ctaText,
      { h: GOOGLE_REVIEWS_TEXT.title },
      GOOGLE_REVIEWS_TEXT.ingress,
      { h: PRICES_PAGE_TEXT.relatedTitle },
      RELATED_LINKS_INTRO,
    ]),
    jsonLd: [faqLd(priceFaqs, "/priser")],
    links: [
      { href: "/blogg/kostnad-takbyte-2026", label: "Vad kostar ett takbyte? Hela guiden" },
      ...RIKTPRIS_MATERIAL.map((m) => ({ href: m.sida.replace(/#.*$/, ""), label: `Läs mer om ${m.namn}` })),
      ...primaryLinks,
      ...serviceLinks,
      ...faqLinks(priceFaqs),
    ],
  },
  "/recensioner": {
    title: "Recensioner — läs kundernas omdömen på Google",
    description:
      "Läs RoslagsTaks omdömen direkt på Google, hämtade i original. Vi kan inte kontrollera vem som skriver dem på Google.",
    h1: "Omdömen om RoslagsTak",
    intro:
      "Våra omdömen finns på Google. Följ länken till vår Google-profil för att läsa dem. Vi publicerar inga egenskrivna recensioner och kan inte kontrollera vem som skriver på Google.",
    paragraphs: [
      "Vi samlar våra omdömen på Google i stället för att publicera egenskrivna recensioner här på sajten. Vi kan inte kontrollera vem som skriver på Google.",
      "Följ länken till Google för att läsa omdömena. Har du själv anlitat oss får du gärna lämna ett omdöme.",
      "Vi länkar till Google i stället för att publicera omdömen här. Omdömen på Google kan vi inte ändra eller ta bort.",
      "På Google, inte skrivna av oss: Vi publicerar inga omdömen som vi själva har skrivit, och vi kan inte kontrollera vem som skriver på Google. Namn och datum visas hos Google, och vi kan inte redigera dem.",
      "Läs dem hos Google: Google visar hela omdömet och när det skrevs. Det är enklare att bedöma än citat plockade ur sitt sammanhang.",
      "Har vi jobbat hos dig? Ett omdöme på Google hjälper nästa husägare att välja rätt takläggare. Skriv gärna vilken ort jobbet utfördes på och vilken typ av tak du fick.",
      "Vi är en takfirma med bas i Norrtälje och tar uppdrag i Roslagen och Storstockholm. Vi börjar med en kostnadsfri takkontroll utan förpliktelser, och du får ett fast pris i offerten.",
      "Vill du veta mer om hur vi arbetar innan du bestämmer dig? Läs om vår process steg för steg, våra riktpriser eller boka en kostnadsfri takkontroll.",
      "Boka en kostnadsfri takkontroll. Behöver taket åtgärdas får du en offert med fast pris.",
    ],
    links: [...primaryLinks, ...locationLinks.slice(0, 24)],
    breadcrumbs: [{ name: "Startsidan", path: "/", visibleName: "Hem" }, { name: "Omdömen", path: "/recensioner" }],
  },
  "/blogg": {
    title: "Guider om tak — takbyte, priser och underhåll",
    description:
      "Fördjupande guider om taktyper, kostnader, ROT-avdrag, taksäkerhet, eternittak och underhåll av tak.",
    h1: "Allt om tak i Roslagen",
    intro:
      "Guider om takbyte, takrenovering och takläggning i Roslagens skärgård.",
    paragraphs: [
      "Här hittar du fördjupande guider om taktyper, kostnader, ROT-avdrag, taksäkerhet, eternittak, taktvätt och underhåll av tak.",
    ],
    links: [
      ...primaryLinks,
      ...synligaGuider(blogPosts).map((p) => ({ href: `/blogg/${p.slug}`, label: p.title })),
    ],
  },
  "/kontakt": {
    title: "Kontakt och kostnadsfri takkontroll",
    description:
      "Ring 070-154 36 39 eller fyll i formuläret — kostnadsfri takkontroll i Roslagen och Storstockholm. Svar inom 24 timmar.",
    h1: "Boka kostnadsfri takkontroll",
    intro: `Ring ${PHONE} eller fyll i formuläret. Vi svarar inom 24 timmar.`,
    paragraphs: [
      "Vi erbjuder kostnadsfri takkontroll i Roslagen och Storstockholm. Du når oss enklast på telefon eller via formuläret — beskriv gärna takets storlek, material och vad du vill ha hjälp med.",
      "När du hör av dig får du svar inom 24 timmar. Vi bokar en tid för takkontroll som passar dig, och en av våra säljare tittar på taket på plats. Efter takkontrollen får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris – kostnadsfritt och utan förpliktelser.",
      "Vi tar uppdrag i Roslagen och Storstockholm, från Norrtälje, Österåker och Vaxholm till Täby, Sollentuna, Nacka och Södertälje.",
      "Vanliga frågor vid första kontakten: vad kostar ett takbyte (se vår prissida för riktpriser), hur lång tid tar det (det beror på takets storlek, underlagets skick och väder) och kan man bo kvar under arbetet (hur arbetet läggs upp går vi igenom innan start).",
      `Telefon: ${PHONE}. Du kan också skriva i formuläret på sidan. Ange adressen, så återkommer vi med förslag på tid för takkontroll.`,
      "Inför takkontrollen behöver du inte förbereda något särskilt, men det underlättar om du vet ungefär hur stort taket är, vilket material det har idag och om du märkt några specifika problem som fläckar eller läckage.",
      "Efter takkontrollen får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris – kostnadsfritt och utan förpliktelser. Du bestämmer i din egen takt.",
      "Välkommen att höra av dig oavsett om du planerar ett takbyte i år, funderar på taktvätt eller bara vill ha en bedömning av takets skick.",
      "För dig på en ö: vi tar uppdrag i skärgården. Har ditt hus ingen bilväg: berätta var det ligger när du hör av dig, så går vi igenom hur en takkontroll kan ordnas.",
      "Läcker det: ring 070-154 36 39. Vi svarar inom 24 timmar.",
    ],
    links: primaryLinks,
    breadcrumbs: [{ name: "Hem", path: "/" }, { name: "Kontakt", path: "/kontakt" }],
  },
  // Karriärsidan (Vidar 2026-12-07): samma texter som sidan, ur src/data/karriar.ts.
  "/karriar": {
    title: KARRIAR_SEO.title,
    description: KARRIAR_SEO.description,
    h1: KARRIAR_HERO.title,
    intro: KARRIAR_HERO.text,
    paragraphs: [
      ...KARRIAR_INTRO.stycken,
      ...KARRIAR_STEG.steg.map((s) => `${s.rubrik}: ${s.text}`),
      ...KARRIAR_VARFOR.punkter.map((s) => `${s.rubrik}: ${s.text}`),
      ...KARRIAR_FORMER.former.map((f) => `${f.rubrik}: ${f.text}`),
      ...KARRIAR_TJANSTER.map((t) => `${t.titel}: ${t.sammanfattning}`),
      `${KARRIAR_ANSOKAN.rubrik}: ${KARRIAR_ANSOKAN.text}`,
      `Om dina uppgifter: ${KARRIAR_UPPGIFTER_ANSVARIG} Impressum. ${KARRIAR_UPPGIFTER}`,
    ],
    links: primaryLinks,
    breadcrumbs: [{ name: "Hem", path: "/" }, { name: "Karriär", path: "/karriar" }],
  },
  "/cookies": {
    title: "Cookies och integritet",
    description:
      "Så använder roslagstak.se cookies och vilka uppgifter vi sparar när du kontaktar oss. Du väljer själv om statistik och marknadsföring ska vara på.",
    h1: "Cookies och integritet",
    intro: "Här ser du vad vi sparar, varför, och hur du ändrar ditt val.",
    paragraphs: [
      "Nödvändig lagring krävs inget samtycke för. Statistik (Google Analytics) och marknadsföring (Google Ads och Meta) laddas bara efter att du godkänt dem, och du kan ändra ditt val när som helst.",
      "Personuppgiftsansvarig är företaget som driver RoslagsTak. Namn, organisationsnummer och adress står under Impressum. Läs mer om vilka uppgifter vi sparar, varför, hur länge och vilka rättigheter du har längre ned på sidan.",
    ],
    links: primaryLinks,
  },
  "/projekt": {
    title: "Referensjobb – riktiga takprojekt i Roslagen",
    description:
      "Se riktiga takprojekt vi har utfört i Roslagen, med bilder och fakta om material, omfattning och plats.",
    h1: "Riktiga takprojekt i Roslagen",
    intro: "Här visar vi jobb vi har utfört, med kundens samtycke. Riktiga bilder, riktiga material.",
    paragraphs: [
      "Nytt tak på Blidö: nya betongpannor från Benders i svart, sommaren 2026.",
      "Nytt tak på Singö i Norrtälje kommun: betongpannor på huvudtaket och TP20-plåt på de lägre takdelarna, september 2026.",
      "Nytt tak i Grisslehamn: komplett takbyte på ett hus i Grisslehamn i Norrtälje kommun, med svarta betongpannor från Benders. Taket är 120 kvadratmeter.",
    ],
    links: [...primaryLinks, { href: "/projekt/takrenovering-blido", label: "Nytt tak på Blidö" }, { href: "/projekt/takbyte-singo", label: "Nytt tak på Singö" }, { href: "/projekt/takbyte-grisslehamn", label: "Nytt tak i Grisslehamn" }],
    breadcrumbs: [{ name: "Startsidan", path: "/", visibleName: "Hem" }, { name: "Referensjobb", path: "/projekt" }],
  },
  "/takproblem": {
    title: "Takproblem – tecken, orsaker och vad du gör",
    description:
      PROBLEM_PAGE_TEXT.hubMeta,
    h1: "Vanliga takproblem – så känner du igen dem",
    intro:
      PROBLEM_PAGE_TEXT.hubIntro,
    paragraphs: problems.map((p) => `${p.title}: ${p.intro}`),
    links: [...primaryLinks, ...problems.map((p) => ({ href: `/takproblem/${p.slug}`, label: p.title }))],
    breadcrumbs: [
      { name: "Startsidan", path: "/", visibleName: "Hem" },
      { name: "Takproblem", path: "/takproblem" },
    ],
  },
  "/material": {
    title: "Takmaterial – betongpannor, lertegel, plåt och falsat",
    description:
      "Jämför takmaterial: betongpannor, lertegel, TP20-plåt och dubbelfalsat plåttak. Vikt, synliga skruvar och vad som passar ditt hus.",
    h1: "Takmaterial – vad passar ditt hus?",
    intro:
      "Betongpannor, lertegel, plåt och falsat har olika utseende, vikt och underhållsbehov. Här går vi igenom vad som skiljer dem åt.",
    paragraphs: [
      ...materials.map((m) => `${m.title}: ${m.hubDescription}`),
      "Vilket material som passar ditt hus beror på taket, lutningen, huset och uttrycket du vill ha. Boka en kostnadsfri takkontroll utan förpliktelser. En av våra säljare tittar på taket på plats, och behöver taket åtgärdas får du en offert med fast pris.",
    ],
    links: [...primaryLinks, ...materials.map((m) => ({ href: m.href, label: m.title }))],
    breadcrumbs: [
      { name: "Startsidan", path: "/", visibleName: "Hem" },
      { name: "Material", path: "/material" },
    ],
  },
  "/tjanster/taktvatt": {
    title: TAKTVATT_TITLE,
    description: TAKTVATT_META,
    h1: TAKTVATT_H1,
    intro: TAKTVATT_INTRO,
    paragraphs: [],
    links: [...primaryLinks, ...serviceLinks, { href: "/taklaggare-bollstanas", label: "Takläggare i Bollstanäs" }],
  },
};

/** Lägger sidans FAQ-avsnitt (rubrik, ingress, frågor som H3 och svar) sist i den statiska texten, plus FAQPage-schema. */
const withFaqSection = (page: PrerenderPage, path: string, heading: string, intro: string, faqs: { question: string; answer: string }[]): PrerenderPage => {
  const start = page.paragraphs.length;
  const headingAt: Record<number, 2 | 3> = { ...(page.headingAt ?? {}), [start]: 2 };
  faqs.forEach((_, k) => { headingAt[start + 2 + 2 * k] = 3; });
  return {
    ...page,
    paragraphs: [...page.paragraphs, heading, intro, ...faqs.flatMap((f) => [f.question, stripInlineMd(f.answer)])],
    headingAt,
    jsonLd: [...(page.jsonLd ?? []), faqLd(faqs, path)],
  };
};
const HOME_FAQ_HEADING = "Frågor om takbyte i Stockholm och Roslagen";
const HOME_FAQ_INTRO = "Svar på de vanligaste frågorna om takbyte, takrenovering och takläggning i skärgården.";
// Samma FAQ som components/FAQ.tsx visar på startsidan och på /offert, och som ProcessPage.tsx visar på /hur-det-gar-till.
staticPages["/"] = withFaqSection(staticPages["/"], "/", HOME_FAQ_HEADING, HOME_FAQ_INTRO, homeFaqs);
staticPages["/offert"] = withFaqSection(staticPages["/offert"], "/offert", HOME_FAQ_HEADING, HOME_FAQ_INTRO, homeFaqs);
staticPages["/hur-det-gar-till"] = withFaqSection(
  staticPages["/hur-det-gar-till"],
  "/hur-det-gar-till",
  "Frågor om hur ett takbyte går till",
  "Tid, bygglov, boende under arbetet och vad som händer när vi hittar skador under det gamla taket.",
  processFaqs,
);

const truncateAtWord = (text: string, maxLen: number): string =>
  text.length <= maxLen ? text : `${text.slice(0, maxLen).replace(/\s+\S*$/, "")}…`;

const serviceIntro = (title: string, description: string): PrerenderPage => ({
  title: `${title} i Roslagen & Storstockholm`,
  description: truncateAtWord(
    `${description} Fast pris efter kostnadsfri takkontroll, 20 års garanti. Ring ${PHONE}.`,
    158,
  ),
  h1: `${title} i Roslagen`,
  intro: description,
  paragraphs: [
    `RoslagsTak utför ${title.toLowerCase()} och tar uppdrag i Roslagen och Storstockholm. Vi lämnar 20 års garanti på det arbete vi utför.`,
    "Vi lämnar fast pris efter kostnadsfri takkontroll. ROT-avdraget på 30 % av arbetskostnaden dras direkt på fakturan.",
    `Ring ${PHONE} eller begär kostnadsfri offert — vi svarar inom 24 timmar.`,
  ],
  links: [...primaryLinks, ...serviceLinks, ...locationLinks.slice(0, 24)],
});

const NEARBY_PROJECT_MAX_KM = 30;
/** Orter närmare basen än så här (km) får ingen avståndsmening i geoFactsParagraph. */
const NARA_BASEN_KM = 5;

/**
 * Datadriven stycke för LOCATION-sidor (Marknadschefens beslut 2026-09-29, efter fyndet att 25
 * ortspar hade Jaccard > 0,8 efter maskering av ortsnamnet): avstånd till Norrtälje/Täby, region
 * och grannorter, ev. referensjobb, och vilka tjänst+ort-sidor som faktiskt är indexerade här.
 * Byggt av riktig data (locations.ts, projectSummaries, thin-combos.ts) — aldrig malltext med bara
 * ortnamnet bytt, vilket var precis vad som orsakade dubbletterna.
 */
const geoFactsParagraph = (loc: (typeof locations)[number]): string => {
  const prep = ortPrep(loc);
  const parts: string[] = [
    // Orter nära basen (under 5 km) får inte avståndsledet: "Norrtälje ligger cirka 1 km från vår bas i Norrtälje" är meningslöst (AG3).
    // Övriga: "<Ort> ligger cirka <X> km från vår bas i Norrtälje." (Innehåll 7b: "tillhör <region>" säger att orten hör till ett område som bara finns i vår indelning)
    `${distanceFromBaseKm(loc) < NARA_BASEN_KM ? `${loc.name} tillhör ${loc.region}` : `${loc.name} ligger cirka ${Math.round(distanceFromBaseKm(loc))} km fågelvägen från vår bas i Norrtälje`}. Närmaste orter i vårt område: ${loc.nearbyLocations.join(", ")}.`,
  ];

  // Referensjobbet har flyttats till referensMening (location-referens.ts), efter områdestextens första stycke (paket 79).

  const indexedServiceNames = hasServiceCombos(loc.region)
    ? [...new Set(combos.filter((c) => c.locationSlug === loc.slug && !isThinCombo(c.serviceSlug, loc)).map((c) => c.serviceName))]
    : [];
  if (indexedServiceNames.length > 0) {
    parts.push(`Vi har egna sidor för ${indexedServiceNames.join(", ")} ${prep} ${loc.name}.`);
  }

  return parts.join(" ");
};

/** Important on-page text for a route, or null when the route has no prerender. */
/** Sidans innehåll utan SEO CC-tillägg (innehall.json): basen som tilläggen kontrolleras mot. */
export const prerenderContentRaw = (path: string): PrerenderPage | null => {
  const clean = path === "/" ? "/" : path.replace(/\/+$/, "").toLowerCase();

  if (clean === "/tjanster/taktvatt") {
    // Kort text tills Vidar har svarat på 10i (backlog 1cl): rubriker, stycken och FAQ ur data/taktvatt-text.ts
    return {
      ...staticPages[clean],
      ...buildBody([
        ...TAKTVATT_SECTIONS.flatMap((s) => [{ h: s.heading }, ...s.paragraphs.map(stripInlineMd)]),
        { h: "Vanliga frågor om taktvätt" },
        ...TAKTVATT_FAQS.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
      ]),
      links: [...staticPages[clean].links, ...faqLinks(TAKTVATT_FAQS)],
      jsonLd: [faqLd(TAKTVATT_FAQS, "/tjanster/taktvatt")],
    };
  }
  if (staticPages[clean]) return staticPages[clean];

  if (clean.startsWith("/tjanster/")) {
    const slug = clean.slice("/tjanster/".length);
    const service = services.find((s) => s.slug === slug);
    if (!service) return null;
    // Hela den synliga texten ur samma datamodul som ServiceDetail.tsx (fas 2.50 P0, paritetstestat).
    const sp = serviceStaticPage(slug, services);
    if (!sp) return null;
    const schemas = serviceSchemaNodes(slug, services);
    return {
      title: sp.title,
      description: sp.description,
      h1: sp.h1,
      intro: sp.intro,
      inlineLinks: SERVICE_EXTRAS[slug] ? SERVICE_EXTRAS[slug].faqs.flatMap((f) => inlineMdLinks(f.answer)) : undefined,
      // Omdömesbandet sist (GoogleReviews i ServiceDetail.tsx), utanför serviceStaticPage eftersom paritetstestet renderar sidan utan omdömesbandet (AG1, paket 21)
      ...(() => {
        const rev = buildBody([{ h: GOOGLE_REVIEWS_TEXT.title }, GOOGLE_REVIEWS_TEXT.ingress]);
        const n = sp.paragraphs.length;
        return {
          paragraphs: [...sp.paragraphs, ...rev.paragraphs],
          headingAt: { ...sp.headingAt, ...Object.fromEntries(Object.entries(rev.headingAt).map(([k, v]) => [Number(k) + n, v])) },
        };
      })(),
      links: [
        ...primaryLinks,
        ...serviceLinks,
        ...locationLinks.slice(0, 24),
        ...sp.relatedLinks.map((l) => ({ href: l.to, label: l.label })),
        ...(SERVICE_EXTRAS[slug] ? SERVICE_EXTRAS[slug].faqs.flatMap((f) => inlineMdLinks(f.answer)).filter((l) => !sp.relatedLinks.some((r) => r.to === l.href)) : []),
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/", visibleName: "Hem" },
        { name: "Tjänster", path: "/#tjanster" },
        { name: service.title, path: `/tjanster/${slug}` },
      ],
      jsonLd: [schemas.service, schemas.howTo, ...(SERVICE_EXTRAS[slug] ? [faqLd(SERVICE_EXTRAS[slug].faqs, clean)] : slug === "eternit-asbest" ? [faqLd(eternitFaqs, clean)] : [])],
    };
  }

  if (clean.startsWith("/takproblem/")) {
    const problem = problems.find((p) => p.slug === clean.slice("/takproblem/".length));
    if (!problem) return null;
    const problemSections: { key: keyof typeof problem; heading: string }[] = [
      { key: "symptom", heading: "Symptom" },
      { key: "orsaker", heading: "Vanliga orsaker" },
      { key: "akut", heading: "När är det akut?" },
      { key: "undersokning", heading: "Så undersöks det" },
      { key: "atgarder", heading: ATGARDER_RUBRIK },
      { key: "gorInteSjalv", heading: "Gör inte själv" },
    ];
    return {
      title: problem.metaTitle,
      description: problem.metaDescription,
      h1: problem.title,
      intro: problem.intro,
      ...buildBody([
        ...problemSections.flatMap((s) => [
          { h: s.heading, suffix: s.heading.endsWith("?") ? "" : ":" },
          s.key === "atgarder" ? `${problem.atgarder} ${ATGARDER_RAD}` : (problem[s.key] as string),
        ]),
        SAKERHETSRUTA,
        // Exempelrutan, uppmaningen, områdesrubriken och "Fler takproblem" som i ProblemPage.tsx (AG1, paket 25)
        ...(problem.relatedProject && projectSummaries.find((p) => p.slug === problem.relatedProject)
          ? [PROBLEM_PAGE_TEXT.exampleHeading, PROBLEM_PAGE_TEXT.exampleText(projectSummaries.find((p) => p.slug === problem.relatedProject)!.material), projectSummaries.find((p) => p.slug === problem.relatedProject)!.title]
          : []),
        PROBLEM_PAGE_TEXT.ctaText,
        PROBLEM_PAGE_TEXT.areasHeading,
        { h: PROBLEM_PAGE_TEXT.relatedTitle },
        PROBLEM_PAGE_TEXT.relatedIntro,
      ]),
      links: [
        ...primaryLinks,
        { href: "/takproblem", label: "Alla takproblem" },
        ...problem.related.map((r) => ({ href: r.to, label: r.label })),
        { href: takkontrollLink.to, label: takkontrollLink.label },
        ...regionLinksForProblems().map((r) => ({ href: r.to, label: r.label })),
        ...guidesForTitle(problem.title, 2).map((g) => ({ href: `/blogg/${g.slug}`, label: g.title })),
        ...MONEY_LINKS,
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/" },
        { name: "Takproblem", path: "/takproblem" },
        { name: problem.title, path: `/takproblem/${problem.slug}` },
      ],
    };
  }

  if (clean.startsWith("/material/")) {
    const material = materials.find((m) => m.slug === clean.slice("/material/".length) && m.detail);
    if (!material || !material.detail) return null;
    const d = material.detail;
    const materialSections: { key: keyof typeof d; heading: string }[] = [
      { key: "funktion", heading: "Funktion" },
      { key: "anvandning", heading: "Användning" },
      { key: "livslangd", heading: "Livslängd" },
      { key: "fordelar", heading: "Fördelar" },
      { key: "nackdelar", heading: "Nackdelar" },
      { key: "passarNar", heading: "Passar när" },
      { key: "underhall", heading: "Underhåll" },
      { key: "vanligaFel", heading: "Vanliga fel" },
      { key: "delAvTaksystemet", heading: "Del av taksystemet" },
    ];
    const MATERIAL_OG_IMAGES: Record<string, { src: string; alt: string }> = {
      betongpannor: { src: "/og/material-betongpannor.jpg", alt: "Närbild på svart betongpannetak med vågprofil" },
      "tp20-plattak": { src: "/og/material-tp20-plattak.jpg", alt: "Närbild på trapetsprofilerad TP20-plåt" },
    };
    const og = MATERIAL_OG_IMAGES[material.slug];
    return {
      title: d.metaTitle,
      description: d.metaDescription,
      h1: material.title,
      intro: MATERIAL_KORT_SVAR[material.slug] ? `${stripInlineMd(MATERIAL_KORT_SVAR[material.slug])} ${d.intro}` : d.intro,
      inlineLinks: [
        ...(MATERIAL_PRISAVSNITT[material.slug]?.stycken.flatMap(inlineMdLinks) ?? []),
        ...(MATERIAL_EXTRAS[material.slug] ? MATERIAL_EXTRAS[material.slug].faqs.flatMap((f) => inlineMdLinks(f.answer)) : []),
      ],
      ...buildBody([
        ...materialSections.flatMap((s) => [{ h: s.heading, suffix: ":" }, stripInlineMd(d[s.key] as string)]),
        ...(MATERIAL_EXTRAS[material.slug] ? [] : [{ h: "Kostnadsdrivare", suffix: ":" }, d.kostnadsdrivare]),
        ...(MATERIAL_PRISAVSNITT[material.slug]
          ? [{ h: MATERIAL_PRISAVSNITT[material.slug].rubrik }, ...prisAvsnittForSpegel(MATERIAL_PRISAVSNITT[material.slug], stripInlineMd)]
          : []),
        ...(MATERIAL_EXTRAS[material.slug]
          ? [
              ...MATERIAL_EXTRAS[material.slug].blocks.flatMap((b) => [
                { h: b.heading },
                ...b.items.flatMap((it) => (typeof it === "string" ? [stripInlineMd(it)] : it.list.map(stripInlineMd))),
              ]),
              { h: MATERIAL_PAGE_TEXT.readMoreHeading },
              MATERIAL_PAGE_TEXT.ctaText,
              { h: MATERIAL_EXTRAS[material.slug].faqHeading },
              ...MATERIAL_EXTRAS[material.slug].faqs.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
            ]
          : []),
        ...(d.hallIsar ? [`Håll isär: ${d.hallIsar}`] : []),
        ...(d.hosOss && !MATERIAL_EXTRAS[material.slug] ? [`Hos oss: ${d.hosOss}`] : []),
        // Uppmaningen och "Fler material" i samma ordning som MaterialPage.tsx (AG1, paket 22)
        ...(MATERIAL_EXTRAS[material.slug] ? [] : [MATERIAL_PAGE_TEXT.ctaText]),
        { h: MATERIAL_PAGE_TEXT.relatedTitle },
        RELATED_LINKS_INTRO,
      ]),
      ogImage: og?.src,
      ogImageAlt: og?.alt,
      jsonLd: MATERIAL_EXTRAS[material.slug] ? [faqLd(MATERIAL_EXTRAS[material.slug].faqs, clean)] : undefined,
      links: [
        ...primaryLinks,
        { href: "/material", label: "Alla material" },
        { href: "/priser", label: "Priser för takarbeten" },
        ...(!MATERIAL_PRISAVSNITT[material.slug] && MATERIAL_PRIS_LANK[material.slug]
          ? [{ href: MATERIAL_PRIS_LANK[material.slug].to, label: MATERIAL_PRIS_LANK[material.slug].label }]
          : []),
        ...(MATERIAL_PRISAVSNITT[material.slug]?.stycken.flatMap(inlineMdLinks) ?? []),
        ...(MATERIAL_EXTRAS[material.slug]?.blocks.flatMap((b) => b.items.flatMap((it) => (typeof it === "string" ? [it] : it.list)).flatMap(inlineMdLinks)) ?? []),
        ...(MATERIAL_EXTRAS[material.slug]?.links?.map((l) => ({ href: l.to, label: l.label })) ?? []),
        ...faqLinks(MATERIAL_EXTRAS[material.slug]?.faqs ?? []),
        ...projectSummaries.filter((p) => (p.materialSlugs as string[]).includes(material.slug)).map((p) => ({ href: `/projekt/${p.slug}`, label: p.title })),
        ...guidesForTitle(material.title, 2).map((g) => ({ href: `/blogg/${g.slug}`, label: g.title })),
        ...MONEY_LINKS,
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/", visibleName: "Hem" },
        { name: "Material", path: "/material" },
        { name: material.title, path: material.href },
      ],
    };
  }

  if (clean.startsWith("/projekt/")) {
    const projectSlug = clean.slice("/projekt/".length);
    const project = projectSummaries.find((p) => p.slug === projectSlug);
    if (!project) return null;
    // Samma sektionsindelning som src/pages/ProjectPage.tsx: beskrivningen delas efter fetstilta ledord.
    const parts = project.description.map((p) => {
      const m = p.match(/^\*\*(.+?)\.\*\*\s*([\s\S]*)$/);
      return m ? { lead: m[1] as string | null, body: m[2] } : { lead: null as string | null, body: p };
    });
    const intro = parts[0] && parts[0].lead === null ? parts[0] : null;
    const rest = parts.slice(intro ? 1 : 0);
    const SPECIAL = new Set(["Så jobbar vi", "Så arbetar vi", "Tre jobb att jämföra", "Fler jobb", "Vad som ingick"]);
    const included = rest.filter((p) => p.lead && !SPECIAL.has(p.lead));
    const includedNote = rest.find((p) => p.lead === "Vad som ingick");
    const compare = rest.find((p) => p.lead === "Tre jobb att jämföra");
    const process = rest.find((p) => p.lead === "Så jobbar vi" || p.lead === "Så arbetar vi");
    const moreJobs = rest.find((p) => p.lead === "Fler jobb");
    const closing = rest.filter((p) => !p.lead);
    const paragraphs: string[] = [];
    const headingAt: Record<number, 2 | 3> = {};
    const h = (text: string, level: 2 | 3) => {
      headingAt[paragraphs.length] = level;
      paragraphs.push(text);
    };
    const heroCaption = (project as { heroCaption?: string }).heroCaption ?? project.heroAlt;
    const facts = (project as { facts?: { label: string; value: string }[] }).facts ?? [];
    const area = (project as { area?: string }).area;
    const images: NonNullable<PrerenderPage["images"]> = {
    };
    paragraphs.push(heroCaption);
    // Faktarutan som etikett och värde i egna stycken (dt/dd i ProjectPage.tsx), i samma ordning som på sidan (AG1, paket 24)
    paragraphs.push(
      "Ort", `${project.locationName.split(",")[0]}, Norrtälje kommun`,
      "Jobb", project.serviceName,
      ...(area ? ["Yta", area] : []),
      "Material", project.material,
      ...facts.flatMap((x) => [x.label, x.value]),
      ...(project.period ? ["Utfört", project.period] : []),
    );
    if (intro) {
      h("Om jobbet", 2);
      paragraphs.push(stripInlineMd(intro.body));
    }
    if (included.length > 0 || includedNote) {
      h("Vad som ingick", 2);
      if (includedNote) paragraphs.push(stripInlineMd(includedNote.body));
      for (const p of included) {
        h(p.lead as string, 3);
        paragraphs.push(stripInlineMd(p.body));
      }
    }
    if (compare) {
      h(compare.lead as string, 2);
      paragraphs.push(stripInlineMd(compare.body));
    }
    // Bildgalleriet: rubrik och bildtexter (img.alt), som i ProjectPage.tsx
    const galleryAlts = (project as { galleryAlts?: string[] }).galleryAlts ?? [];
    if (galleryAlts.length > 0) {
      h("Bilder från jobbet", 2);
      paragraphs.push(...galleryAlts);
    }
    if (process) {
      h(process.lead as string, 2);
      for (const para of process.body.split("\n\n")) paragraphs.push(stripInlineMd(para));
    }
    if (moreJobs) {
      h(moreJobs.lead as string, 2);
      paragraphs.push(stripInlineMd(moreJobs.body));
    }
    for (const p of closing) paragraphs.push(stripInlineMd(p.body));
    h("Boka en kostnadsfri takkontroll utan förpliktelser", 2);
    paragraphs.push("Svar inom 24 timmar.");
    h("Fler projekt och tjänster", 2);
    paragraphs.push(RELATED_LINKS_INTRO);
    return {
      title: `${project.title} — referensjobb`,
      description: (project as { metaDescription?: string }).metaDescription ?? project.summary,
      h1: project.title,
      intro: project.summary,
      paragraphs,
      headingAt,
      images,
      links: [
        ...primaryLinks,
        { href: "/projekt", label: "Alla referensjobb" },
        { href: `/tjanster/${project.serviceSlug}`, label: project.serviceName },
        { href: `/taklaggare-${project.locationSlug}`, label: projektOrtLank(project) },
        { href: "/takbyte-norrtalje", label: "Byta tak i Norrtälje" },
        // Knapprad efter faktarutan i ProjectPage.tsx (förslag till Vidar)
        { href: "/takkontroll", label: "Boka kostnadsfri takkontroll" },
        { href: "tel:+46701543639", label: "Ring 070-154 36 39" },
        ...project.description.flatMap(inlineMdLinks),
      ],
      ogImage: project.ogImage,
      ogImageAlt: project.ogImageAlt,
      breadcrumbs: [
        { name: "Startsidan", path: "/", visibleName: "Hem" },
        { name: "Referensjobb", path: "/projekt" },
        { name: project.title, path: `/projekt/${project.slug}` },
      ],
    };
  }

  if (clean.startsWith("/blogg/")) {
    const post = blogPosts.find((p) => p.slug === clean.slice("/blogg/".length));
    if (!post) return null;
    return {
      title: post.title,
      description: post.excerpt,
      h1: post.title,
      intro: post.excerpt,
      // Guidens text, därefter mallens fasta block i BlogPost.tsx ordning (AD4): rutan, länkrubriken, uppmaningen och relaterade guider
      ...buildBody([
        ...guideContent(post).map((p) => (isHeading(p) ? { h: stripInlineMd(p) } : stripInlineMd(p))),
        ...(blogHasAside(post.content.length) ? [`${BLOG_TEMPLATE.asideLead} ${BLOG_TEMPLATE.asideRest}`] : []),
        { h: BLOG_TEMPLATE.linksHeading },
        { h: BLOG_TEMPLATE.ctaHeading },
        BLOG_TEMPLATE.ctaText,
        ...(relatedPosts(post, 4).length ? [{ h: BLOG_TEMPLATE.relatedHeading }] : []),
        ...relatedPosts(post, 4).flatMap((p) => [{ h: p.title, level: 3 as const }, p.excerpt]),
      ]),
      links: [
        ...primaryLinks,
        ...guideContent(post).flatMap(inlineMdLinks),
        ...relatedForPost(post).map((r) => ({ href: r.to, label: r.label })),
        ...MONEY_LINKS,
        ...relatedPosts(post, 4).map((p) => ({ href: `/blogg/${p.slug}`, label: p.title })),
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/" },
        { name: "Blogg", path: "/blogg" },
        { name: post.title, path: `/blogg/${post.slug}` },
      ],
      jsonLd: [buildBlogPostingSchema(post)],
    };
  }

  if (clean === "/omraden") {
    return {
      title: "Våra områden — Roslagen, Storstockholm och Mälardalen",
      description: "Takbyte, takomläggning och takrenovering i Roslagen, Storstockholm och Mälardalen. Välj din ort och boka kostnadsfri takkontroll.",
      h1: "Takläggare i Roslagen, Storstockholm och Mälardalen",
      intro: "RoslagsTak tar uppdrag med takbyte, takomläggning och takrenovering i Roslagen, Storstockholm och Mälardalen.",
      paragraphs: [
        "Välj ditt område nedan för att läsa om husen där och hur du bokar en takkontroll.",
        `Ring ${PHONE} för kostnadsfri takkontroll och fast pris.`,
      ],
      links: [
        ...primaryLinks,
        ...Object.entries(regionSlugs).map(([region, slug]) => ({
          href: `/omraden/${slug}`,
          label: regionLinkLabel(region),
        })),
        ...locationLinks,
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/" },
        { name: "Områden", path: "/omraden" },
      ],
    };
  }

  if (clean.startsWith("/omraden/")) {
    const region = regionBySlug(clean.slice("/omraden/".length));
    if (!region) return null;
    const places = locations.filter((l) => l.region === region);
    const rt = regionTexts[region];
    return {
      title: rt?.title ?? `Takläggare i ${region}`,
      description: rt?.description ?? `Takbyte, takrenovering och plåtarbeten i ${region} — ${places.length} orter. Fast pris efter kostnadsfri takkontroll, 20 års garanti. Ring ${PHONE}.`,
      h1: rt?.h1 ?? `Takläggare i ${region}`,
      // Länkar i introt (sökordsluckor, grind 418): texten utan markdown, länkarna som inlineLinks och i länklistan
      intro: stripInlineMd(rt?.intro ?? regionIntros[region] ?? `Takbyte, takrenovering och plåtarbeten i ${region}.`),
      inlineLinks: rt?.intro ? inlineMdLinks(rt.intro) : undefined,
      ...buildBody([
        ...(rt ? rt.body.map((p) => (isHeading(p) ? { h: stripInlineMd(p) } : stripInlineMd(p))) : []),
        ...(villaAreasParagraph(regionSlugs[region]) ? [villaAreasParagraph(regionSlugs[region])!] : []),
        { h: `Orter i ${region}` }, // samma rubrik som RegionPage.tsx har över ortslistan (länkarna kommer i links)
        `Vi tar uppdrag i ${places.length} orter i området. Ring ${PHONE} för kostnadsfri takkontroll och fast pris.`,
        // Omdömesbandet, "Nästa steg" och länktexten sist, som i RegionPage.tsx (AG1, paket 23)
        { h: GOOGLE_REVIEWS_TEXT.title },
        GOOGLE_REVIEWS_TEXT.ingress,
        { h: REGION_PAGE_TEXT.nextTitle },
        REGION_PAGE_TEXT.nextIntro,
        REGION_PAGE_TEXT.allRegionsLink,
      ]),
      links: [
        ...primaryLinks,
        { href: "/omraden", label: "Alla områden i Roslagen och Storstockholm" },
        ...villaAreaLinks(regionSlugs[region]),
        ...(rt?.intro ? inlineMdLinks(rt.intro) : []),
        ...(rt ? rt.body.flatMap(inlineMdLinks) : []),
        ...(regionNeighbors[region] ?? []).map((n) => ({ href: `/omraden/${regionSlugs[n]}`, label: regionLinkLabel(n) })),
        ...(REGION_EXTRA_LINKS[region] ?? []),
        ...synligaOrter(places).map((l) => ({
          href: `/taklaggare-${l.slug}`,
          label: `Takläggare ${ortPrep(l)} ${l.name}`,
        })),
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/" },
        { name: "Områden", path: "/omraden" },
        { name: region, path: clean },
      ],
    };
  }

  if (clean.startsWith("/brf/")) {
    const slug = clean.slice("/brf/".length);
    const loc = (brfLocationSlugs as readonly string[]).includes(slug)
      ? locations.find((l) => l.slug === slug)
      : undefined;
    if (!loc) return null;
    const prep = ortPrep(loc);
    const brfPlaceFaqs = brfFaqsFor({ name: loc.name, prep });
    return {
      title: `Takbyte BRF ${prep} ${loc.name} – bostadsrättsföreningar`,
      description: `Takbyte och takkontroll för bostadsrättsföreningar ${prep} ${loc.name}. Fast pris efter kostnadsfri takkontroll och 20 års garanti.`,
      h1: `Takbyte för bostadsrättsföreningar ${prep} ${loc.name}, med underlag styrelsen kan besluta på`,
      intro: brfHeroIntro({ name: loc.name }),
      ...brfBody({
        place: { prep, name: loc.name },
        nearby: loc.nearbyLocations
          .map((name) => locations.find((l) => l.name === name))
          .filter((l): l is NonNullable<typeof l> => !!l)
          .filter((l) => (brfLocationSlugs as readonly string[]).includes(l.slug))
          .map((l) => l.name),
        extra: [`Ring ${PHONE} eller boka takkontroll på /brf/${loc.slug}. Vi svarar inom 24 timmar.`],
        faqs: brfPlaceFaqs,
      }),
      jsonLd: [faqLd(brfPlaceFaqs, clean)],
      links: [
        ...primaryLinks,
        { href: "/brf", label: "BRF & fastigheter" },
        // P1-6: ingen länk till en avindexerad ortssida (Mälardalens sex orter), bara texten
        ...(ortAvindexerad(loc.slug) ? [] : [{ href: `/taklaggare-${loc.slug}`, label: `Takläggare ${prep} ${loc.name}` }]),
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/", visibleName: "Hem" },
        { name: "BRF & fastigheter", path: "/brf" },
        { name: `BRF ${prep} ${loc.name}`, path: clean },
      ],
    };
  }

  if (clean.startsWith("/taklaggare-")) {
    const rawLoc = locations.find((l) => l.slug === clean.slice("/taklaggare-".length));
    if (!rawLoc) return null;
    const mall = usesMall(rawLoc);
    const loc = applyMall(rawLoc);
    const prep = ortPrep(loc);
    // Paket 72: mallavsnitt som sidans egen text redan ersätter (location-slim.ts), samma lista som LocationPage.tsx läser.
    const slim = slimFor(loc.slug);
    // Säljsidorna (saljsidor.ts): samma data som LocationPage.tsx
    const saljsida = saljsidaFor(loc.slug);
    const locationFaqs = slimFragor(loc.slug, generateLocationFAQs(loc.name, prep, loc.isIsland, loc.uniqueFAQ, egnaFaqFor(loc.slug)));
    const referensMd = mall || slim.utanReferensmening ? null : referensMening(loc, prep);
    const regionHref = regionSlugs[loc.region] ? `/omraden/${regionSlugs[loc.region]}` : "/omraden";
    return {
      title: ortSeoOverrides[loc.slug]?.title ?? `Takläggare ${prep} ${loc.name} — Takbyte & Takrenovering`,
      description: ortSeoOverrides[loc.slug]?.description ?? (mall ? loc.description : loc.isIsland
        ? OAR_UTAN_BILVAG.includes(loc.slug)
          ? `Takläggare ${prep} ${loc.name}. Takfirma med bas i Norrtälje. Fast pris i offerten och 20 års garanti. Berätta var huset ligger när du hör av dig.`
          : `Takläggare ${prep} ${loc.name}. Takfirma med bas i Norrtälje. Kostnadsfri takkontroll utan förpliktelser, fast pris i offerten och 20 års garanti.`
        : isNearBase(loc)
          ? `${loc.primaryKeyword} — takbyte & takrenovering ${prep} ${loc.name}. Fast pris efter kostnadsfri takkontroll, 20 års garanti.`
          : `${loc.primaryKeyword} — takbyte & takrenovering ${prep} ${loc.name}. Fast pris efter kostnadsfri takkontroll, 20 års garanti.`),
      h1: loc.h1Override ??
        (loc.parentLocation
          ? `Takläggare ${prep} ${loc.name}, ${loc.parentLocation.name}`
          : `Takläggare ${prep} ${loc.name} — takbyte & takrenovering`),
      intro: saljsida ? saljsida.topp[0] : radUnderRubrik(loc, prep, mall),
      inlineLinks: saljsida ? [...saljsidaLankar(saljsida), ...inlineMdLinks(kommunInlankarMd(loc.slug))] : referensMd || kommunInlankarMd(loc.slug) || inlineMdLinks(loc.longDescription).length ? [...(referensMd ? inlineMdLinks(referensMd) : []), ...inlineMdLinks(kommunInlankarMd(loc.slug)), ...inlineMdLinks(loc.longDescription)] : undefined,
      ...buildBody([
        ...(saljsida ? [...saljsidaItems(saljsida), ...(kommunInlankarMd(loc.slug) ? [stripInlineMd(kommunInlankarMd(loc.slug))] : [])] : [
          // Paket 130b: rubriken som LocationPage.tsx ritar före sidans text. På sidor med egen text och avstängda mallavsnitt (location-slim.ts) fanns den bara i React, eftersom ordet annars stod i de avsnitt som är borta.
          ...(Object.keys(slim).length ? [{ h: `Takbyte och takrenovering ${prep} ${loc.name}`, level: 2 as const }] : []),
          stripInlineMd(loc.longDescription), // Bromma (gren 152) har länkar i sin text; LocationPage.tsx ritar longDescription med renderInline
          ...(referensMd ? [stripInlineMd(referensMd)] : []),
          // gren 200: länkmening till kommunens ägarsida (kommun-inlankar.ts), samma stycke som LocationPage.tsx ritar efter referensstycket
          ...(kommunInlankarMd(loc.slug) ? [stripInlineMd(kommunInlankarMd(loc.slug))] : []),
          ...(loc.extraContent ? [loc.extraContent] : []),
          ...(loc.extraSections ?? []).flatMap((sec) => [{ h: sec.heading, level: 3 as const, suffix: "." }, ...sektionsStycken(sec.text).map(stripInlineMd)]),
          ...(loc.process
            ? [
                { h: "Så går det till", level: 3 as const, suffix: "." },
                // En rad per steg (som listpunkterna i LocationPage.tsx), utan siffra: ordningen är textens ordning
                ...loc.process.steps.map((st) => st.replace(/\*\*/g, "")),
                ...loc.process.paragraphs,
              ]
            : []),
          // Faktarutan: etikett och värde som egna stycken (dt/dd i LocationPage.tsx)
          ...(loc.factBox ? loc.factBox.flatMap((f) => [f.label, f.value]) : []),
          ...(loc.sourceLink ? [`Källa: ${loc.sourceLink.label}`] : []),
        ]),
        ...villaAreasBlocks(loc.slug),
        ...(mall || slim.utanGeoFakta ? [] : [geoFactsParagraph(loc)]),
        // Lokala fakta (dt/dd), taktjänster, pris och länkrubrik i samma ordning som LocationPage.tsx (AD5)
        ...(slim.utanOmrade ? [] : buildLocalSections(loc).facts.flatMap((f) => [f.label, f.value])),
        ...(slim.utanTaktjanster ? [] : [{ h: LOCATION_PAGE_TEXT.servicesHeading(prep, loc.name), level: 3 as const }, ...LOCATION_PAGE_TEXT.serviceItems(prep, loc.name)]),
        ...(slim.utanPris ? [] : [{ h: LOCATION_PAGE_TEXT.priceHeading(prep, loc.name), level: 3 as const }, LOCATION_PAGE_TEXT.priceText(prep, loc.name, loc.isIsland)]),
        { h: LOCATION_PAGE_TEXT.linksHeading(prep, loc.name), level: 3 as const },
        // Avsnitten "Varför välja RoslagsTak …" och "Om <ort> och takläggning i <region>" (samma funktion som LocationPage.tsx, AA3).
        ...(saljsida ? [] : locationWhySections(loc, prep, !loc.isIsland && !isNearBase(loc))).filter((s) => !(slim.utanOmOrt && s.id === "om-ort")).flatMap((s) => [{ h: s.heading, level: 3 as const }, s.paragraph]),
        // Hela FAQ:n som sidan visar (samma funktion som LocationPage.tsx), med rubriker, och FAQPage-schema nedan.
        { h: `Vanliga frågor om takbyte ${prep} ${loc.name}`, level: 2 as const },
        ...locationFaqs.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
        `Ring ${PHONE} för en kostnadsfri takkontroll ${prep} ${loc.name}.`,
        // Sidokolumnen och sidans fot i LocationPage.tsx (AD5)
        { h: LOCATION_PAGE_TEXT.asideHeading, level: 3 as const },
        LOCATION_PAGE_TEXT.asideText(prep, loc.name),
        { h: LOCATION_PAGE_TEXT.nearbyHeading, level: 3 as const }, // gren 221: blocket finns alltid (grannar, kommunens sida, regionen)
        ...(prioriteradeOrterFor(loc.slug, synligaOrter(locations), [...synligaOrter(locations.filter((l) => loc.nearbyLocations.includes(l.name))).map((n) => n.slug), ...(loc.parentLocation ? [loc.parentLocation.slug] : [])]).length ? [{ h: LOCATION_PAGE_TEXT.moreLocationsHeading, level: 3 as const }] : []), // gren 221b
        { h: LOCATION_PAGE_TEXT.problemsHeading, level: 3 as const },
        { h: LOCATION_PAGE_TEXT.sidebarServicesHeading, level: 3 as const },
        { h: GOOGLE_REVIEWS_TEXT.title },
        GOOGLE_REVIEWS_TEXT.ingress,
      ]),
      jsonLd: [faqLd(locationFaqs, `/taklaggare-${loc.slug}`)],
      links: medKommunLankar(loc.slug, [
        ...primaryLinks,
        ...MONEY_LINKS,
        // Samma länk som länkraden "Tjänster, priser och guider" i LocationPage.tsx: ägarsidan för "takrenovering pris"
        { href: "/tjanster/takrenovering", label: "Takrenovering" },
        ...faqLinks(locationFaqs),
        { href: regionHref, label: regionLinkLabel(loc.region) },
        ...(loc.parentLocation ? [{ href: `/taklaggare-${loc.parentLocation.slug}`, label: `Takläggare ${ortPrepNamn(loc.parentLocation.name)} ${loc.parentLocation.name}` }] : []),
        ...problemsForLocation(loc.slug).map((p) => ({ href: p.to, label: p.label })),
        ...villaAreaLinks(loc.slug),
        ...projectSummaries.filter((p) => p.locationSlug === loc.slug).map((p) => ({ href: `/projekt/${p.slug}`, label: `Referensjobb: ${p.title}` })),
        // H2: noindex-kombinationer får tjänstens egen indexerbara sida som mål med oförändrad etikett, ompekade visas inte, takmålning behåller sitt mål (combo-links.ts).
        ...combos.filter((c) => c.locationSlug === loc.slug).flatMap((c) => comboLink(c) ?? []).filter((l) => !(SALJSIDA_UTAN_TAKOMLAGGNINGSLANK.includes(loc.slug) && l.href === `/takomlaggning-${loc.slug}`)),
        ...hubLinksFor(loc.slug),
        ...(referensMd ? inlineMdLinks(referensMd) : []),
        ...(saljsida ? [] : inlineMdLinks(loc.longDescription).filter((l) => !villaAreaLinks(loc.slug).some((v) => v.href === l.href))),
        ...(saljsida ? saljsidaLankar(saljsida) : []),
        // Länkar i områdessidans egna avsnitt (LocationPage.tsx renderar section.text med renderInline), t.ex. "Hallstavik" på Norrtälje-sidan (gren 120b, H1)
        // En länk per mål (paket 120 U1): en länk i texten som områdesraderna (villa-areas) redan har ritas inte en andra gång i länklistan
        ...(saljsida ? [] : loc.extraSections ?? []).flatMap((sec) => inlineMdLinks(sec.text)).filter((l) => !villaAreaLinks(loc.slug).some((v) => v.href === l.href)),
        ...loc.nearbyLocations
          .map((name) => locations.find((l) => l.name === name))
          .filter((l): l is (typeof locations)[number] => Boolean(l) && !ortAvindexerad(l.slug) )
          .map((l) => ({
            href: `/taklaggare-${l.slug}`,
            label: `Takläggare ${ortPrep(l)} ${l.name}`,
          })),
        // Gren 221b: de prioriterade ortssidorna (samma urval som blocket "Fler orter" i LocationPage.tsx)
        ...prioriteradeOrterFor(loc.slug, synligaOrter(locations), [...synligaOrter(locations.filter((l) => loc.nearbyLocations.includes(l.name))).map((n) => n.slug), ...(loc.parentLocation ? [loc.parentLocation.slug] : [])]).map((l) => ({
          href: `/taklaggare-${l.slug}`,
          label: `Takläggare ${ortPrep(l)} ${l.name}`,
        })),
      ]),
      breadcrumbs: [
        { name: "Startsidan", path: "/" },
        { name: "Områden", path: "/omraden" },
        { name: loc.region, path: regionHref },
        ...(loc.parentLocation
          ? [{ name: `Takläggare ${ortPrepNamn(loc.parentLocation.name)} ${loc.parentLocation.name}`, path: `/taklaggare-${loc.parentLocation.slug}` }]
          : []),
        { name: `Takläggare ${prep} ${loc.name}`, path: `/taklaggare-${loc.slug}`, visibleName: loc.name },
      ],
    };
  }

  const combo = comboByUrl.get(clean);
  if (combo) {
    const override = comboOverrides[`${combo.serviceSlug}-${combo.locationSlug}`];
    // Frågorna och svaren som ServiceLocationPage visar (samma funktion), med rubriker, och FAQPage-schema.
    // Har briefen en egen frågedel visas inte den genererade FAQ-sektionen, och schemat bygger på briefens frågor (AG2)
    const innehall = medTidOchMaterial(override?.content ?? combo.content, combo);
    const briefFaq = briefFaqs(innehall);
    const comboFaqs = briefFaq
      ? briefFaq.map((f) => ({ question: f.question, answer: stripInlineMd(f.answer) }))
      : generateServiceLocationFAQs(
          combo.serviceName,
          combo.locationName,
          combo.prep,
          locations.find((l) => l.slug === combo.locationSlug)?.isIsland || false,
        );
    return {
      title: override?.title ?? comboDefaultTitle(combo),
      description: override?.description ?? combo.description,
      h1: comboDefaultH1(combo),
      intro: override?.description ?? combo.description,
      ...buildBody([
        ...innehall.map(stripInlineMd),
        // Relaterade tjänster-rubriken ligger före frågorna, precis som i ServiceLocationPage.tsx (AG1)
        { h: SERVICE_LOCATION_TEXT.relatedHeading(combo.prep, combo.locationName) },
        ...(briefFaq
          ? []
          : [
              { h: `Vanliga frågor om ${combo.serviceName.toLowerCase()} ${combo.prep} ${combo.locationName}` },
              ...comboFaqs.flatMap((f) => [{ h: f.question, level: 3 as const }, stripInlineMd(f.answer)]),
            ]),
        // Sidokolumnen, ortlistans rubrik och omdömesbandet i samma ordning som på sidan
        { h: SERVICE_LOCATION_TEXT.asideHeading, level: 3 as const },
        SERVICE_LOCATION_TEXT.asideText(combo.serviceName, combo.prep, combo.locationName),
        ...(locations.find((l) => l.slug === combo.locationSlug)?.nearbyLocations.some((n) => locations.some((l) => l.name === n && !ortAvindexerad(l.slug)))
          ? [{ h: SERVICE_LOCATION_TEXT.nearbyHeading(combo.serviceName), level: 3 as const }]
          : []),
        { h: SERVICE_LOCATION_TEXT.allLocationsHeading(combo.serviceName) },
        { h: GOOGLE_REVIEWS_TEXT.title },
        GOOGLE_REVIEWS_TEXT.ingress,
      ]),
      jsonLd: [faqLd(comboFaqs, clean)],
      // Länkar i brödtexten (gren 160): [text](/länk) i briefens stycken skrivs som <a> i serverns HTML (första stycket med länktexten, som på ortssidorna). Texten är oförändrad.
      inlineLinks: (() => { const l = innehall.flatMap(inlineMdLinks).filter((x, i, alla) => alla.findIndex((y) => y.href === x.href && y.label === x.label) === i); return l.length ? l : undefined; })(),
      links: [
        ...primaryLinks,
        {
          href: `/taklaggare-${combo.locationSlug}`,
          label: `Takläggare ${combo.prep} ${combo.locationName}`,
        },
        ...mapOverrideLinks(override?.links ?? []).map((l) => ({ href: l.to, label: l.label })),
        ...(COMBO_SERVICE_PAGE[combo.serviceSlug]
          ? [{ href: COMBO_SERVICE_PAGE[combo.serviceSlug].to, label: COMBO_SERVICE_PAGE[combo.serviceSlug].label }]
          : []),
        ...combos.filter((c) => c.locationSlug === combo.locationSlug && c.serviceSlug !== combo.serviceSlug).flatMap((c) => comboLink(c) ?? []),
      ],
      breadcrumbs: [
        { name: "Startsidan", path: "/", visibleName: "Hem" },
        // Grindsvar 456: ingen brödsmula till en takläggarsida som omdirigeras med 301 (samma regel som ServiceLocationPage.tsx).
        ...(arOmpekad(`/taklaggare-${combo.locationSlug}`) ? [] : [{ name: `Takläggare ${combo.prep} ${combo.locationName}`, path: `/taklaggare-${combo.locationSlug}` }]),
        { name: combo.serviceName, path: combo.url },
      ],
    };
  }

  return null;
};
const aliasToCanonical = (href: string): string => {
  const [pathPart, ...rest] = href.split("#");
  const target = CANONICAL_ALIASES[pathPart.replace(/\/$/, "")];
  return target ? [target, ...rest].join("#") : href;
};
/**
 * Titel och beskrivning för noindex-sidor utan prerenderad brödtext: annonssidorna /offert/<ort> och /boka-takkontroll.
 * Samma lydelser som SEOHead på sidorna, så att fliktiteln i den statiska HTML:en inte är startsidans (Innehålls fynd L2).
 */
export const noindexPageMeta = (path: string): { title: string; description: string } | null => {
  const clean = path.replace(/\/$/, "");
  /* Interna sidor: egen titel, så att de inte ärver startsidans titel och beskrivning från index.html (noindex). */
  if (clean === "/admin" || clean === "/admin/login" || clean === "/admin/seo") {
    return { title: "Administration", description: "Intern sida för RoslagsTak. Inte avsedd för allmänheten." };
  }
  if (clean === "/impressum") return { title: IMPRESSUM.title, description: IMPRESSUM.description };
  if (clean === "/boka-takkontroll") {
    return {
      title: "Boka kostnadsfri takkontroll",
      description: bookingCopy.metaDescription,
    };
  }
  const m = clean.match(/^\/offert\/([a-z0-9-]+)$/);
  const landing = m ? getAdLanding(m[1]) : undefined;
  if (!landing) return null;
  const inPlace = `${landing.prep} ${landing.name}`;
  return {
    title: `Takbyte ${inPlace} — fast pris efter takkontroll`,
    description: `Nytt tak ${inPlace}? Kostnadsfri takkontroll och fast pris. 20 års garanti. Svar inom 24 timmar.`,
  };
};

/**
 * Rubrik och ingress för noindex-annonssidorna (/offert/<ort>, /boka-takkontroll) i den statiska HTML:en. Samma strängar som
 * React-sidorna visar (delas via src/data/ad-landings.ts), så att första målningen och LCP-elementet är ordagrant detsamma
 * före och efter hydrering. Sidorna är noindex och ingår inte i prerenderContent (inga schemanoder, ingen sitemap, inga textkontroller).
 */
export const noindexPageBody = (path: string): { h1: string; intro: string; hero: keyof typeof HERO_STYLES; paragraphs?: string[]; headingAt?: Record<number, 2 | 3> } | null => {
  const clean = path.replace(/\/$/, "");
  if (clean === "/impressum") return { h1: IMPRESSUM.title, intro: IMPRESSUM.intro, hero: "service", paragraphs: [`Företag: ${BOLAG.namn}`, `Organisationsnummer: ${BOLAG.orgnr}`, `Adress: ${BOLAG.adress}`, `E-post: ${BOLAG.epost}`, `Telefon: ${BOLAG.telefon}`] };
  if (clean === "/boka-takkontroll") return { h1: `${bookingCopy.h1Lead} ${bookingCopy.h1Accent}`, intro: bookingCopy.intro, hero: "service" };
  const m = clean.match(/^\/offert\/([a-z0-9-]+)$/);
  const landing = m ? getAdLanding(m[1]) : undefined;
  if (!landing) return null;
  const c = adLandingCopy(landing);
  // Resten av annonssidan (AD3): trygghetsraderna, formulärets rubrik, stegen, prisnoten, frågorna och slutrubriken, ordagrant som AdLandingPage.tsx
  const body = buildBody([
    `Takläggare ${landing.prep} ${landing.name}`,
    ...AD_TRUST,
    "Boka kostnadsfri takkontroll",
    LEAD_FORM_SUBTITLE,
    { h: AD_TEXT.stepsHeading },
    ...AD_STEPS.flatMap((s) => [{ h: s.title, level: 3 as const }, s.text]),
    { h: AD_TEXT.priceHeading },
    AD_TEXT.priceText,
    { h: AD_TEXT.faqHeading },
    ...AD_FAQS.flatMap((f) => [{ h: f.q, level: 3 as const }, f.a]),
    { h: AD_TEXT.finalHeading },
  ]);
  return { h1: `${c.h1Lead} ${c.h1Accent}`, intro: c.intro, hero: "ad", paragraphs: body.paragraphs, headingAt: body.headingAt };
};

/**
 * Service-noden för en ort- eller tjänst × ort-sida (gren 168, H3), byggd av samma funktion och samma indata som React-sidorna (LocationPage.tsx, ServiceLocationPage.tsx),
 * så att den statiska headen och den renderade sidan bär samma graf. null för sidor som inte är ort- eller tjänst × ort-sidor.
 */
export const serviceSchemaFor = (path: string) => {
  const clean = path.replace(/\/$/, "") || "/";
  const ort = clean.match(/^\/taklaggare-([a-z0-9-]+)$/);
  if (ort) {
    const loc = locations.find((l) => l.slug === ort[1]);
    return loc ? ortServiceNode(loc, ortPrep(loc), Boolean(slimFor(loc.slug).utanTaktjanster)) : null;
  }
  const combo = comboByUrl.get(clean);
  if (combo) {
    const loc = locations.find((l) => l.slug === combo.locationSlug);
    return comboServiceNode(combo, loc, comboOverrides[`${combo.serviceSlug}-${combo.locationSlug}`]?.description, Boolean(loc && isThinCombo(combo.serviceSlug, loc)));
  }
  return null;
};

export const prerenderContent = (path: string): PrerenderPage | null => {
  const raw = prerenderContentRaw(path);
  if (!raw) return raw;
  // SEO Command Center: tilläggsblock (textblock, FAQ, internlänkar) ur src/data/overrides/innehall.json
  const page0 = applyOverrideBlocks(raw, buildOverrideBlocks(path));
  // Interna länkar pekar alltid på canonical adress, inte på ett alias (t.ex. /tjanster/takvard → /tjanster/taktvatt).
  const page = { ...page0, links: page0.links.map((l) => ({ ...l, href: aliasToCanonical(l.href) })) };
  return {
    ...page,
    title: page.title ? fitTitle(page.title) : page.title,
    description: page.description ? fitDescription(page.description) : page.description,
  };
};

/** Tjänst+ort-URL:er som ska noindexeras (se src/data/thin-combos.ts). */
/** Avindexerade ortssidor (AJ5): noindex, follow och utanför sajtkartan. */
export const avindexeradePaths: string[] = [...avindexeradeOrtsvagar(), ...avindexeradeGuidevagar()];
/** Gren 179: BRF-ortssidorna som är noindex (tom lista så länge flaggan i src/data/avindexerade-brf.ts står på false). */
export const brfNoindexPaths: string[] = brfNoindexVagar();

export const thinComboPaths: string[] = locations
  .filter((l) => hasServiceCombos(l.region))
  .flatMap((l) => allServiceSlugs.filter((s) => isThinCombo(s, l)).map((s) => `/${s}-${l.slug}`));

/** Gren 200: länkarna i länkmeningen till kommunens ägarsida läggs sist i länklistan, och bara om målet inte redan står där (en länk per mål, paket 120 U1). */
function medKommunLankar<T extends { href: string; label: string }>(slug: string, lankar: T[]): (T | { href: string; label: string })[] {
  const nya = inlineMdLinks(kommunInlankarMd(slug)).filter((k) => !lankar.some((l) => l.href === k.href));
  return [...lankar, ...nya];
}
