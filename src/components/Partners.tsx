import { ArrowUpRight } from "lucide-react";
import { HOME_LEVERANTORER, HOME_PARTNERS, HOME_PARTNERS_TEXT } from "@/data/home-partners";

/**
 * Leverantörsloggor och samarbetspartners på startsidan (Vidar 2026-12-02). Text och källor i src/data/home-partners.ts.
 * Loggorna är olänkade och dämpade (gråskala) så att raden stöder förtroendet utan att ta fokus från referensjobben.
 */
const Partners = () => (
  <section aria-labelledby="leverantorer" className="border-y border-border py-16 lg:py-20">
    <div className="mx-auto max-w-7xl px-6">
      <div className="grid grid-cols-12 items-end gap-y-5 lg:gap-8">
        <div className="col-span-12 lg:col-span-7">
          <h2 id="leverantorer" className="max-w-[26ch] text-balance text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] text-foreground">
            {HOME_PARTNERS_TEXT.heading}
          </h2>
        </div>
        <p className="col-span-12 max-w-[46ch] text-[16px] leading-relaxed text-muted-foreground lg:col-span-5 lg:justify-self-end">
          {HOME_PARTNERS_TEXT.intro}
        </p>
      </div>

      {/* Förädling 2026-12-03: loggorna står fritt på bandet, utan rutor runt. Två per rad på mobil, alla fem på en rad på lg. */}
      <ul className="mt-12 grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
        {HOME_LEVERANTORER.map((l) => (
          <li
            key={l.namn}
            className="group flex flex-col items-start gap-3 last:col-span-2 sm:last:col-span-1"
          >
            <div className="flex h-12 w-full items-center">
              <img
                src={l.src}
                alt={`${l.namn} logotyp`}
                width={l.bredd}
                height={l.hojd}
                loading="lazy"
                decoding="async"
                className="max-h-full w-auto max-w-[70%] object-contain object-left opacity-75 grayscale transition-[filter,opacity] duration-500 group-hover:opacity-100 group-hover:grayscale-0"
              />
            </div>
            <span className="text-[0.875rem] text-muted-foreground">
              {l.roll}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-14 flex flex-col gap-4 border-t border-border pt-8 sm:flex-row sm:items-baseline sm:gap-10">
        <h3 className="shrink-0 text-[1rem] text-foreground">
          {HOME_PARTNERS_TEXT.partnersRubrik}
        </h3>
        <ul className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-x-10">
          {HOME_PARTNERS.map((p) => (
            <li key={p.namn} className="text-[15px] leading-snug text-muted-foreground">
              {p.lankad ? (
                <a
                  href={p.url}
                  target="_blank"
                  rel="noopener"
                  className="inline-flex min-h-6 items-center gap-1 font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
                >
                  {p.namn}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-semibold text-foreground">{p.namn}</span>
              )}
              <span className="block">{p.beskrivning}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Partners;
