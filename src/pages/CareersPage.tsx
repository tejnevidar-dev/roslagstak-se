import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, ChevronDown } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import JsonLd from "@/components/JsonLd";
import AnsokanForm from "@/components/AnsokanForm";
import { buildBreadcrumbSchema } from "@/lib/schema";
import heroWebp from "@/assets/project-singo-lakeview.webp";
import heroJpg from "@/assets/project-singo-lakeview.jpg";
import {
  KARRIAR_ANSOKAN,
  KARRIAR_FORMER,
  KARRIAR_HERO,
  KARRIAR_INTRO,
  KARRIAR_KONTAKT_EPOST,
  KARRIAR_KORTHET,
  KARRIAR_OMRADEN,
  KARRIAR_SEO,
  KARRIAR_STEG,
  KARRIAR_TJANSTER,
  KARRIAR_UPPGIFTER,
  KARRIAR_UPPGIFTER_ANSVARIG,
  KARRIAR_VARFOR,
} from "@/data/karriar";

/* Karriärsidan (Vidar 2026-12-07). Upplägget efter Svenska Entreprenadgruppens karriärsida: bild-hero med två knappar,
   intro, arbetet steg för steg, varför oss, anställd eller eget företag, lediga tjänster som rader och ansökan med
   formulär. Sajtens egna klasser och färger, inga nya typsnitt. Riktigt jobbfoto (Singö), inga AI-bilder. */

const PATH = "/karriar";
const h2 = "text-balance text-[clamp(1.875rem,1.4rem+1.8vw,2.75rem)] text-foreground";
const omradeNamn = (id: string) => KARRIAR_OMRADEN.find((o) => o.id === id)?.namn;

