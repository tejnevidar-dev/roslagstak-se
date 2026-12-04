import { useScrollToHash } from "@/lib/use-scroll-to-hash";
import { ExtraBlocks, ExtraFaq } from "@/components/PageExtras";
import { SERVICE_EXTRAS } from "@/data/page-extras";
import { withRotForbehall } from "@/data/prices";
import { renderInline } from "@/lib/inline-md";
import {
  SERVICE_COPY,
  visarFastPrisChip,
  offertButtonFor,
  SERVICE_HERO_PROJECT,
  serviceHeroCaption,
  SERVICE_DETAIL_PHOTO_SLUGS,
  serviceRelatedLinks,
  serviceSchemaNodes,
  goodToKnowBoxes,
  PRIS_SOM_AVSNITT,
  serviceDetails,
  SERVICE_KORT_SVAR,
  serviceMeta,
  tatskiktChip,
  showsUtforandeChip,
  NO_HOW_LINK_SERVICE_SLUGS,
  type ServiceMeta,
  takbyteIngar,
} from "@/data/service-page";
import { HOME_INGAR, PRISER_INGAR } from "@/data/home-erbjudande";
import IngarKolumner from "@/components/IngarKolumner";
import { RENOVERING_SERVICE_SLUGS } from "@/data/guarantee";
import { useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import GoogleReviews from "@/components/GoogleReviews";
import Reveal from "@/components/Reveal";
import { services } from "@/components/Services";
import Breadcrumbs from "@/components/Breadcrumbs";
import EternitSEOContent from "@/components/EternitSEOContent";
import ServiceSpecificBlock from "@/components/ServiceSpecificBlock";
import ServiceExtraSections from "@/components/ServiceExtraSections";
import { serviceExtra } from "@/data/service-extra-sections";
import { serviceBlocks } from "@/data/service-blocks";
import { projectTexts } from "@/data/project-texts";
import { getProject } from "@/data/projects";
import imgRaspont from "@/assets/roof-build-01-raspont.jpg";
import imgPapp from "@/assets/roof-build-02-papp.jpg";
import imgRannor from "@/assets/roof-build-03-rannor.jpg";
import imgVindskivor from "@/assets/roof-build-04-vindskivor.jpg";
import imgBeslag from "@/assets/roof-build-07-beslag.jpg";
import imgSnoras from "@/assets/roof-build-08-snorasskydd.jpg";
import imgLakt from "@/assets/roof-build-05-lakt.jpg";
import imgPannor from "@/assets/roof-build-06-pannor.jpg";
import imgDronePoster from "@/assets/hero-drone-poster.jpg";
import imgSingoLakeview from "@/assets/project-singo-lakeview.webp";
import imgLertegel from "@/assets/roof-type-lertegel.jpg";
import { sistaRadSpann } from "@/lib/sista-rad";

/**
 * Hero-foto per tjänst. Ursprunget för roof-build-serien och roof-type-lertegel är obekräftat (väntar på Vidar, 10t):
 * bilderna får inte kallas eget arbete i text, alt-text eller JSON-LD. Alt-texterna beskriver bara vad bilden visar.
 */
const serviceImages: Record<string, string> = {
  takrenovering: imgPapp,
  takavvattning: imgRannor,
  takkupor: imgVindskivor,
  takinspektion: imgRaspont,
  taksakerhet: imgSnoras,
  platarbeten: imgBeslag,
  takvard: imgDronePoster,
  tegeltak: imgLertegel,
};

/** Alt-text per tjänst: bara vad bilden visar. */
const HERO_ALT: Record<string, string> = {
  takrenovering: "Tak med underlagspapp.",
  // Bilderna (fotplåt och hängrännor, vindskivor) visar inte underlagspapp: ingen bildtext tills en riktig finns (S3).
  takavvattning: "",
  takkupor: "",
  takinspektion: "Tak med nylagd råspont.",
  // Bilden visar snörasskydd resp. nockpannor och beslag, inte "mörka pannor": ingen bildtext tills en riktig finns (T1).
  taksakerhet: "",
  platarbeten: "",
  takvard: "Drönarfoto av ett hus med rött tak.",
  tegeltak: "Lertegel.",
};
const DETAIL_ALT: Record<string, string> = {
  takomlaggning: "Tak med läkt över underlagspapp.",
  // Närbilderna visar nockpannor och plåtbeslag (takavvattning) resp. snörasskydd (plåtarbeten): ingen bildtext (T1).
  takavvattning: "",
  platarbeten: "",
  takvard: "Tak med mörka pannor.",
  "eternit-asbest": "Tak med nylagd råspont.",
};

/** Närbild i specifikationskolumnen — alltid en annan bild än heron. Tjänster utan riktig bild visar ingen närbild. */
const detailImages: Partial<Record<string, string>> = {
  takomlaggning: imgLakt,
  takavvattning: imgBeslag,
  platarbeten: imgSnoras,
  takvard: imgPannor,
  "eternit-asbest": imgRaspont,
};

const ServiceDetail = () => {
  useScrollToHash();
  const { slug } = useParams<{ slug: string }>();
  const service = services.find((s) => s.slug === slug);
  const details = slug ? serviceDetails[slug] : null;
  const serviceImage = (slug && serviceImages[slug]) || imgDronePoster;
  const heroProject = slug && SERVICE_HERO_PROJECT[slug] ? getProject(SERVICE_HERO_PROJECT[slug]!) : undefined;
  const detailImage = slug && SERVICE_DETAIL_PHOTO_SLUGS.includes(slug) ? detailImages[slug] : undefined;
  const bandImage = imgSingoLakeview;
  /* Bandbilden har samma källfil som Singö-sidans hero (bildkartan, project-singo-lakeview): samma bildtext. */
  const bandAlt = projectTexts.find((p) => p.slug === "takbyte-singo")?.heroAlt ?? "";
  const meta: ServiceMeta = (slug && serviceMeta[slug]) || serviceMeta.takomlaggning;
  const blocks = (slug && serviceBlocks[slug]) || serviceBlocks.takomlaggning;
  const specificBlock = <ServiceSpecificBlock block={blocks.block} />;



  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!service || !details) {
    return (
      <>
        <Header />
        <main className="py-32 text-center">
          <h1 className="font-display text-3xl text-foreground mb-4">Tjänsten hittades inte</h1>
          <Link to="/" className="text-primary underline">Tillbaka till startsidan</Link>
        </main>
        <Footer />
      </>
    );
  }

  const { breadcrumb: breadcrumbJsonLd, service: serviceJsonLd, howTo: howToJsonLd } = serviceSchemaNodes(service.slug, services);

  return (
    <>
      <SEOHead
        title={blocks.seoTitle}
        description={blocks.seoDescription}
        canonical={`https://roslagstak.se/tjanster/${slug}`}
      />
      <Header />
      <main>
        <div className="pt-24">
          <Breadcrumbs
            items={[
              { name: "Hem", path: "/" },
              { name: "Tjänster", path: "/#tjanster" },
              { name: service.title, path: `/tjanster/${slug}` },
            ]}
            withSchema={false}
          />
        </div>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(howToJsonLd) }} />

        {/* Hero — Trappan: trappetikett, Archivo-rubrik, linjerad faktarad, foto utan ram */}
        <section className="bg-background pb-16 pt-12 lg:pb-20 lg:pt-16">
          <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 lg:grid-cols-[1.5fr_1fr] lg:gap-16">
            <div className="flex flex-col gap-4 lg:gap-8">
              <h1 className="max-w-[18ch] text-balance text-[clamp(2.5rem,1.6rem+3.6vw,4.5rem)] text-foreground">
                {meta.h1Namn ?? service.title}{meta.h1Sep}
                {meta.accentLine && (
                  <>
                    <br />
                    <span className="text-navy">{meta.accentLine}</span>
                  </>
                )}
              </h1>

              {SERVICE_KORT_SVAR[service.slug] && (
                <p className="max-w-xl text-[1.1875rem] leading-[1.6] text-muted-foreground">{renderInline(SERVICE_KORT_SVAR[service.slug])}</p>
              )}
              <p className="max-w-xl text-[1.1875rem] leading-[1.6] text-muted-foreground">
                {service.description}
              </p>

              <div className="flex flex-wrap border-y border-border">
                {meta.specs.map((s) => (
                  <div key={s.k} className="flex min-w-[9rem] flex-1 flex-col gap-1 border-l border-border py-3.5 pl-4 pr-4 first:border-l-0 first:pl-0">
                    <span className="text-[0.875rem] font-semibold text-muted-foreground">{s.k}</span>
                    <span className="text-[1rem] font-semibold text-foreground">{s.v}</span>
                  </div>
                ))}
              </div>

              <div>
                <Link
                  to="/takkontroll"
                  className="inline-flex min-h-6 items-center text-[0.9375rem] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  {SERVICE_COPY.takkontrollLink}
                </Link>
                <ul className="mt-3 flex flex-wrap gap-x-6 gap-y-1.5 text-[0.875rem] text-muted-foreground" aria-label="Fakta om RoslagsTak">
                  {showsUtforandeChip(service.slug) && (
                    <li className="before:mr-2 before:inline-block before:h-1.5 before:w-1.5 before:bg-navy before:align-middle before:content-['']">
                      {SERVICE_COPY.chipUtforande}
                    </li>
                  )}
                  {tatskiktChip(service.slug) && (
                    <li className="before:mr-2 before:inline-block before:h-1.5 before:w-1.5 before:bg-navy before:align-middle before:content-['']">
                      {tatskiktChip(service.slug)}
                    </li>
                  )}
                  {visarFastPrisChip(service.slug) && (
                    <li className="before:mr-2 before:inline-block before:h-1.5 before:w-1.5 before:bg-navy before:align-middle before:content-['']">
                      {SERVICE_COPY.chipFastPris}
                    </li>
                  )}
                  <li className="before:mr-2 before:inline-block before:h-1.5 before:w-1.5 before:bg-navy before:align-middle before:content-['']">
                    {SERVICE_COPY.chipSvar}
                  </li>
                </ul>
              </div>

              <div className="mt-2 flex flex-col gap-5 sm:flex-row sm:items-center sm:gap-8">
                <Link to="/takkontroll" className="btn-cta text-[1.0625rem]">
                  {offertButtonFor(service.slug)}
                  <ArrowRight className="h-5 w-5" aria-hidden="true" />
                </Link>
                <a
                  href="tel:0701543639"
                  className="inline-flex items-center gap-2.5 whitespace-nowrap text-[1.0625rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent"
                >
                  <Phone className="h-5 w-5 text-accent" aria-hidden="true" />
                  {SERVICE_COPY.phone}
                </a>
              </div>

              {!NO_HOW_LINK_SERVICE_SLUGS.includes(service.slug) && (
                <Link
                  to="/hur-det-gar-till"
                  className="inline-flex items-center gap-2 self-start text-[0.9375rem] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  {SERVICE_COPY.howLink}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              )}
            </div>

            {/* Foto utan ram, skugga eller rundning */}
            <figure className="relative m-0">
              <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
                {heroProject ? (
                  <picture>
                    <source type="image/avif" srcSet={heroProject.heroResponsive.avifSrcSet} sizes="(min-width: 1024px) 40vw, 100vw" />
                    <source type="image/webp" srcSet={heroProject.heroResponsive.webpSrcSet} sizes="(min-width: 1024px) 40vw, 100vw" />
                    <img
                      src={heroProject.heroImage}
                      alt={heroProject.heroAlt}
                      width={heroProject.heroResponsive.width}
                      height={heroProject.heroResponsive.height}
                      fetchPriority="high"
                      decoding="async"
                      className="absolute inset-0 h-full w-full object-cover"
                    />
                  </picture>
                ) : (
                  <img
                    src={serviceImage}
                    alt={(slug && HERO_ALT[slug]) ?? "Drönarfoto av ett hus med rött tak."}
                    width={1200}
                    height={1500}
                    fetchPriority="high"
                    decoding="async"
                    className="absolute inset-0 h-full w-full object-cover"
                  />
                )}
              </div>
              {heroProject && (
                <figcaption className="pt-2.5 text-[0.8125rem] leading-snug text-muted-foreground">
                  {serviceHeroCaption(service.slug)}
                </figcaption>
              )}
            </figure>
          </div>
        </section>

        {/* Faktaband — tjänstspecifika nyckeltal */}
        <section aria-label="Snabbfakta" className="bg-background pb-4 lg:pb-6">
          {/* Trappan: en linjerad faktarad i stället för färgade kort. Tonen från datan avgör bara om värdet blir blått. */}
          <div className="mx-auto max-w-7xl px-6">
          <dl className="grid border-t-2 border-foreground md:grid-cols-2 lg:grid-cols-4">
            {blocks.factCards.map((f) => (
                <div key={f.label} className="flex flex-col gap-3 border-b border-border py-6 md:odd:pr-6 md:even:border-l md:even:pl-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0">
                  <dt className="text-[0.875rem] font-semibold text-muted-foreground">{f.label}</dt>
                  <dd>
                    <span className={`mb-2 block display text-[1.75rem] leading-none ${f.tone === "primary" || f.tone === "accent" ? "text-navy" : "text-foreground"}`}>
                      {f.value}
                    </span>
                    <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">{f.text}</p>
                  </dd>
                </div>
            ))}
          </dl>
          </div>
        </section>

        {blocks.blockPlacement === "before-spec" && specificBlock}






        {/* Teknisk specifikation — redaktionell text, arbetsgång och offertkolumn */}
        <section className="bg-background py-20 lg:py-28">
          <div className="mx-auto grid max-w-7xl gap-16 px-6 lg:grid-cols-[1.9fr_1fr] lg:gap-20">
            <div className="space-y-16">
              <Reveal>
                <h2 className="max-w-[24ch] text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
                  {meta.specHeading}
                </h2>
                {meta.lead && (
                  <p className="mt-8 max-w-[56ch] text-[1.25rem] font-medium leading-[1.55] text-foreground">
                    {meta.lead}
                  </p>
                )}
                <div className={meta.lead ? "mt-6 max-w-[68ch] text-[1.0625rem] leading-[1.75] text-muted-foreground [&>p]:mb-6" : "mt-8 max-w-[68ch] text-[1.0625rem] leading-[1.75] text-muted-foreground [&>p]:mb-6"}>
                  <p>{details.longDesc}</p>
                </div>
              </Reveal>

              <Reveal>
                <div className="border-t-2 border-foreground pt-8">
                  <h3 className="text-[clamp(1.375rem,1.2rem+0.6vw,1.75rem)] text-foreground">
                    {SERVICE_COPY.processHeading(details.process.length)}
                  </h3>
                  <ol className="mt-6 grid border-t border-border md:grid-cols-2 md:gap-x-12">
                    {details.process.map((step, i) => (
                      <li
                        key={step}
                        id={`steg-${i + 1}`}
                        className="flex items-start gap-4 border-b border-border py-3.5"
                      >
                        <span className="display mt-0.5 min-w-[3ch] shrink-0 text-[0.9375rem] tabular-nums text-navy">
                          {String(i + 1).padStart(2, "0")}.
                        </span>
                        <span className="text-[1rem] leading-[1.6] text-foreground">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </Reveal>
            </div>

            {/* Offertkolumn */}
            <aside className="flex flex-col gap-10 lg:sticky lg:top-28 lg:self-start">
              <div className="flex flex-col gap-5 border-t-2 border-navy bg-secondary p-6 lg:p-7">
                <h3 className="text-[1.375rem] text-foreground">{SERVICE_COPY.asideTitle}</h3>
                <p className="text-[0.9375rem] leading-relaxed text-muted-foreground">
                  {SERVICE_COPY.asideText}
                </p>
                <Link
                  to="/takkontroll"
                  className="btn-cta w-full justify-center"
                >
                  {SERVICE_COPY.asideCta}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="tel:0701543639"
                  className="inline-flex items-center gap-2.5 text-[1rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent"
                >
                  <Phone className="h-4 w-4 text-accent" aria-hidden="true" />
                  {SERVICE_COPY.phone}
                </a>
              </div>

              {detailImage && (
              <figure className="m-0 space-y-5">
                <div className="overflow-hidden bg-secondary">
                  <img
                    src={detailImage}
                    alt={(slug && DETAIL_ALT[slug]) ?? "Tak."}
                    width={1200}
                    height={900}
                    loading="lazy"
                    decoding="async"
                    className="aspect-[4/3] w-full object-cover"
                  />
                </div>
                {meta.photoNote && (
                  <figcaption className="flex items-start gap-3 border-t border-border pt-4 text-[13px] leading-relaxed text-muted-foreground">
                    <span className="mt-px shrink-0 text-[0.875rem] font-semibold text-navy">{SERVICE_COPY.photoLabel}</span>
                    {meta.photoNote}
                  </figcaption>
                )}
              </figure>
              )}

              <p className="border-t border-border pt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">
                {SERVICE_COPY.asideNote}
              </p>
            </aside>
          </div>
        </section>

        {blocks.blockPlacement === "after-spec" && specificBlock}

        {slug === "platarbeten" && (
          <section id="falsat" className="scroll-mt-24 border-b border-border bg-background py-20 lg:py-28">
            <div className="mx-auto max-w-3xl px-6">
              <h2 className="text-balance text-[clamp(1.6rem,1.3rem+1.2vw,2.25rem)] text-foreground">
                {SERVICE_COPY.falsat.heading}
              </h2>
              <p className="mt-4 text-[1.0625rem] leading-[1.7] text-muted-foreground">
                {SERVICE_COPY.falsat.text}
              </p>
            </div>
          </section>
        )}

        {/* Vad ingår. Takbytessidorna visar de tre lägena (samma data som startsidan och /priser, Vidar 2026-12-03 punkt 6 och 18–20);
            övriga tjänster behåller omfattningslistan. */}
        {takbyteIngar(slug!) ? (
          <section id="vad-ingar" className="scroll-mt-24 bg-secondary py-20 lg:py-28" aria-labelledby="ingar-heading">
            <div className="mx-auto max-w-7xl px-6">
              <div className="max-w-[62ch]">
                <h2 id="ingar-heading" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
                  {HOME_INGAR.heading}
                </h2>
                <p className="mt-5 text-[1.0625rem] leading-[1.7] text-muted-foreground">{PRISER_INGAR.intro}</p>
              </div>
              <IngarKolumner className="mt-12" />
            </div>
          </section>
        ) : (
          <section className="bg-secondary py-20 lg:py-28">
            <div className="mx-auto max-w-7xl px-6">
              <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
                <div className="max-w-xl">
                  <h2 className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
                    {SERVICE_COPY.scopeHeading}
                  </h2>
                </div>
                <p className="max-w-md text-[1rem] leading-relaxed text-muted-foreground">
                  {SERVICE_COPY.scopeNote}
                </p>
              </div>

              {/* Ingen numrering: det här är en mängd, inte en ordningsföljd. */}
              <ul className="mt-12 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
                {details.benefits.map((b, i) => (
                  <li key={b} className={`border-b border-border py-5 text-[1rem] leading-[1.6] text-foreground ${sistaRadSpann(details.benefits.length, i)}`}>
                    {b}
                  </li>
                ))}
              </ul>
            </div>
          </section>
        )}

        {blocks.blockPlacement === "after-scope" && specificBlock}



        {/* Fullbreddsfoto — fotot för sig, texten under på ljus botten (Trappan: inga blå övertoner utöver ServiceArea och sidfoten) */}
        <section aria-label="Hantverket" className="bg-background">
          <div className="h-[38vh] min-h-[280px] overflow-hidden lg:h-[46vh]">
          <img
            src={bandImage}
            alt={bandAlt}
            width={2000}
            height={1000}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover"
          />
          </div>
          <div className="border-b border-border">
            <div className="mx-auto w-full max-w-7xl px-6 py-10 lg:py-14">
              {meta.craftLine && (
                <p className="max-w-2xl display text-balance text-[clamp(1.5rem,1.1rem+1.6vw,2.25rem)] leading-[1.2] text-foreground">
                  {meta.craftLine}
                </p>
              )}
              <p className="mt-6 text-[0.875rem] text-muted-foreground">
                <span>{SERVICE_COPY.craftCaption(service.title, service.slug)}</span>
              </p>
            </div>
          </div>
        </section>


        {/* Bra att veta — faktarutor */}
        <section className="bg-background py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6">
            {PRIS_SOM_AVSNITT.includes(service.slug) && (
              <div id="pris" className="max-w-3xl scroll-mt-28">
                <h2 className="text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground">{goodToKnowBoxes(service.slug)[0].t}</h2>
                <p className="mt-3 text-[1.0625rem] leading-[1.7] text-muted-foreground">{goodToKnowBoxes(service.slug)[0].d}</p>
              </div>
            )}
            <div className={`grid border-t-2 border-foreground md:gap-x-10 ${PRIS_SOM_AVSNITT.includes(service.slug) ? "mt-12 md:grid-cols-2" : "md:grid-cols-3"}`}>
              {goodToKnowBoxes(service.slug).slice(PRIS_SOM_AVSNITT.includes(service.slug) ? 1 : 0).map((f, i) => (
                <div key={f.t} id={i === 0 && !PRIS_SOM_AVSNITT.includes(service.slug) ? "pris" : undefined} className="scroll-mt-28 border-b border-border py-6">
                  <h3 className="text-[1.125rem] text-foreground">{f.t}</h3>
                  <p className="mt-3 text-[0.9375rem] leading-[1.7] text-muted-foreground">{f.d}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {slug && SERVICE_EXTRAS[slug] && <ExtraBlocks blocks={SERVICE_EXTRAS[slug].blocks} wide />}

        {slug && serviceExtra[slug] && <ServiceExtraSections extra={serviceExtra[slug]} />}

        {slug && SERVICE_EXTRAS[slug] && <ExtraFaq extras={SERVICE_EXTRAS[slug]} path={`/tjanster/${slug}`} />}

        {slug === "eternit-asbest" && (
          <section className="border-t border-border bg-secondary py-20">
            <div className="mx-auto max-w-7xl px-6">
              <EternitSEOContent />
            </div>
          </section>
        )}

        {/* CTA — ljus ruta med blå överkant (Trappan), inte ett tredje blått band */}
        <section className="bg-background py-16 lg:py-20">
          <div className="mx-auto max-w-7xl px-6">
          <div className="border-t-2 border-navy bg-secondary p-6 md:p-10">
            <div className="flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between lg:gap-16">
              <div className="max-w-2xl">
                <h2 className="text-balance text-[clamp(1.6rem,1.3rem+1.2vw,2.25rem)] text-foreground">
                  {SERVICE_COPY.ctaHeading(service.slug, service.title)}
                </h2>
                <p className="mt-4 text-[1.0625rem] leading-[1.7] text-muted-foreground">
                  {SERVICE_COPY.ctaText(service.slug)}
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:shrink-0">
                {slug !== "eternit-asbest" && (
                  <Link
                    to="/takkontroll"
                    className="btn-cta"
                  >
                    {SERVICE_COPY.ctaOffert}
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
                <Link
                  to="/takkontroll"
                  className={
                    slug === "eternit-asbest"
                      ? "btn-cta"
                      : "inline-flex min-h-[3.25rem] items-center justify-center gap-3 border-2 border-foreground px-6 font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                  }
                >
                  {SERVICE_COPY.ctaAdvice}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>
          </div>
          </div>
        </section>

        {/* Relaterat innehåll */}
        <section className="bg-background py-20 lg:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <h2 className="max-w-xl text-balance text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground">
              {SERVICE_COPY.relatedHeading}
            </h2>
            <ul className="mt-10 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
              {serviceRelatedLinks(service.slug, services).map((link) => (
                <li key={link.to} className="border-b border-border">
                  <Link
                    to={link.to}
                    className="flex h-full items-center justify-between gap-4 py-4 text-[1rem] font-semibold text-foreground transition-colors hover:text-accent"
                  >
                    {link.label}
                    <ArrowRight
                      className="h-4 w-4 shrink-0 text-accent"
                      aria-hidden="true"
                    />
                  </Link>
                </li>
              ))}
            </ul>

            <div className="mt-14 border-t border-border pt-8">
              <Link
                to="/#tjanster"
                className="inline-flex items-center gap-2.5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:text-accent"
              >
                <ArrowLeft className="h-4 w-4 text-accent" aria-hidden="true" />
                {SERVICE_COPY.backToServices}
              </Link>
            </div>
          </div>
        </section>

        <GoogleReviews variant="band" />
      </main>
      <Footer />
    </>
  );
};


export default ServiceDetail;
