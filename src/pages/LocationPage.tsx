import { locationWhySections } from "@/data/location-sections";
import { problemsForLocation } from "@/data/problem-links";
import { hubLinksFor } from "@/data/hub-links";
import { ortSeoOverrides } from "@/data/seo-overrides";
import { Link, useLocation } from "react-router-dom";
import { hasServiceCombos } from "@/data/service-slugs";
import { lankbarHref, ortAvindexerad, synligaOrter } from "@/data/avindexerade-orter";
import { prioriteradeOrterFor } from "@/data/sitemap-prioritet";
import { generateCombos, MATERIAL_OWN_PAGE } from "@/data/service-location-combos";
import { comboLink } from "@/data/combo-links";
import { isThinCombo } from "@/data/thin-combos";
import { isBrfLocation } from "@/data/brf-locations";
import { isNearBase } from "@/data/service-reach";
import { Fragment, useEffect } from "react";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import GoogleReviews from "@/components/GoogleReviews";
import { locationsLight as locations } from "@/data/locations-light";
import { useOrt } from "@/data/location-load";
import { getLocationWithMall, OAR_UTAN_BILVAG, usesMall } from "@/data/location-mall";
import { referensMening } from "@/data/location-referens";
import { radUnderRubrik } from "@/data/location-rad";
import { slimFor, slimFragor } from "@/data/location-slim";
import { kommunInlankarMd } from "@/data/kommun-inlankar";
import { sektionsBitar } from "@/lib/sektionstext";
import { generateLocationFAQs } from "@/data/location-faqs";
import { egnaFaqFor } from "@/data/location-egna-faq";
import { buildLocalSections } from "@/data/local-sections";
import { LOCATION_PAGE_TEXT } from "@/data/location-page-text";
import { regionLinkLabel, regionSlugs } from "@/data/regions";
import { projects } from "@/data/projects";
import { getNearbyProject } from "@/data/project-nearby";
import type { Project } from "@/data/projects";
import NotFound from "./NotFound";
import { villaAreasByPage, VILLA_AREAS_SOURCE } from "@/data/villa-areas";
import { ortServiceNode } from "@/lib/schema-service";
import { linkPhone, renderInline } from "@/lib/inline-md";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ortPrep, ortPrepNamn } from "@/data/ort-prep";
import { saljsidaFor, SALJSIDA_UTAN_TAKOMLAGGNINGSLANK } from "@/data/saljsidor";
import { SaljsidaSektioner, SaljsidaTopp } from "@/components/Saljsida";

/** Litet foto från referensjobbet som texten nämner (närmaste jobb inom 30 km). Bildtexten är projektdatan: ort, period och material. */
const ReferensFoto = ({ p }: { p: Project }) => (
  <figure className="mb-6 max-w-sm">
    <div className="overflow-hidden bg-secondary">
      <picture>
        <source type="image/avif" srcSet={p.heroResponsive.avifSrcSet} sizes="384px" />
        <source type="image/webp" srcSet={p.heroResponsive.webpSrcSet} sizes="384px" />
        <img
          src={p.heroImage}
          alt={p.heroAlt}
          width={p.heroResponsive.width}
          height={p.heroResponsive.height}
          loading="lazy"
          decoding="async"
          className="aspect-[4/3] w-full object-cover"
        />
      </picture>
    </div>
    <figcaption className="pt-2 text-[0.8125rem] leading-snug text-muted-foreground">
      {p.locationName}, {p.period}. {p.material}.
    </figcaption>
  </figure>
);

