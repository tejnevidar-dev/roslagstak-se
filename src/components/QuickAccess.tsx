import { Link } from "react-router-dom";
import { Phone, ArrowRight } from "lucide-react";
import { HOME_QUICK } from "@/data/home-sections";

/* Redesign "Trappan" (2026-12): två vägar in, satta som redaktionella poster under en kraftig linje i stället för kort.
   Hela posten är klickbar; rubriken blir blå vid hover. Ingen lyfteffekt, ingen kursiv, ingen blå helyta. */
const entryCls =
  "group flex flex-col border-t-2 border-foreground pt-6 transition-colors hover:border-accent focus-visible:border-accent lg:pt-8";

const QuickAccess = () => {
  const [a, b] = HOME_QUICK.cards;
  const body = (card: typeof a) => (
    <>
      <span className="text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{card.label}</span>
      <h3 className="mt-4 text-[clamp(1.5rem,1.2rem+1.1vw,2rem)] text-foreground transition-colors group-hover:text-accent">
        {card.title}
      </h3>
      <p className="mt-4 max-w-[48ch] text-[1.0625rem] leading-[1.65] text-muted-foreground">{card.text}</p>
      <span className="mt-6 inline-flex items-center gap-2 text-[1rem] font-semibold text-accent">
        {card.cta}
        <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
      </span>
    </>
  );

  return (
    <section aria-labelledby="snabbval" className="bg-secondary py-16 lg:py-24">
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="rule-label">{HOME_QUICK.eyebrow}</p>
            <h2 id="snabbval" className="mt-5 max-w-[22ch] text-[clamp(2rem,1.4rem+2.2vw,3rem)] text-foreground">
              {HOME_QUICK.heading}
            </h2>
          </div>
          <a
            href="tel:0701543639"
            className="inline-flex items-center gap-3 self-start text-[1.0625rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent lg:self-auto"
          >
            <Phone className="h-5 w-5 text-accent" aria-hidden="true" />
            {HOME_QUICK.phone}
          </a>
        </div>

        <div className="mt-12 grid gap-12 md:grid-cols-2 md:gap-10 lg:mt-16 lg:gap-16">
          <Link to="/tjanster/takomlaggning" className={entryCls}>
            {body(a)}
          </Link>
          <a href="/offert" className={entryCls}>
            {body(b)}
          </a>
        </div>
      </div>
    </section>
  );
};

export default QuickAccess;
