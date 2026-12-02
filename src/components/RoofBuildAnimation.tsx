import { useCallback, useEffect, useRef, useState } from "react";
import { m, useReducedMotion } from "framer-motion";
import { ArrowLeft, ArrowRight, Pause, Phone, Play, RotateCcw } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import RoofBuildVideo from "@/components/RoofBuildVideo";
import roofRaspont from "@/assets/roof-build-01-raspont.jpg";
import roofPapp from "@/assets/roof-build-02-papp.jpg";
import roofRannor from "@/assets/roof-build-03-rannor.jpg";
import roofVindskivor from "@/assets/roof-build-04-vindskivor.jpg";
import roofLakt from "@/assets/roof-build-05-lakt.jpg";
import roofPannor from "@/assets/roof-build-06-pannor.jpg";
import roofBeslag from "@/assets/roof-build-07-beslag.jpg";
import roofSnorasskydd from "@/assets/roof-build-08-snorasskydd.jpg";
import roofPoster from "@/assets/roof-build-poster.jpg";

interface Step {
  id: string;
  label: string;
  title: string;
  body: string;
  detail?: string;
  image: string;
  alt: string;
}

const STEPS: Step[] = [
  {
    id: "raspont",
    label: "Råspont",
    title: "Råspont",
    body: "Det gamla taket rivs. Råsponten är brädlagret som resten av taket vilar på.",
    detail: "Skadad råspont syns först när det gamla taket är rivet. Då får du besked och pris innan vi går vidare.",
    image: roofRaspont,
    alt: "3D-visualisering av ett tak med råspont",
  },
  {
    id: "papp",
    label: "Underlagspapp",
    title: "Underlagspapp",
    body: "Ny underlagspapp läggs på råsponten.",
    detail: "Det är takets andra skydd, under ytmaterialet.",
    image: roofPapp,
    alt: "3D-visualisering av ett tak med underlagspapp",
  },
  {
    id: "rannor",
    label: "Hängrännor",
    title: "Fotplåt och hängrännor",
    body: "Fotplåten leder vattnet ner i hängrännan.",
    detail: "Hängrännor och stuprör byts om de ingår i offerten.",
    image: roofRannor,
    alt: "3D-visualisering av fotplåt och hängrännor",
  },
  {
    id: "vindskivor",
    label: "Vindskivor",
    title: "Vindskivor",
    body: "Vindskivorna och plåten på gavlarna är takets kanter.",
    image: roofVindskivor,
    alt: "3D-visualisering av vindskivor och gavelbeslag",
  },
  {
    id: "lakt",
    label: "Läkt",
    title: "Läkt",
    body: "Ströläkt och bärläkt läggs ovanpå underlaget.",
    detail: "Läkten bär takmaterialet.",
    image: roofLakt,
    alt: "3D-visualisering av ströläkt och bärläkt på ett tak",
  },
  {
    id: "pannor",
    label: "Takpannor",
    title: "Takpannor eller plåt",
    body: "Det nya takmaterialet läggs: pannor eller plåt.",
    detail: "Vilket material det blir står i offerten.",
    image: roofPannor,
    alt: "3D-visualisering av mörka takpannor",
  },
  {
    id: "beslag",
    label: "Plåtbeslag",
    title: "Nock och plåtbeslag",
    body: "Plåtbeslag monteras kring skorsten, ventiler och genomföringar.",
    image: roofBeslag,
    alt: "3D-visualisering av nockpannor och plåtbeslag på ett tak",
  },
  {
    id: "snorasskydd",
    label: "Snörasskydd",
    title: "Taksäkerhet och slutgenomgång",
    body: "Taksäkerhet, som snörasskydd, monteras om den ingår i offerten.",
    detail: "Arbetet avslutas med en slutgenomgång tillsammans med dig.",
    image: roofSnorasskydd,
    alt: "3D-visualisering av snörasskydd på ett tak",
  },
];

const AUTOPLAY_MS = 2400;

/* Redesign "Trappan" (2026-12): ljus sektion, kraftig linje över bild och steglista, inga gradienter, skuggor eller rundningar.
   Stegen är en verklig följd, så numreringen står kvar. Bara bildbytet tonar, och inte alls vid reducerad rörelse. */
const colHeadCls = "text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground";
const ctrlCls =
  "inline-flex min-h-12 items-center gap-3 border-2 px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent disabled:pointer-events-none disabled:opacity-35";