const LocationPage = () => {
  const pathname = useLocation().pathname;

  /* Adressen avgör orten (rutten `/:slug` bär hela "taklaggare-<ort>", så parametern används inte). */
  const resolvedSlug = pathname.startsWith("/taklaggare-") ? pathname.replace("/taklaggare-", "") : undefined;
  const location = getLocationWithMall(useOrt(resolvedSlug)); // gren 192: ortens tunga fält laddas per ort (kastar tills de finns)
  const locationProject = resolvedSlug ? projects.find((p) => p.locationSlug === resolvedSlug) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [resolvedSlug]);

  if (!location) return <NotFound />;

  const nearby = synligaOrter(locations.filter((l) => location.nearbyLocations.includes(l.name)));
  /* Gren 221b: de sexton prioriterade ortssidorna länkas från varje ortssida (utan sidan själv, grannarna och kommunsidan, som redan har sin länk) */
  const prioOrter = prioriteradeOrterFor(resolvedSlug ?? location.slug, synligaOrter(locations), [...nearby.map((n) => n.slug), ...(location.parentLocation ? [location.parentLocation.slug] : [])]);
  /* Geografisk graf (SEO Phase 2.7): bara 2 av 139 orter har ett exakt projekt. Genom att visa ett
     referensjobb från en grannort (≤30 km, se getNearbyProject) får många fler ortssidor en riktig
     location↔project-länk — alltid med orten utskriven, aldrig bara "i närområdet" utan angiven
     plats (Marknadschefen 2026-09-29, regel 5). */
  const nearbyProject = getNearbyProject(location);
  const nearbyProjectKommun = nearbyProject?.locationName.split(",")[1]?.trim();
  /* Vilka tjänst+ort-sidor som faktiskt är indexerade här (inte alla 9 — se thin-combos.ts).
     Speglar samma beräkning som scripts/prerender-content.ts:geoFactsParagraph. */
  const indexedServiceNames = hasServiceCombos(location.region)
    ? [
        ...new Set(
          generateCombos()
            .filter((c) => c.locationSlug === location.slug && !isThinCombo(c.serviceSlug, location) && !(SALJSIDA_UTAN_TAKOMLAGGNINGSLANK.includes(location.slug) && c.serviceSlug === "takomlaggning"))
            .map((c) => c.serviceName),
        ),
      ]
    : [];
  const prep = ortPrep(location);
  // Referensmeningen använder sidans egen prep, så att React och serverns HTML inte kan skilja sig (paket 79).
  // Paket 72: mallavsnitt som en sidas egen text redan ersätter (location-slim.ts), samma lista som serverns HTML läser.
  const slim = slimFor(location.slug);
  // Säljsidorna (saljsidor.ts): de åtta ägarsidorna bygger på Innehålls utkast i stället för sidans tidigare löpande text. Samma data som serverns HTML.
  const saljsida = saljsidaFor(location.slug);
  const referens = slim.utanReferensmening ? null : referensMening(location, prep);
  /* H2: tjänst × ort-länkarna. Varje rad behåller sin etikett. En tjänst × ort-sida som är noindex länkas via tjänstens egen indexerbara sida, ompekade visas inte och takmålning
     behåller sitt mål (combo-links.ts, samma regel som serverns HTML). */
  const comboRad = (tjanster: readonly (readonly [string, string])[]) =>
    hasServiceCombos(location.region)
      ? tjanster.flatMap(([serviceSlug, serviceName]) => comboLink({ serviceSlug, serviceName, locationSlug: location.slug, prep, locationName: location.name }) ?? [])
      : [];
  // p16: /takomlaggning-<ort> blir 301 till /takbyte-<ort>, så länkblocket på de fem säljsidorna länkar den inte (saljsidor.ts, grindsvar 411 F2); /takbyte-<ort> står redan i blocket
  const comboLinksA = comboRad([["takbyte", "Takbyte"], ["takrenovering", "Takrenovering"], ["takomlaggning", "Takomläggning"]]).filter((l) => !(SALJSIDA_UTAN_TAKOMLAGGNINGSLANK.includes(location.slug) && l.href === `/takomlaggning-${location.slug}`));
  const comboLinksB = comboRad([["takmalning", "Takmålning"], ["taktvatt", "Taktvätt"]]);
  const localSections = buildLocalSections(location);
  const regionHref = regionSlugs[location.region] ? `/omraden/${regionSlugs[location.region]}` : "/omraden";
  const faqs = slimFragor(location.slug, generateLocationFAQs(location.name, prep, location.isIsland, location.uniqueFAQ, egnaFaqFor(location.slug)));

  // Gren 168 (H3): en Service-nod per ortssida med provider på den enda verksamheten (/#localbusiness), i stället för en egen verksamhetsnod per ort (samma byggare som den statiska headen).
  const jsonLd = ortServiceNode(location, prep, Boolean(slim.utanTaktjanster));

  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: faqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: faq.answer,
      },
    })),
  };

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Områden", item: "https://roslagstak.se/omraden" },
      { "@type": "ListItem", position: 3, name: location.region, item: `https://roslagstak.se${regionHref}` },
      ...(location.parentLocation
        ? [{ "@type": "ListItem", position: 4, name: `Takläggare ${ortPrepNamn(location.parentLocation.name)} ${location.parentLocation.name}`, item: `https://roslagstak.se/taklaggare-${location.parentLocation.slug}` }]
        : []),
      {
        "@type": "ListItem",
        position: location.parentLocation ? 5 : 4,
        name: `Takläggare ${prep} ${location.name}`,
        item: `https://roslagstak.se/taklaggare-${location.slug}`,
      },
    ],
  };

  /* Orter långt från basen i Norrtälje beskrivs utan påståenden om lokal närvaro. */
  const far = !location.isIsland && !isNearBase(location);

  // SEO-optimized meta description — under 160 chars, keyword-first
  const metaDescription = usesMall(locations.find((l) => l.slug === location.slug) ?? location)
    ? location.description
    : location.isIsland
    ? OAR_UTAN_BILVAG.includes(location.slug)
      ? `Takläggare ${prep} ${location.name}. Takfirma med bas i Norrtälje. Fast pris i offerten och 10 års utförandegaranti. Berätta var huset ligger när du hör av dig.`
      : `Takläggare ${prep} ${location.name}. Takfirma med bas i Norrtälje. Kostnadsfri takkontroll utan förpliktelser, fast pris i offerten och 10 års utförandegaranti.`
    : far
      ? `${location.primaryKeyword} — takbyte & takrenovering ${prep} ${location.name}. Fast pris efter kostnadsfri takkontroll, 10 års utförandegaranti.`
      : `${location.primaryKeyword} — takbyte & takrenovering ${prep} ${location.name}. Fast pris efter kostnadsfri takkontroll, 10 års utförandegaranti.`;

  // Title: keep under 60 chars for Google SERP
  const override = ortSeoOverrides[location.slug];
  const seoTitle = override?.title ?? `Takläggare ${prep} ${location.name} — Takbyte & Takrenovering`;

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={override?.description ?? metaDescription}
        canonical={`https://roslagstak.se/taklaggare-${location.slug}`}
        geoPosition={`${location.lat};${location.lng}`}
        geoPlacename={location.name}
        noindex={ortAvindexerad(location.slug) ? "follow" : undefined}
      />
      <Header />
      <main>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />

        <div className="pt-24">
          <Breadcrumbs
            items={[
              { name: "Startsidan", path: "/" },
              { name: "Områden", path: "/omraden" },
              { name: location.region, path: regionHref },
              ...(location.parentLocation
                ? [{ name: location.parentLocation.name, path: `/taklaggare-${location.parentLocation.slug}` }]
                : []),
              { name: location.name },
            ]}
            withSchema={false}
          />
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-20 pt-10">
          {/* Hero */}
          {/* Trappan 2026-12: på ägarsidorna står formuläret bredvid rubriken (ingen tom vänsterkolumn); övriga orter har en linjerad faktarad. Samma text och ordning som förut. */}
          {saljsida ? (
            <div className="mb-16">
              <SaljsidaTopp sida={saljsida} ort={location.name}>
                <Link
                  to={location.parentLocation ? `/taklaggare-${location.parentLocation.slug}` : regionHref}
                  className="rule-label mb-6 transition-colors hover:text-accent"
                >
                  {location.parentLocation ? `Takläggare ${ortPrepNamn(location.parentLocation.name)} ${location.parentLocation.name}` : regionLinkLabel(location.region)}
                </Link>
                <h1 className="mb-8 max-w-[22ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">
                  {location.h1Override ??
                    (location.parentLocation
                      ? `Takläggare ${prep} ${location.name}, ${location.parentLocation.name}`
                      : `Takläggare ${prep} ${location.name} — takbyte & takrenovering`)}
                </h1>
              </SaljsidaTopp>
            </div>
          ) : (
          <div className="mb-16 max-w-4xl">
            <Link
              to={location.parentLocation ? `/taklaggare-${location.parentLocation.slug}` : regionHref}
              className="rule-label mb-6 transition-colors hover:text-accent"
            >
              {location.parentLocation ? `Takläggare ${ortPrepNamn(location.parentLocation.name)} ${location.parentLocation.name}` : regionLinkLabel(location.region)}
            </Link>
            <h1 className="mb-8 max-w-[22ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">
              {location.h1Override ??
                (location.parentLocation
                  ? `Takläggare ${prep} ${location.name}, ${location.parentLocation.name}`
                  : `Takläggare ${prep} ${location.name} — takbyte & takrenovering`)}
            </h1>
                <p className="max-w-3xl text-[1.1875rem] leading-[1.6] text-muted-foreground">
                  {radUnderRubrik(location, prep, usesMall(locations.find((l) => l.slug === location.slug) ?? location))}
                </p>
                <div className="mt-5">
                  <a
                    href="https://www.google.com/search?q=RoslagsTak+recensioner"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-6 items-center text-[0.9375rem] font-semibold text-foreground underline decoration-border decoration-2 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent"
                  >
                    Läs våra omdömen på Google
                  </a>
                </div>
                <ul className="mt-8 grid border-y border-border sm:grid-cols-3">
                  <li className="py-4 text-[0.9375rem] font-medium text-foreground sm:pr-6">10 års utförandegaranti</li>
                  <li className="border-t border-border py-4 text-[0.9375rem] font-medium text-foreground sm:border-l sm:border-t-0 sm:px-6">Svar inom 24 timmar</li>
                  <li className="border-t border-border py-4 text-[0.9375rem] font-medium text-foreground sm:border-l sm:border-t-0 sm:pl-6">En kontaktperson hela vägen · utan förpliktelser</li>
                </ul>
                <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
                  <a
                    href="tel:0701543639"
                    className="inline-flex items-center gap-2 text-[1.0625rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent"
                  >
                    <Phone className="h-4 w-4 text-accent" aria-hidden="true" /> Ring 070-154 36 39
                  </a>
                  <Link to="/takkontroll" className="btn-cta">
                    Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
          </div>
          )}

          {/* Content */}
          <div className="grid lg:grid-cols-3 gap-12 mb-20">
            <div className="min-w-0 lg:col-span-2 space-y-8">
              <div className="prose prose-slate max-w-none">
                {saljsida ? (
                  <>
                    <SaljsidaSektioner sida={saljsida} />
                    {/* Gren 200: länkhierarkin till kommunens ägarsida består (kommun-inlankar.ts), samma stycke som på övriga ortssidor */}
                    {kommunInlankarMd(location.slug) && (
                      <p className="text-muted-foreground leading-relaxed mb-6">{renderInline(kommunInlankarMd(location.slug))}</p>
                    )}
                  </>
                ) : (
                  <>
                    <h2 className="font-display text-2xl text-foreground mb-4">
                      Takbyte och takrenovering {prep} {location.name}
                    </h2>
                    <p className="text-muted-foreground leading-relaxed mb-6">
                      {renderInline(location.longDescription)}
                    </p>

                    {!usesMall(locations.find((l) => l.slug === location.slug) ?? location) && referens && (
                      <>
                        <p className="text-muted-foreground leading-relaxed mb-6">{renderInline(referens)}</p>
                        {nearbyProject && referens.includes(`/projekt/${nearbyProject.slug}`) && <ReferensFoto p={nearbyProject} />}
                      </>
                    )}

                    {/* Gren 200: länkmening till kommunens ägarsida (kommun-inlankar.ts), samma text som serverns HTML */}
                    {kommunInlankarMd(location.slug) && (
                      <p className="text-muted-foreground leading-relaxed mb-6">{renderInline(kommunInlankarMd(location.slug))}</p>
                    )}

                    {location.extraContent && (
                      <p className="text-muted-foreground leading-relaxed mb-6">
                        {location.extraContent}
                      </p>
                    )}

                    {/* Områdessidor: egna rubriker ur Innehålls text (t.ex. "Vad det betyder för taket") */}
                    {location.extraSections?.map((section) => (
                      <div key={section.heading}>
                        <h3 className="font-display text-xl text-foreground mb-3">{section.heading}</h3>
                        {sektionsBitar(section.text).map((bit, i) =>
                          bit.typ === "p" ? (
                            <p key={i} className="text-muted-foreground leading-relaxed mb-6">{renderInline(bit.text)}</p>
                          ) : bit.typ === "ol" ? (
                            <ol key={i} className="mb-6 list-decimal space-y-2 pl-5 text-muted-foreground leading-relaxed">
                              {bit.rader.map((rad) => (
                                <li key={rad}>{renderInline(rad)}</li>
                              ))}
                            </ol>
                          ) : (
                            <ul key={i} className="mb-6 list-disc space-y-2 pl-5 text-muted-foreground leading-relaxed">
                              {bit.rader.map((rad) => (
                                <li key={rad}>{renderInline(rad)}</li>
                              ))}
                            </ul>
                          ),
                        )}
                        {/* Mallens avsnitt om närmaste referensjobb (location-mall.ts, "Närmast <ort> …"): fotot från just det jobbet */}
                        {nearbyProject && usesMall(locations.find((l) => l.slug === location.slug) ?? location) && section.text.includes(nearbyProject.title) && (
                          <ReferensFoto p={nearbyProject} />
                        )}
                      </div>
                    ))}

                    {/* Områdessidor: "Så går det till" + garanti/ROT + slutmening, samma text som i prerender */}
                    {location.process && (
                      <div>
                        <h3 className="font-display text-xl text-foreground mb-3">Så går det till</h3>
                        <ol className="mb-4 list-decimal space-y-2 pl-5 text-muted-foreground leading-relaxed">
                          {location.process.steps.map((step) => (
                            <li key={step}>
                              {step.split(/(\*\*[^*]+\*\*)/).map((part, i) =>
                                part.startsWith("**") ? (
                                  <strong key={i} className="font-semibold text-foreground">
                                    {part.slice(2, -2)}
                                  </strong>
                                ) : (
                                  part
                                ),
                              )}
                            </li>
                          ))}
                        </ol>
                        {location.process.paragraphs.map((para) => {
                          const [before, after] = para.split("roslagstak.se/takkontroll");
                          return (
                            <p key={para} className="text-muted-foreground leading-relaxed mb-6">
                              {after === undefined ? (
                                linkPhone(para)
                              ) : (
                                <>
                                  {linkPhone(before)}
                                  <Link to="/takkontroll" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                                    roslagstak.se/takkontroll
                                  </Link>
                                  {linkPhone(after)}
                                </>
                              )}
                            </p>
                          );
                        })}
                      </div>
                    )}

                    {/* Faktaruta — villaområden med egen, källbelagd data (SEO-programmet våg 0+) */}
                    {location.factBox && (
                      <dl className="mb-8 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-8">
                        {location.factBox.map((fact) => (
                          <div key={fact.label} className="border-b border-border py-3">
                            <dt className="text-[0.875rem] font-semibold text-muted-foreground">
                              {fact.label}
                            </dt>
                            <dd className="mt-1 text-[0.9375rem] leading-[1.6] text-foreground">{fact.value}</dd>
                          </div>
                        ))}
                      </dl>
                    )}

                    {location.sourceLink && (
                      <p className="mb-6 text-xs text-muted-foreground">
                        Källa:{" "}
                        <a
                          href={location.sourceLink.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
                        >
                          {location.sourceLink.label}
                        </a>
                      </p>
                    )}

                  </>
                )}

                {/* Villaområden i kommunen (villaområden våg 0, #1m) — samma <dl>-stil som faktarutan */}
                {villaAreasByPage[location.slug] && (
                  <section aria-labelledby="villaomraden">
                    <h3 id="villaomraden" className="font-display text-xl text-foreground mb-3">
                      Villaområden {ortPrepNamn(villaAreasByPage[location.slug].municipality)} {villaAreasByPage[location.slug].municipality}
                    </h3>
                    <dl className="mb-3 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-8">
                      {villaAreasByPage[location.slug].areas.map((area) => (
                        <div key={area.name} className="border-b border-border py-3">
                          <dt className="text-[0.875rem] font-semibold text-muted-foreground">
                            {lankbarHref(area.href) ? (
                              <Link to={lankbarHref(area.href)!} className="inline-flex min-h-6 items-center text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                                {area.name}
                              </Link>
                            ) : (
                              area.name
                            )}
                          </dt>
                          <dd className="mt-1 text-[0.9375rem] leading-[1.6] text-foreground">
                            {area.note ?? `${area.types}. ${area.period}.`}
                          </dd>
                        </div>
                      ))}
                    </dl>
                    <p className="mb-6 text-xs text-muted-foreground">{VILLA_AREAS_SOURCE}</p>
                  </section>
                )}

                {/* Unikt lokalt innehåll per ort — klimat, bebyggelse och logistik */}
                {!saljsida && localSections.blocks.map((block) => (
                  <div key={block.heading}>
                    <h3 className="font-display text-xl text-foreground mb-3">{block.heading}</h3>
                    {block.paragraphs.map((para) => (
                      <p key={para} className="text-muted-foreground leading-relaxed mb-4">
                        {para}
                      </p>
                    ))}
                  </div>
                ))}

                {!slim.utanOmrade && (
                <dl className="mb-8 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-8">
                  {localSections.facts.map((fact) => (
                    <div key={fact.label} className="border-b border-border py-3">
                      <dt className="text-[0.875rem] font-semibold text-muted-foreground">
                        {fact.label}
                      </dt>
                      <dd className="mt-1 text-[0.9375rem] leading-[1.6] text-foreground">{fact.value}</dd>
                    </div>
                  ))}
                </dl>
                )}

                {!slim.utanTaktjanster && (
                  <>
                <h3 className="font-display text-xl text-foreground mb-3">
                  {LOCATION_PAGE_TEXT.servicesHeading(prep, location.name)}
                </h3>
                <ul className="mb-8 border-t-2 border-foreground">
                  {LOCATION_PAGE_TEXT.serviceItems(prep, location.name).map((item) => (
                    <li key={item} className="border-b border-border py-2.5 text-[0.9375rem] leading-[1.6] text-foreground">
                      {item}
                    </li>
                  ))}
                </ul>
                  </>
                )}

                {!slim.utanPris && (
                  <>
                <h3 className="font-display text-xl text-foreground mb-3">
                  {LOCATION_PAGE_TEXT.priceHeading(prep, location.name)}
                </h3>
                <p className="text-muted-foreground leading-relaxed mb-4">
                  {LOCATION_PAGE_TEXT.priceText(prep, location.name, location.isIsland)}
                </p>
                  </>
                )}

                {/* Deep internal links */}
                <div className="mb-10 mt-2 border-t-2 border-foreground pt-5">
                  <h3 className="mb-3 text-[1.25rem] text-foreground">
                    {LOCATION_PAGE_TEXT.linksHeading(prep, location.name)}
                  </h3>
                  {indexedServiceNames.length > 0 && (
                    <p className="mb-3 text-sm text-muted-foreground">
                      Vi har egna sidor för {indexedServiceNames.join(", ").toLowerCase()} {prep} {location.name}.
                    </p>
                  )}
                  <div className="grid border-t border-border sm:grid-cols-2 sm:gap-x-8">
                    {hasServiceCombos(location.region) && (
                    <>
                    {comboLinksA.map((l) => (
                      <Link key={`${l.href}|${l.label}`} to={l.href} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {l.label}
                      </Link>
                    ))}
                    <Link to={MATERIAL_OWN_PAGE.platttak.to} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {MATERIAL_OWN_PAGE.platttak.label}
                    </Link>
                    <Link to={MATERIAL_OWN_PAGE.bandtackning.to} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {MATERIAL_OWN_PAGE.bandtackning.label}
                    </Link>
                    <Link to={MATERIAL_OWN_PAGE.betongpannor.to} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {MATERIAL_OWN_PAGE.betongpannor.label}
                    </Link>
                    <Link to={MATERIAL_OWN_PAGE.tegeltak.to} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {MATERIAL_OWN_PAGE.tegeltak.label}
                    </Link>
                    {comboLinksB.map((l) => (
                      <Link key={`${l.href}|${l.label}`} to={l.href} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {l.label}
                      </Link>
                    ))}
                    </>
                    )}
                    {hubLinksFor(location.slug).map((h) => (
                      <Link key={h.href} to={h.href} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> {h.label}
                      </Link>
                    ))}
                    {isBrfLocation(location.slug) && (
                      <Link to={`/brf/${location.slug}`} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Takbyte för BRF {prep} {location.name}
                      </Link>
                    )}
                    {locationProject && (
                      <Link to={`/projekt/${locationProject.slug}`} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Referensjobb: {locationProject.title}
                      </Link>
                    )}
                    {nearbyProject && (
                      <Link to={`/projekt/${nearbyProject.slug}`} className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Referensjobb i närområdet: {nearbyProject.title}
                        {nearbyProjectKommun ? `, ${nearbyProjectKommun}` : ""}
                      </Link>
                    )}
                    <Link to="/tjanster/takrenovering" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Takrenovering
                    </Link>
                    <Link to="/tjanster/eternit-asbest" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Byta eternittak
                    </Link>
                    <Link to="/tjanster/taktvatt" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Taktvätt & takmålning
                    </Link>
                    <Link to="/priser" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Se prislista för takbyte
                    </Link>
                    <Link to="/taktyper" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Taktyper & material
                    </Link>
                    <Link to="/hur-det-gar-till" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Så går ett takbyte till
                    </Link>
                    <Link to="/offert#faq" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Vanliga frågor om takarbete
                    </Link>
                    <Link to="/offert" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Räkna ut pris på ditt tak
                    </Link>
                    <Link to="/blogg/valja-ratt-tak-roslagen" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Guide: Välj rätt tak
                    </Link>
                    <Link to="/blogg/rot-avdrag-takbyte" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> ROT-avdrag vid takbyte
                    </Link>
                    <Link to="/blogg/tecken-byta-tak" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> 7 tecken att byta tak
                    </Link>
                    <Link to="/blogg/kostnad-takbyte-2026" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Vad kostar takbyte 2026?
                    </Link>
                    <Link to="/recensioner" className="flex items-baseline gap-2 border-b border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent">
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" /> Omdömen på Google
                    </Link>
                  </div>
                </div>

                {!saljsida && locationWhySections(location, prep, far).filter((sec) => !(slim.utanOmOrt && sec.id === "om-ort")).map((sec) => (
                  <Fragment key={sec.heading}>
                    <h3 className="font-display text-xl text-foreground mb-3">{sec.heading}</h3>
                    <p className="text-muted-foreground leading-relaxed mb-4">{sec.paragraph}</p>
                  </Fragment>
                ))}
              </div>

              {/* FAQ Section */}
              <div className="mt-8">
                <h2 className="font-display text-2xl text-foreground mb-6">
                  Vanliga frågor om takbyte {prep} {location.name}
                </h2>
                <Accordion type="single" collapsible className="border-t-2 border-foreground">
                  {faqs.map((faq, i) => (
                    <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border">
                      <AccordionTrigger className="py-5 text-left text-[1.0625rem] font-semibold text-foreground hover:no-underline">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="pb-5 text-[0.9375rem] leading-[1.7] text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
            </div>

            {/* Sidebar */}
            <aside className="space-y-6">
              <div className="border-t-2 border-navy bg-secondary p-6">
                <h3 className="mb-2 text-[1.375rem] text-foreground">{LOCATION_PAGE_TEXT.asideHeading}</h3>
                <p className="mb-5 text-[0.9375rem] leading-relaxed text-muted-foreground">{LOCATION_PAGE_TEXT.asideText(prep, location.name)}</p>
                <Link
                  to="/takkontroll"
                  className="btn-cta w-full justify-center"
                >
                  Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="tel:+46701543639"
                  className="mt-4 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" /> Ring 070-154 36 39
                </a>
              </div>

              {/* Gren 221 (SEO-revision #22): grannar, kommunens sida och regionen i stället för blocket med alla ortslänkar (som gav ett platt nät) */}
              <div className="border-t-2 border-foreground pt-5">
                <h3 className="mb-2 text-[1.25rem] text-foreground">{LOCATION_PAGE_TEXT.nearbyHeading}</h3>
                <div className="divide-y divide-border">
                  {nearby.map((loc) => (
                    <Link
                      key={loc.slug}
                      to={`/taklaggare-${loc.slug}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                    >
                      Takläggare {ortPrep(loc)} {loc.name}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  ))}
                  {location.parentLocation && !nearby.some((n) => n.slug === location.parentLocation!.slug) && (
                    <Link
                      to={`/taklaggare-${location.parentLocation.slug}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                    >
                      Takläggare {ortPrepNamn(location.parentLocation.name)} {location.parentLocation.name}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  )}
                  <Link
                    to={regionHref}
                    className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                  >
                    {regionLinkLabel(location.region)}
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {prioOrter.length > 0 && (
                <div className="border-t-2 border-foreground pt-5">
                  <h3 className="mb-2 text-[1.25rem] text-foreground">{LOCATION_PAGE_TEXT.moreLocationsHeading}</h3>
                  <div className="divide-y divide-border">
                    {prioOrter.map((loc) => (
                      <Link
                        key={loc.slug}
                        to={`/taklaggare-${loc.slug}`}
                        className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                      >
                        Takläggare {ortPrep(loc)} {loc.name}
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="border-t-2 border-foreground pt-5">
                <h3 className="mb-2 text-[1.25rem] text-foreground">{LOCATION_PAGE_TEXT.problemsHeading}</h3>
                <div className="divide-y divide-border">
                  {problemsForLocation(location.slug).map((p) => (
                    <Link
                      key={p.to}
                      to={p.to}
                      className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                    >
                      {p.label} <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>

              <div className="border-t-2 border-foreground pt-5">
                <h3 className="mb-2 text-[1.25rem] text-foreground">{LOCATION_PAGE_TEXT.sidebarServicesHeading}</h3>
                <div className="divide-y divide-border">
                  {[
                    { name: "Takomläggning", slug: "takomlaggning" },
                    { name: "Takrenovering", slug: "takrenovering" },
                    { name: "Takavvattning", slug: "takavvattning" },
                    { name: "Plåtarbeten", slug: "platarbeten" },
                    { name: "Takkontroll", slug: "takinspektion" },
                    { name: "Takkupor & takfönster", slug: "takkupor" },
                    { name: "Taktvätt & takmålning", slug: "taktvatt" },
                    { name: "Byta eternittak", slug: "eternit-asbest" },
                  ].map((s) => (
                    <Link
                      key={s.slug}
                      to={`/tjanster/${s.slug}`}
                      className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                    >
                      {s.name} <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
        <GoogleReviews variant="band" place={`i ${location.name}`} />
      </main>
      <Footer />
    </>
  );
};

export default LocationPage;
