import { withRotForbehall } from "@/data/prices";
import { SERVICE_LOCATION_TEXT } from "@/data/service-location-text";
import { isHeading, renderInline, stripInlineMd } from "@/lib/inline-md";
import { briefFaqs, medTidOchMaterial } from "@/data/brief-faq";
import { isThinCombo } from "@/data/thin-combos";
import { arOmpekad } from "@/data/ompekade";
import { comboLink, nearbyComboLink, mapOverrideLinks } from "@/data/combo-links";
import { comboServiceNode } from "@/lib/schema-service";
import { ortAvindexerad } from "@/data/avindexerade-orter";
import { comboOrtHref } from "@/data/combo-ort-href";
import { Link, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import GoogleReviews from "@/components/GoogleReviews";
import { getCombo, allServiceSlugs, COMBO_SERVICE_PAGE, COMBO_LINK_LABEL, MATERIAL_OWN_PAGE, comboDefaultTitle, comboDefaultH1 } from "@/data/service-location-combos";
import { useCombo } from "@/data/combo-load";
import { locationsLight as locations } from "@/data/locations-light";
import { generateServiceLocationFAQs } from "@/data/location-faqs";
import NotFound from "./NotFound";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { ortPrep } from "@/data/ort-prep";

/* Trappan 2026-12: länklistorna är linjerade rader med pilen sist, inga kort. */
const relCls =
  "flex items-center justify-between gap-3 border-t border-border py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent";

const ServiceLocationPage = () => {
  const pathname = useLocation().pathname;
  const serviceSlug =
    allServiceSlugs.find((s) => pathname.startsWith(`/${s}-`)) ?? "";
  const prefix = serviceSlug ? `/${serviceSlug}-` : "";
  const locSlug = prefix ? pathname.replace(prefix, "") : undefined;
  const combo = serviceSlug && locSlug ? getCombo(serviceSlug, locSlug) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [serviceSlug, locSlug]);

  if (!combo) return <NotFound />;

  /* Egen, längre och unik text för vissa tjänst×ort-kombinationer i stället för den korta
     mallgenererade combo-texten (sprint-offensiv-2026-09-28 punkt 3, #14/#1r 2026-09-29). */
  const override = useCombo(`${combo.serviceSlug}-${combo.locationSlug}`); // gren 192: egen text laddas per sida (kastar tills den finns)

  const loc = locations.find((l) => l.slug === combo.locationSlug);
  const nearbyInService = loc?.nearbyLocations
    .map((name) => {
      const nearby = locations.find((l) => l.name === name);
      return nearby && !ortAvindexerad(nearby.slug) && !arOmpekad(`/${combo.serviceSlug}-${nearby.slug}`) ? { ...nearby, comboUrl: `/${combo.serviceSlug}-${nearby.slug}` } : null;
    })
    .filter(Boolean) || [];

  const otherServices = [
    { slug: "takbyte", name: "Takbyte" },
    { slug: "takrenovering", name: "Takrenovering" },
    { slug: "takomlaggning", name: "Takomläggning" },
    { slug: "platttak", name: "Plåttak" },
    { slug: "bandtackning", name: "Bandtäckning" },
    { slug: "betongpannor", name: "Betongpannor" },
    { slug: "tegeltak", name: "Tegeltak" },
    { slug: "takmalning", name: "Takmålning" },
    { slug: "taktvatt", name: "Taktvätt" },
  ].filter((s) => s.slug !== combo.serviceSlug && (MATERIAL_OWN_PAGE[s.slug] || !arOmpekad(`/${s.slug}-${combo.locationSlug}`)));

  /* H2: syskonlänkarna. Varje rad behåller sin etikett; noindex-kombinationer länkas via tjänstens egen indexerbara sida, ompekade visas inte och takmålning behåller sitt mål (combo-links.ts). */
  const otherLinks = otherServices.flatMap(
    (os) => comboLink({ serviceSlug: os.slug, serviceName: os.name, locationSlug: combo.locationSlug, prep: combo.prep, locationName: combo.locationName }) ?? [],
  );

  // Har briefen en egen frågedel visas inte sidans genererade FAQ-sektion, och FAQPage-schemat bygger på briefens frågor (AG2)
  // Frågorna om tid och material läggs efter briefens frågedel (Innehålls lydelser, ett ställe: location-faqs.ts)
  const innehall = medTidOchMaterial(override?.content ?? combo.content, combo);
  const briefFaq = briefFaqs(innehall);
  const faqs = briefFaq
    ? briefFaq.map((f) => ({ question: f.question, answer: stripInlineMd(f.answer) }))
    : generateServiceLocationFAQs(
        combo.serviceName,
        combo.locationName,
        combo.prep,
        loc?.isIsland || false,
      );

  // Gren 168 (H3): Service-noden bär @id och provider på den enda verksamheten (/#localbusiness) i stället för en namnlös verksamhetsnod; samma byggare som den statiska headen.
  const jsonLd = comboServiceNode(combo, loc, override?.description, Boolean(loc && isThinCombo(combo.serviceSlug, loc)));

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
      { "@type": "ListItem", position: 2, name: `Takläggare ${combo.prep} ${combo.locationName}`, item: `https://roslagstak.se/taklaggare-${combo.locationSlug}` },
      { "@type": "ListItem", position: 3, name: combo.serviceName, item: `https://roslagstak.se${combo.url}` },
    ],
  };

  // Richer meta description
  const metaDescription = override?.description ?? combo.description;

  // Title under 60 chars
  const seoTitle = override?.title ?? comboDefaultTitle(combo);

  return (
    <>
      <SEOHead
        title={seoTitle}
        description={metaDescription}
        canonical={`https://roslagstak.se${combo.url}`}
        geoPosition={loc ? `${loc.lat};${loc.lng}` : undefined}
        geoPlacename={combo.locationName}
        noindex={loc && isThinCombo(combo.serviceSlug, loc) ? "follow" : undefined}
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />

        <div className="pt-24">
          <Breadcrumbs
            items={[
              { name: "Hem", path: "/" },
              { name: `Takläggare ${combo.prep} ${combo.locationName}`, path: `/taklaggare-${combo.locationSlug}` },
              { name: combo.serviceName },
            ]}
            withSchema={false}
          />
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-20 pt-10">
          {/* Hero */}
          {/* Trappan 2026-12: samma text och ordning som förut; trappetiketten ersätter pillret, fakta i en linjerad rad. */}
          <div className="mb-16 max-w-4xl">
            <p className="rule-label mb-6">{loc?.region || "Roslagen"}</p>
            <h1 className="mb-8 max-w-[22ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">
              {comboDefaultH1(combo)}
            </h1>
            <p className="max-w-3xl text-[1.1875rem] leading-[1.6] text-muted-foreground">
              {override?.description ?? combo.description}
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
            <ul className="mt-8 grid border-y border-border sm:grid-cols-2 lg:grid-cols-4">
              <li className="py-4 text-[0.9375rem] font-medium text-foreground sm:pr-5">10 års utförandegaranti</li>
              <li className="border-t border-border py-4 text-[0.9375rem] font-medium text-foreground sm:border-l sm:border-t-0 sm:px-5">Svar inom 24 timmar</li>
              <li className="border-t border-border py-4 text-[0.9375rem] font-medium text-foreground sm:pr-5 lg:border-l lg:border-t-0 lg:px-5">Arbete enligt AMA</li>
              <li className="border-t border-border py-4 text-[0.9375rem] font-medium text-foreground sm:border-l sm:px-5 lg:border-t-0">En kontaktperson hela vägen</li>
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-4">
              <a
                href="tel:0701543639"
                className="inline-flex items-center gap-2 text-[1.0625rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent"
              >
                <Phone className="h-4 w-4 text-accent" aria-hidden="true" /> Ring 070-154 36 39
              </a>
              <Link to="/takkontroll" className="btn-cta">
                Boka kostnadsfri takkontroll — utan förpliktelser <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Content */}
          <div className="grid lg:grid-cols-3 gap-12 mb-20">
            <div className="lg:col-span-2 space-y-6">
              {innehall.map((paragraph, i) =>
                isHeading(paragraph) ? (
                  <h2 key={i} className="pt-6 text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] text-foreground">{paragraph.slice(3)}</h2>
                ) : (
                  <p key={i} className="max-w-[68ch] text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(paragraph)}</p>
                ),
              )}

              {/* Internal links to related services */}
              <div className="mt-12 border-t-2 border-foreground pt-6">
                <h2 className="mb-4 text-[1.375rem] text-foreground">
                  {SERVICE_LOCATION_TEXT.relatedHeading(combo.prep, combo.locationName)}
                </h2>
                <div className="grid border-b border-border sm:grid-cols-2 sm:gap-x-10">
                  <Link
                    to={`/taklaggare-${combo.locationSlug}`}
                    className={relCls}
                  >
                    <span>Takläggare {combo.prep} {combo.locationName}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                  {mapOverrideLinks(override?.links ?? []).map((l) => (
                    <Link key={l.to} to={l.to} className={relCls}>
                      <span>{l.label}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  ))}
                  {COMBO_SERVICE_PAGE[combo.serviceSlug] && (
                    <Link
                      to={COMBO_SERVICE_PAGE[combo.serviceSlug].to}
                      className={relCls}
                    >
                      <span>{COMBO_SERVICE_PAGE[combo.serviceSlug].label}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  )}
                  {otherLinks.map((l) => (
                    <Link key={`${l.href}|${l.label}`} to={l.href} className={relCls}>
                      <span>{l.label}</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                    </Link>
                  ))}
                  <Link to="/tjanster/takavvattning" className={relCls}>
                    <span>Takavvattning</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                  <Link to="/tjanster/takinspektion" className={relCls}>
                    <span>Kostnadsfri takkontroll</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                  <Link to="/tjanster/eternit-asbest" className={relCls}>
                    <span>Byta eternittak</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                  <Link to="/blogg/rot-avdrag-takbyte" className={relCls}>
                    <span>ROT-avdrag vid takbyte</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                  <Link to="/blogg/kostnad-takbyte-2026" className={relCls}>
                    <span>Vad kostar takbyte 2026?</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                  <Link to="/priser" className={relCls}>
                    <span>Se vår prislista</span><ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                  </Link>
                </div>
              </div>

              {/* FAQ Section: bara när briefen inte har en egen frågedel (AG2) */}
              {!briefFaq && (
              <div className="mt-12">
                <h2 className="mb-6 text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] text-foreground">
                  Vanliga frågor om {combo.serviceName.toLowerCase()} {combo.prep} {combo.locationName}
                </h2>
                <Accordion type="single" collapsible className="border-t border-border">
                  {faqs.map((faq, i) => (
                    <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border">
                      <AccordionTrigger className="text-left text-[1rem] font-semibold text-foreground hover:text-accent hover:no-underline">
                        {faq.question}
                      </AccordionTrigger>
                      <AccordionContent className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                        {faq.answer}
                      </AccordionContent>
                    </AccordionItem>
                  ))}
                </Accordion>
              </div>
              )}
            </div>

            {/* Sidebar */}
            <aside className="space-y-10">
              <div className="border-t-2 border-accent bg-secondary p-6">
                <h3 className="mb-2 text-[1.375rem] text-foreground">{SERVICE_LOCATION_TEXT.asideHeading}</h3>
                <p className="mb-5 text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {SERVICE_LOCATION_TEXT.asideText(combo.serviceName, combo.prep, combo.locationName)}
                </p>
                <Link
                  to="/takkontroll"
                  className="btn-cta w-full justify-center"
                >
                  Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="tel:+46701543639"
                  className="mt-4 inline-flex items-center gap-2 text-[1rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" /> Ring 070-154 36 39
                </a>
              </div>

              {/* USPs */}
              <div className="border-t-2 border-foreground pt-5">
                <h3 className="mb-2 text-[1.25rem] text-foreground">{SERVICE_LOCATION_TEXT.uspHeading}</h3>
                <ul className="divide-y divide-border">
                  {SERVICE_LOCATION_TEXT.usps(combo.serviceSlug).map((usp) => (
                    <li key={usp} className="py-2.5 text-[0.9375rem] leading-snug text-foreground">
                      {usp}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Nearby combos */}
              {nearbyInService.length > 0 && (
                <div className="border-t-2 border-foreground pt-5">
                  <h3 className="mb-2 text-[1.25rem] text-foreground">
                    {SERVICE_LOCATION_TEXT.nearbyHeading(combo.serviceName)}
                  </h3>
                  <div className="divide-y divide-border">
                    {nearbyInService.map((n: any) => (
                      <Link
                        key={n.slug}
                        to={nearbyComboLink(combo.serviceSlug, combo.serviceName, n).href}
                        className="flex items-center justify-between gap-3 py-2.5 text-[0.9375rem] text-foreground transition-colors hover:text-accent"
                      >
                        <span>{nearbyComboLink(combo.serviceSlug, combo.serviceName, n).label}</span>
                        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-accent" aria-hidden="true" />
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </aside>
          </div>

          {/* All locations for this service */}
          <div className="border-t-2 border-foreground pt-10">
            <h2 className="mb-8 text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] text-foreground">
              {SERVICE_LOCATION_TEXT.allLocationsHeading(combo.serviceName)}
            </h2>
            <div className="columns-2 gap-x-8 sm:columns-3 md:columns-4 lg:columns-6">
              {/* Gren 205b: raderna står kvar med samma etikett, men en ort vars sida för tjänsten är tunn, ompekad eller saknas länkar till sin indexerbara motsvarighet (ortssidan), så att ingen intern länk går via en 301 eller till en noindex-sida. */}
              {locations.map((l) => (
                <Link
                  key={l.slug}
                  to={comboOrtHref(combo.serviceSlug, combo.locationSlug, l)}
                  className={`block break-inside-avoid py-1 text-[0.875rem] transition-colors ${
                    l.slug === combo.locationSlug
                      ? "font-semibold text-accent"
                      : "text-muted-foreground hover:text-accent"
                  }`}
                  aria-current={l.slug === combo.locationSlug ? "page" : undefined}
                >
                  {l.name}
                </Link>
              ))}
            </div>
          </div>
        </div>
        <GoogleReviews variant="band" />
      </main>
      <Footer />
    </>
  );
};

export default ServiceLocationPage;