const CareersPage = () => {
  const [vald, setVald] = useState<{ omrade?: string; tjanst: string | null }>({ tjanst: null });

  const ansokTill = (omrade: string, tjanst: string) => {
    setVald({ omrade: omradeNamn(omrade), tjanst });
    document.getElementById("ansok")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      <SEOHead title={KARRIAR_SEO.title} description={KARRIAR_SEO.description} canonical={`https://roslagstak.se${PATH}`} />
      <JsonLd
        data={buildBreadcrumbSchema([
          { name: "Hem", path: "/" },
          { name: "Karriär", path: PATH },
        ])}
      />
      <Header />
      <main>
        {/* Hero: fotot bakom, samma mörka toning som startsidan */}
        <section className="relative isolate overflow-hidden bg-primary text-white" aria-label="Karriär">
          <picture className="absolute inset-0 -z-10">
            <source type="image/webp" srcSet={heroWebp} />
            <img src={heroJpg} alt="" className="h-full w-full object-cover" fetchPriority="high" />
          </picture>
          <div
            className="absolute inset-0 -z-10 bg-primary/75 lg:bg-[linear-gradient(90deg,hsl(var(--primary)/0.94)_0%,hsl(var(--primary)/0.82)_50%,hsl(var(--primary)/0.35)_100%)]"
            aria-hidden="true"
          />
          <div className="mx-auto max-w-7xl px-6 pb-16 pt-32 md:pb-24 md:pt-40">
            <p className="mb-5 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-white/80">{KARRIAR_HERO.eyebrow}</p>
            <h1 className="max-w-[16ch] font-display text-[clamp(2.5rem,1.4rem+4vw,4.5rem)] leading-[1.05] text-white">{KARRIAR_HERO.title}</h1>
            <p className="mt-6 max-w-[54ch] text-[1.125rem] leading-[1.6] text-white/90 lg:text-[1.1875rem]">{KARRIAR_HERO.text}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a
                href="#ansok"
                className="group inline-flex min-h-[56px] items-center justify-center gap-3 px-7 text-[1.0625rem] rounded-full bg-accent font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
              >
                {KARRIAR_HERO.knappAnsok}
                <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
              </a>
              <a
                href="#lediga-tjanster"
                className="inline-flex min-h-[56px] items-center justify-center gap-3 rounded-full border border-white/60 px-7 text-[1.0625rem] font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
              >
                {KARRIAR_HERO.knappTjanster}
              </a>
            </div>
          </div>
        </section>

        <div className="pt-6">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Karriär", path: PATH }]} withSchema={false} />
        </div>

        {/* Intro + i korthet */}
        <section className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:py-24 lg:grid-cols-[7fr_5fr] lg:gap-20">
          <div>
            <h2 className={h2}>{KARRIAR_INTRO.rubrik}</h2>
            {KARRIAR_INTRO.stycken.map((s) => (
              <p key={s} className="mt-6 max-w-[62ch] text-[1.125rem] leading-relaxed text-muted-foreground">{s}</p>
            ))}
          </div>
          <aside aria-label="I korthet" className="self-start border border-border bg-secondary p-8">
            <p className="rule-label mb-6">I korthet</p>
            <dl className="grid gap-5">
              {KARRIAR_KORTHET.map((r) => (
                <div key={r.etikett} className="border-b border-border pb-4 last:border-0 last:pb-0">
                  <dt className="text-[0.8125rem] font-semibold uppercase tracking-[0.1em] text-muted-foreground">{r.etikett}</dt>
                  <dd className="mt-1 text-[1.125rem] font-semibold text-foreground">{r.varde}</dd>
                </div>
              ))}
            </dl>
          </aside>
        </section>

        {/* Arbetet steg för steg (verklig ordning) */}
        <section className="border-y border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
            <h2 className={h2}>{KARRIAR_STEG.rubrik}</h2>
            <ol className="mt-12 grid gap-10 md:grid-cols-2 lg:grid-cols-4 lg:gap-8">
              {KARRIAR_STEG.steg.map((s, i) => (
                <li key={s.rubrik} className="border-t-2 border-foreground pt-5">
                  <span className="font-display text-[2rem] leading-none text-accent" aria-hidden="true">{i + 1}</span>
                  <h3 className="mt-4 text-[1.25rem] text-foreground">{s.rubrik}</h3>
                  <p className="mt-3 text-[1rem] leading-relaxed text-muted-foreground">{s.text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Varför RoslagsTak */}
        <section className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <h2 className={h2}>{KARRIAR_VARFOR.rubrik}</h2>
          <div className="mt-12 grid gap-10 md:grid-cols-3 md:gap-8">
            {KARRIAR_VARFOR.punkter.map((p) => (
              <div key={p.rubrik}>
                <h3 className="text-[1.25rem] text-foreground">{p.rubrik}</h3>
                <p className="mt-3 text-[1rem] leading-relaxed text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Anställd eller eget företag */}
        <section className="border-y border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
            <h2 className={h2}>{KARRIAR_FORMER.rubrik}</h2>
            <p className="mt-5 max-w-[62ch] text-[1.125rem] leading-relaxed text-muted-foreground">{KARRIAR_FORMER.intro}</p>
            <div className="mt-10 grid gap-6 md:grid-cols-2">
              {KARRIAR_FORMER.former.map((f) => (
                <div key={f.rubrik} className="border border-border bg-background p-8">
                  <h3 className="text-[1.25rem] text-foreground">{f.rubrik}</h3>
                  <p className="mt-3 text-[1rem] leading-relaxed text-muted-foreground">{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Lediga tjänster: rader som på en jobbsida, detaljerna fälls ut */}
        <section id="lediga-tjanster" className="scroll-mt-24">
          <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
            <p className="rule-label mb-6">Lediga tjänster</p>
            <h2 className={h2}>Vi söker just nu</h2>
            <ul className="mt-10 border-t border-border">
              {KARRIAR_TJANSTER.map((t) => (
                <li key={t.id} id={t.id} className="border-b border-border">
                  <details className="group">
                    <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-6 [&::-webkit-details-marker]:hidden">
                      <span>
                        <span className="block text-[1.375rem] font-semibold text-foreground">{t.titel}</span>
                        <span className="mt-1 block text-[0.9375rem] text-muted-foreground">{t.meta.join(" · ")}</span>
                      </span>
                      <ChevronDown className="mt-2 h-6 w-6 shrink-0 text-foreground transition-transform duration-200 group-open:rotate-180" aria-hidden="true" />
                    </summary>
                    <div className="max-w-[68ch] pb-8">
                      <p className="text-[1.0625rem] leading-relaxed text-muted-foreground">{t.sammanfattning}</p>
                      <h3 className="mt-6 text-[1.125rem] text-foreground">Vi söker dig som</h3>
                      <ul className="mt-3 list-disc space-y-2 pl-5 text-[1.0625rem] leading-relaxed text-muted-foreground">
                        {t.krav.map((k) => (
                          <li key={k}>{k}</li>
                        ))}
                      </ul>
                      <p className="mt-5 text-[1.0625rem] leading-relaxed text-muted-foreground">{t.meriterande}</p>
                      <button
                        type="button"
                        onClick={() => ansokTill(t.omrade, t.titel)}
                        className="group mt-7 inline-flex min-h-[52px] items-center justify-center gap-3 px-6 text-[1rem] rounded-full bg-accent font-semibold text-accent-foreground transition-colors hover:bg-accent/90"
                      >
                        Ansök till tjänsten
                        <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
                      </button>
                    </div>
                  </details>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Ansökan */}
        <section id="ansok" className="scroll-mt-24 border-y border-border bg-secondary">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:py-24 lg:grid-cols-[5fr_7fr] lg:gap-20">
            <div>
              <h2 className={h2}>{KARRIAR_ANSOKAN.rubrik}</h2>
              <p className="mt-6 max-w-[52ch] text-[1.125rem] leading-relaxed text-muted-foreground">{KARRIAR_ANSOKAN.text}</p>
              {vald.tjanst && (
                <p className="mt-6 text-[1rem] text-foreground">
                  Du söker: <strong className="font-semibold">{vald.tjanst}</strong>
                </p>
              )}
            </div>
            <AnsokanForm omrade={vald.omrade} tjanst={vald.tjanst} />
          </div>
        </section>

        <section id="om-dina-uppgifter" className="mx-auto max-w-7xl scroll-mt-24 px-6 py-12">
          <h2 className="text-[1.125rem] text-foreground">Om dina uppgifter</h2>
          <p className="mt-3 max-w-[80ch] text-[0.9375rem] leading-relaxed text-muted-foreground">
            {KARRIAR_UPPGIFTER_ANSVARIG}{" "}
            <Link to="/impressum" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
              Impressum
            </Link>
            . {KARRIAR_UPPGIFTER} Kontakt:{" "}
            <a href={`mailto:${KARRIAR_KONTAKT_EPOST}`} className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
              {KARRIAR_KONTAKT_EPOST}
            </a>
            .
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
};

export default CareersPage;
