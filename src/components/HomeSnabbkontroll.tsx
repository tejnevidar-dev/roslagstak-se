import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { HOME_SNABBKONTROLL as S } from "@/data/home-snabbkontroll";

/* Snabbkontroll (Vidar 2026-12-04, idén från en konkurrents tabell, egen form och egna ord).
   Besökaren väljer vad hen ser; panelen visar tecken, när det är akut och vanliga åtgärder ur problembiblioteket
   och leder vidare till takkontrollen. Den första situationen är vald från start, så sektionen är läsbar utan klick.
   Mobil: valen ligger i en rad som rullar i sidled, panelen direkt under. Desktop: valen till vänster, panelen till höger. */
const HomeSnabbkontroll = () => {
  const [vald, setVald] = useState(0);
  const id = useId();
  const rad = S.rader[vald];

  return (
    <section id="snabbkontroll" className="bg-paper py-20 lg:py-28" aria-labelledby="snabbkontroll-heading">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-12 gap-y-10 lg:gap-x-16">
          <div className="col-span-12 lg:col-span-5">
            <h2 id="snabbkontroll-heading" className="text-balance text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
              {S.heading}
            </h2>
            <p className="mt-5 max-w-[52ch] text-[1.125rem] leading-[1.7] text-foreground/85">{S.intro}</p>

            <div
              role="group"
              aria-label={S.valLabel}
              className="-mx-6 mt-8 flex gap-2 overflow-x-auto px-6 pb-2 lg:mx-0 lg:mt-10 lg:flex-col lg:gap-0 lg:overflow-visible lg:px-0 lg:pb-0"
            >
              {S.rader.map((r, i) => {
                const aktiv = i === vald;
                return (
                  <button
                    key={r.slug}
                    type="button"
                    aria-pressed={aktiv}
                    aria-controls={`${id}-panel`}
                    onClick={() => setVald(i)}
                    className={[
                      "shrink-0 whitespace-nowrap rounded-full border px-4 py-2.5 text-left text-[0.9375rem] transition-colors",
                      "lg:flex lg:min-h-[52px] lg:items-center lg:justify-between lg:whitespace-normal lg:rounded-none lg:border-0 lg:border-t lg:px-0 lg:py-3 lg:text-[1.0625rem] lg:last:border-b",
                      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-paper",
                      aktiv
                        ? "border-navy bg-navy text-white lg:border-line-2 lg:bg-transparent lg:font-semibold lg:text-foreground"
                        : "border-line-2 bg-background text-foreground/80 hover:border-navy hover:text-foreground lg:border-line-2 lg:bg-transparent",
                    ].join(" ")}
                  >
                    <span>{r.situation}</span>
                    <ArrowRight
                      aria-hidden="true"
                      className={`hidden h-4 w-4 shrink-0 transition-[opacity,transform] lg:block ${aktiv ? "translate-x-0 text-accent opacity-100" : "-translate-x-1 opacity-0"}`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="col-span-12 lg:col-span-7">
            <div id={`${id}-panel`} aria-live="polite" className="border border-line-2 bg-background p-6 sm:p-8 lg:p-10">
              <h3 className="text-[clamp(1.375rem,1.2rem+0.6vw,1.625rem)] leading-snug text-foreground">{rad.situation}</h3>

              <dl className="mt-6">
                {(
                  [
                    [S.rubriker.tecken, rad.tecken],
                    [S.rubriker.akut, rad.akut],
                    [S.rubriker.atgarder, `${rad.atgarder} ${S.atgarderRad}`],
                  ] as const
                ).map(([rubrik, text]) => (
                  <div key={rubrik} className="grid gap-1.5 border-t border-border py-5 md:grid-cols-[11rem_minmax(0,1fr)] md:gap-6">
                    <dt className="text-[1rem] font-semibold text-foreground">{rubrik}</dt>
                    <dd className="text-[1.0625rem] leading-relaxed text-muted-foreground">{text}</dd>
                  </div>
                ))}
              </dl>

              <div className="flex flex-col gap-5 border-t border-border pt-6 sm:flex-row sm:items-center sm:justify-between">
                <a
                  href="/takkontroll"
                  className="btn-cta group inline-flex min-h-[52px] items-center justify-center gap-3 px-6 text-[1rem] font-semibold"
                >
                  {S.cta}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
                <Link
                  to={rad.lank}
                  className="text-[1rem] text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  {S.lasMer} {rad.situation.toLowerCase()}
                </Link>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:items-baseline sm:justify-between sm:gap-8">
              <p className="max-w-[60ch] text-[0.9375rem] leading-relaxed text-muted-foreground">{S.sakerhet}</p>
              <Link
                to="/takproblem"
                className="shrink-0 text-[0.9375rem] text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                {S.allaLank}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HomeSnabbkontroll;
