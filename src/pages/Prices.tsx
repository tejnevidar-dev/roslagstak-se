import { useScrollToHash } from "@/lib/use-scroll-to-hash";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageHero from "@/components/PageHero";
import RelatedLinks from "@/components/RelatedLinks";
import GoogleReviews from "@/components/GoogleReviews";
import QuickContactFacts from "@/components/QuickContactFacts";
import RiktprisPerMaterial from "@/components/RiktprisPerMaterial";
import IngarKolumner from "@/components/IngarKolumner";
import PrisExempel from "@/components/PrisExempel";
import { PRISER_INGAR } from "@/data/home-erbjudande";
import { PRICES_PAGE_TEXT } from "@/data/prices-page-text";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

import {
  priceData,
  priceFaqs,
  PRICE_HERO_TEXT,
  PRICE_NOTE,
  PRICE_ROT_TITLE,
  PRICE_ROT_TEXT,
  PRICE_FACTORS_TITLE,
  PRICE_FACTORS_TEXT,
} from "@/data/prices";

const Prices = () => {
  useScrollToHash();
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: priceFaqs.map((faq) => ({
      "@type": "Question",
      name: faq.question,
      acceptedAnswer: { "@type": "Answer", text: faq.answer },
    })),
  };

  return (
    <>
      <SEOHead
        title="Takbyte pris 2026: tegel, betongpannor och plåt efter ROT"
        description="Vad kostar takbyte med tegel, betongpannor eller plåt? Riktpriser per material efter ROT-avdrag, inkl. moms. Fast pris i offerten efter kostnadsfri takkontroll."
        canonical="https://roslagstak.se/priser"
      />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <Header />
      <main>
        <div className="pt-20">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Priser" }]} />
        </div>
        <PageHero
          compact
          eyebrow={PRICES_PAGE_TEXT.eyebrow}
          title="Vad kostar takbyte och takrenovering i Roslagen?"
          text={PRICE_HERO_TEXT}
        />

        <div className="mx-auto max-w-7xl px-6 pb-20 pt-2 md:pb-28">
          <div className="mb-14 max-w-5xl">
            <QuickContactFacts />
          </div>
          {/* Price tables */}
          <p className="mb-8 max-w-3xl text-[0.875rem] leading-[1.6] text-muted-foreground">
            {PRICE_NOTE}
          </p>
          <div className="mb-16 max-w-5xl space-y-12 md:mb-20 md:space-y-14">
            {priceData.map((category) => (
              <div key={category.category} className="border-t-2 border-foreground">
                <div className="border-b border-border py-4">
                  <h2 className="text-[1.375rem] leading-snug text-foreground md:text-[1.5rem]">{category.category}</h2>
                </div>
                <div>
                  {category.items.map((item) => (
                    <div
                      key={item.name}
                      id={"anchor" in item ? (item as { anchor: string }).anchor : undefined}
                      className="flex scroll-mt-28 flex-col gap-2 border-b border-border py-5 sm:flex-row sm:items-baseline sm:justify-between sm:gap-10"
                    >
                      <div>
                        <h3 className="text-[1rem] font-semibold text-foreground">{item.name}</h3>
                        <p className="mt-1 text-[0.9375rem] leading-[1.6] text-muted-foreground">{item.description}</p>
                      </div>
                      <span className="text-[1.0625rem] font-semibold tabular-nums text-foreground sm:shrink-0 sm:whitespace-nowrap sm:text-right md:text-[1.125rem]">{item.priceRange}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Räkneexempel 150 m² betongpannor, direkt under tabellen (Vidar 2026-12-04) */}
          <PrisExempel className="mb-16 md:mb-20" />

          {/* Vad ingår i tre lägen, samma data som startsidan (förtroendeuppdraget 2026-12-03) */}
          <section id="vad-ingar" className="mb-16 max-w-5xl scroll-mt-28 md:mb-20" aria-labelledby="priser-ingar-heading">
            <h2 id="priser-ingar-heading" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
              {PRISER_INGAR.heading}
            </h2>
            <p className="mt-4 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{PRISER_INGAR.intro}</p>
            <IngarKolumner className="mt-8" />
          </section>

          <RiktprisPerMaterial />

          <div className="mb-16 grid max-w-5xl gap-10 md:mb-20 md:grid-cols-2 md:gap-12">
          {/* ROT info */}
          <div className="border-t-2 border-foreground pt-6">
            <h2 className="text-balance text-[1.5rem] leading-snug text-foreground">
              {PRICE_ROT_TITLE}
            </h2>
            <p className="mt-4 text-[1.0625rem] leading-[1.7] text-muted-foreground">
              {PRICE_ROT_TEXT}
            </p>
            <Link
              to="/blogg/rot-avdrag-takbyte"
              className="mt-5 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              Läs mer om ROT-avdrag <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Vad påverkar priset */}
          <div className="border-t-2 border-foreground pt-6">
            <h2 className="text-balance text-[1.5rem] leading-snug text-foreground">
              {PRICE_FACTORS_TITLE}
            </h2>
            <p className="mt-4 text-[1.0625rem] leading-[1.7] text-muted-foreground">
              {PRICE_FACTORS_TEXT}
            </p>
            <Link
              to="/blogg/kostnad-takbyte-2026"
              className="mt-5 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
            >
              Läs hela guiden: Vad kostar ett takbyte? <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
          </div>

          {/* FAQ */}
          <div className="mb-16 max-w-5xl md:mb-20">
            <h2 className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
              {PRICES_PAGE_TEXT.faqHeading}
            </h2>
            <Accordion type="single" collapsible className="mt-8 border-t-2 border-foreground">
              {priceFaqs.map((faq, i) => (
                <AccordionItem key={i} value={`faq-${i}`} className="border-b border-border">
                  <AccordionTrigger className="py-5 text-left font-display text-[1.125rem] text-foreground hover:no-underline md:text-[1.25rem]">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="max-w-3xl pb-6 text-[1.0625rem] leading-[1.7] text-muted-foreground">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>

          {/* CTA */}
          <div className="max-w-5xl">
            <div className="border border-border border-t-2 border-t-navy bg-background p-6 md:p-8">
              <h2 className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">
                {PRICES_PAGE_TEXT.ctaHeading}
              </h2>
              <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
                {PRICES_PAGE_TEXT.ctaText}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/offert"
                  className="btn-cta"
                >
                  Konfigurera din offert <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="tel:+46701543639"
                  className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  Ring 070-154 36 39
                </a>
              </div>
            </div>
          </div>
        </div>
        <GoogleReviews variant="band" />
        <RelatedLinks currentPath="/priser" title={PRICES_PAGE_TEXT.relatedTitle} />
      </main>
      <Footer />
    </>
  );
};

export default Prices;