const RoofBuildAnimation = () => {
  const reduce = Boolean(useReducedMotion());
  const sectionRef = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const element = sectionRef.current;
    if (!element) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting) && !started.current) {
          started.current = true;
          setPlaying(!reduce);
          observer.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [reduce]);

  useEffect(() => {
    if (!playing) return;
    const timeout = window.setTimeout(() => {
      setStep((current) => {
        if (current === STEPS.length - 1) {
          setPlaying(false);
          return current;
        }
        return current + 1;
      });
    }, AUTOPLAY_MS);
    return () => window.clearTimeout(timeout);
  }, [playing, step]);

  const goTo = (index: number) => {
    setPlaying(false);
    setStep(Math.max(0, Math.min(STEPS.length - 1, index)));
  };

  const restart = useCallback(() => {
    setStep(0);
    setPlaying(!reduce);
  }, [reduce]);

  const current = STEPS[step];
  const progress = ((step + 1) / STEPS.length) * 100;

  return (
    <section id="hur-det-gar-till" aria-label="Så går ett takbyte till" className="border-b border-border bg-background py-20 lg:py-28">
      <div ref={sectionRef} className="mx-auto max-w-7xl px-6">
        <div className="mb-12 grid items-end gap-8 lg:mb-16 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <SectionHeading
              meta="Metodik"
              title="Så byggs taket upp, lager för lager"
              intro="Följ ett komplett takbyte lager för lager."
            />
          </div>
          <div className="lg:col-span-4 lg:text-right">
            <p className="display text-[clamp(2.5rem,1.8rem+2.4vw,4rem)] leading-none tabular-nums text-accent">
              {String(step + 1).padStart(2, "0")}<span className="text-muted-foreground/50">/{String(STEPS.length).padStart(2, "0")}</span>
            </p>
            <p className={`mt-3 ${colHeadCls}`}>{current.label}</p>
          </div>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-8">
            <figure className="m-0 border-t-2 border-foreground">
              <figcaption className="flex items-center justify-between gap-4 py-3">
                <span className={colHeadCls}>Takbyte — visuell arbetsgång</span>
                <span className={`tabular-nums ${colHeadCls}`}>RT / 0{step + 1}</span>
              </figcaption>

              <div className="relative aspect-[3/2] overflow-hidden bg-secondary">
                <img
                  src={roofPoster}
                  alt="Förhandsvisning: så går ett takbyte till, steg för steg"
                  width={1920}
                  height={1280}
                  loading="lazy"
                  decoding="async"
                  className="absolute inset-0 h-full w-full object-cover"
                />
                {STEPS.map((item, index) => (
                  <m.img
                    key={item.id}
                    src={item.image}
                    alt={item.alt}
                    width={1536}
                    height={1024}
                    loading={index === 0 ? "eager" : "lazy"}
                    aria-hidden={index === step ? undefined : true}
                    initial={false}
                    animate={{ opacity: index <= step ? 1 : 0 }}
                    transition={{ duration: reduce ? 0 : 0.8, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0 h-full w-full object-cover"
                    style={{ zIndex: index + 1 }}
                  />
                ))}
              </div>

              <div className="border-b border-border py-6">
                <p className={colHeadCls}>Steg {String(step + 1).padStart(2, "0")}</p>
                <h3 aria-live="polite" className="mt-2 text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2.25rem)] text-foreground">
                  {current.title}
                </h3>
                <div className="mt-6 h-0.5 bg-border">
                  <div className="h-full bg-accent transition-[width] duration-500" style={{ width: `${progress}%` }} />
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <button type="button" aria-label="Föregående steg" onClick={() => goTo(step - 1)} disabled={step === 0} className={`${ctrlCls} border-border`}>
                    <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Föregående
                  </button>
                  <button type="button" onClick={() => goTo(step + 1)} disabled={step === STEPS.length - 1} className={`${ctrlCls} border-foreground`}>
                    Nästa steg <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <button type="button" onClick={() => step === STEPS.length - 1 ? restart() : setPlaying((value) => !value)} className={`${ctrlCls} border-border`}>
                    {step === STEPS.length - 1 ? <><RotateCcw className="h-4 w-4" aria-hidden="true" /> Spela om</> : playing ? <><Pause className="h-4 w-4" aria-hidden="true" /> Pausa</> : <><Play className="h-4 w-4" aria-hidden="true" /> Spela</>}
                  </button>
                </div>
              </div>
            </figure>
          </div>

          <div className="lg:col-span-4 lg:col-start-9 lg:row-span-2 lg:row-start-1">
            <ol className="border-t-2 border-foreground">
              {STEPS.map((item, index) => {
                const selected = index === step;
                return (
                  <li key={item.id} className="border-b border-border">
                    <button type="button" onClick={() => goTo(index)} aria-current={selected ? "step" : undefined} className={`group w-full border-l-2 pl-4 pr-2 ${selected ? "pb-3 pt-4" : "py-4"} text-left transition-colors ${selected ? "border-accent" : "border-transparent hover:border-border"}`}>
                      <span className="flex items-baseline gap-4">
                        <span className={`display w-6 shrink-0 text-[0.9375rem] tabular-nums ${selected ? "text-accent" : "text-muted-foreground"}`}>{String(index + 1).padStart(2, "0")}</span>
                        <span className={`text-[1.0625rem] font-semibold ${selected ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"}`}>{item.title}</span>
                      </span>
                    </button>
                    {selected && (
                      <div className="border-l-2 border-accent pb-5 pl-14 pr-2">
                        <p className="text-[0.9375rem] leading-[1.65] text-foreground">{item.body}</p>
                        {item.detail && <p className="pt-2 text-[0.875rem] leading-[1.6] text-muted-foreground">{item.detail}</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ol>

            <div className="mt-8 flex flex-col gap-3">
              <a href="/offert" className="btn-cta">Räkna på ditt takbyte <ArrowRight className="h-4 w-4" aria-hidden="true" /></a>
              <a href="tel:0701543639" className="inline-flex min-h-[3.25rem] items-center justify-center gap-3 border-2 border-foreground px-6 font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"><Phone className="h-4 w-4" aria-hidden="true" />070-154 36 39</a>
            </div>
          </div>

          <div className="lg:col-span-8">
            <RoofBuildVideo />
          </div>
        </div>
      </div>

      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify({ "@context": "https://schema.org", "@type": "HowTo", name: "Så går ett takbyte till – steg för steg", description: "RoslagsTaks arbetsgång vid takbyte: råspont, underlagspapp, hängrännor, vindskivor, läkt, takpannor och plåtbeslag.", image: "https://roslagstak.se/takbyte-animation-thumbnail.jpg", thumbnailUrl: "https://roslagstak.se/takbyte-animation-preview.jpg", step: STEPS.map((item, index) => ({ "@type": "HowToStep", position: index + 1, name: item.title, text: item.detail ? `${item.body} ${item.detail}` : item.body })) }) }} />
    </section>
  );
};

export default RoofBuildAnimation;