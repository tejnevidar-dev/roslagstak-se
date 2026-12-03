import { HOME_PROCESS } from "@/data/home-erbjudande";

/* Uppdraget "Trust, credibility & commercial development" (2026-12-03): arbetsgången i sex steg.
   Stegen är en verklig följd, så de är numrerade. Ljus bakgrund (paper), mörka band sparas till områdena och sidfoten.
   Varje steg bygger på något vi faktiskt gör (källorna står i src/data/home-erbjudande.ts). */
const HomeProcess = () => (
  <section id="sa-gar-det-till" className="bg-paper py-20 lg:py-28" aria-labelledby="process-heading">
    <div className="mx-auto max-w-7xl px-6">
      <div className="max-w-[62ch]">
        <h2 id="process-heading" className="text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
          {HOME_PROCESS.heading}
        </h2>
        <p className="mt-5 text-[1.125rem] leading-[1.7] text-foreground/85">{HOME_PROCESS.intro}</p>
      </div>

      <ol className="mt-12 grid gap-x-16 md:grid-cols-2">
        {HOME_PROCESS.steps.map((step, i) => (
          <li key={step.title} className="grid grid-cols-[3rem_minmax(0,1fr)] gap-x-4 border-t border-line-2 py-7">
            <span aria-hidden="true" className="text-[1.75rem] font-semibold leading-none tabular-nums text-navy">
              {i + 1}
            </span>
            <div>
              <h3 className="text-[1.25rem] font-semibold leading-snug text-foreground">{step.title}</h3>
              <p className="mt-2 text-[1.0625rem] leading-relaxed text-foreground/80">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  </section>
);

export default HomeProcess;
