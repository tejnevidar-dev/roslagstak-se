import { useLocation } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import NotFound from "@/pages/NotFound";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import LeadForm from "@/components/LeadForm";
import { adLandingCopy, getAdLanding, type AdLanding } from "@/data/ad-landings";
import { AD_FAQS as faqs, AD_STEPS as steps, AD_TEXT, AD_TRUST as trust } from "@/data/ad-landing-text";
import logo from "@/assets/roslagstak-logo.png";

const PHONE_DISPLAY = "070-154 36 39";
const PHONE_HREF = "tel:0701543639";

const AdLandingPage = () => {
  const { pathname } = useLocation();
  const landing = getAdLanding(pathname.replace(/^\/offert\//, "").replace(/\/$/, ""));
  if (!landing) return <NotFound />;

  const inPlace = `${landing.prep} ${landing.name}`;
  const copy = adLandingCopy(landing);

  return (
    <>
      <SEOHead
        title={`Takbyte ${inPlace} — fast pris efter takkontroll`}
        description={`Nytt tak ${inPlace}? Kostnadsfri takkontroll och fast pris. 10 års utförandegaranti. Svar inom 24 timmar.`}
        canonical={`https://roslagstak.se/offert/${landing.slug}`}
        noindex
      />

      <header className="sticky top-0 z-40 border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-6">
          <img src={logo} alt="RoslagsTak" width={1437} height={535} className="h-9 w-auto" />
          <a
            href={PHONE_HREF}
            className="btn-cta gap-2 px-5 text-[0.9375rem]"
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            <span className="hidden sm:inline">{PHONE_DISPLAY}</span>
            <span className="sm:hidden">Ring</span>
          </a>
        </div>
      </header>

      <main className="pb-28 md:pb-0">
        <section className="border-b border-border bg-secondary">
          <div className="mx-auto grid max-w-7xl items-start gap-12 px-6 py-12 md:py-20 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-7">
              <p className="rule-label mb-6">
                Takläggare {inPlace}
              </p>
              <h1 className="max-w-[20ch] font-display text-[clamp(2.1rem,6vw,3.4rem)] font-semibold leading-[1.07] tracking-[-0.025em] text-balance text-foreground">
                {copy.h1Lead} <span className="text-accent">{copy.h1Accent}</span>
              </h1>
              <p className="mt-6 max-w-[50ch] text-[1.125rem] leading-[1.7] text-muted-foreground">
                {copy.intro}
              </p>
              <a
                href={PHONE_HREF}
                className="btn-cta mt-8 gap-2.5 px-8 text-[1.0625rem]"
              >
                <Phone className="h-5 w-5" aria-hidden="true" /> Ring {PHONE_DISPLAY}
              </a>
              <ul className="mt-10 max-w-xl border-t border-border">
                {trust.map((t) => (
                  <li key={t} className="border-b border-border py-3 text-[0.9375rem] leading-snug text-foreground">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <div id="forfragan" className="scroll-mt-24 lg:col-span-5">
              <LeadForm
                source={`Annonssida /offert/${landing.slug} (${landing.name})`}
                formName="annons"
                ort={landing.slug}
                addressPlaceholder={`Gatuadress, ${landing.name}`}
              />
            </div>
          </div>
        </section>

        <section className="bg-background py-20 md:py-28" aria-labelledby="ad-steps-heading">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:gap-16">
            <h2
              id="ad-steps-heading"
              className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] leading-[1.12] text-foreground lg:col-span-4"
            >
              {AD_TEXT.stepsHeading}
            </h2>
            <ol className="border-t-2 border-foreground lg:col-span-8">
              {steps.map((s, i) => (
                <li key={s.title} className="grid gap-x-6 border-b border-border py-6 sm:grid-cols-[3rem_1fr]">
                  <span className="font-display text-3xl leading-none text-accent tabular-nums">{i + 1}</span>
                  <div>
                    <h3 className="text-[1.25rem] leading-snug text-foreground">{s.title}</h3>
                    <p className="mt-2 max-w-[56ch] text-[1rem] leading-[1.65] text-muted-foreground">{s.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* TILLFÄLLIGT BORTTAG 2026-09-29 (Marknadschefen/juristen, #1l): prissektionen visade
            "från ca 1 200/1 300/2 000 kr/m²", under CRM:s golv (MFL 10 §, vilseledande).
            Återställ med riktpriser när Vidar beslutat P1 (ledning/jurist/prisjamforelse-mfl-bedomning.md) —
            se git-historiken för den borttagna `prices`-listan och <ul>-renderingen. */}
        <section className="border-y border-border bg-secondary py-20 md:py-28" aria-labelledby="ad-price-heading">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:gap-16">
            <div className="lg:col-span-4">
              <h2
                id="ad-price-heading"
                className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] leading-[1.12] text-foreground"
              >
                {AD_TEXT.priceHeading}
              </h2>
            </div>
            <div className="lg:col-span-8">
              <p className="max-w-[60ch] text-[1.0625rem] leading-[1.7] text-muted-foreground">
                {AD_TEXT.priceText}
              </p>
            </div>
          </div>
        </section>

        <section className="bg-background py-20 md:py-28" aria-labelledby="ad-faq-heading">
          <div className="mx-auto grid max-w-7xl gap-10 px-6 lg:grid-cols-12 lg:gap-16">
            <h2
              id="ad-faq-heading"
              className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] leading-[1.12] text-foreground lg:col-span-4"
            >
              {AD_TEXT.faqHeading}
            </h2>
            <Accordion type="single" collapsible className="border-t-2 border-foreground lg:col-span-8">
              {faqs.map((f, i) => (
                <AccordionItem key={f.q} value={`f-${i}`} className="border-b border-border">
                  <AccordionTrigger className="py-5 text-left font-display text-[1.125rem] text-foreground hover:no-underline md:text-[1.25rem]">
                    {f.q}
                  </AccordionTrigger>
                  <AccordionContent className="max-w-3xl pb-6 text-[1.0625rem] leading-[1.7] text-muted-foreground">{f.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        <section className="bg-background pb-20 md:pb-28">
          <div className="mx-auto max-w-7xl px-6">
          <div className="flex flex-col items-start justify-between gap-6 border border-border border-t-2 border-t-accent bg-background p-6 md:p-10 lg:flex-row lg:items-center">
            <h2 className="max-w-[24ch] text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] leading-tight text-foreground">
              {AD_TEXT.finalHeading}
            </h2>
            <div className="flex shrink-0 flex-col gap-3 sm:flex-row">
              <a
                href={PHONE_HREF}
                className="btn-cta gap-2 whitespace-nowrap px-7 text-[1rem]"
              >
                <Phone className="h-4 w-4" aria-hidden="true" /> {PHONE_DISPLAY}
              </a>
              <a
                href="#forfragan"
                className="inline-flex min-h-12 items-center justify-center gap-2 whitespace-nowrap border-2 border-foreground px-6 text-[1rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                Skicka förfrågan <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border bg-background px-5 py-6 text-center text-[13px] text-muted-foreground">
        RoslagsTak ·{" "}
        <a href="/" className="underline underline-offset-4 hover:text-foreground">
          roslagstak.se
        </a>{" "}
        ·{" "}
        <a href="/cookies" className="underline underline-offset-4 hover:text-foreground">
          Cookies
        </a>
      </footer>

      <div
        role="region"
        aria-label="Ring eller boka takkontroll"
        className="fixed inset-x-0 bottom-0 z-50 flex gap-3 border-t border-border bg-background px-4 py-3 md:hidden"
      >
        <a
          href={PHONE_HREF}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 border-2 border-foreground bg-background text-[0.9375rem] font-semibold text-foreground"
        >
          <Phone className="h-4 w-4" aria-hidden="true" /> Ring
        </a>
        <a
          href="#forfragan"
          className="flex min-h-12 flex-1 items-center justify-center gap-2 bg-cta text-[0.9375rem] font-semibold text-cta-foreground"
        >
          Boka takkontroll
        </a>
      </div>
    </>
  );
};

export default AdLandingPage;
