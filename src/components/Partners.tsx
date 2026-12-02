import { ArrowUpRight } from "lucide-react";
import { HOME_LEVERANTORER, HOME_PARTNERS, HOME_PARTNERS_TEXT } from "@/data/home-partners";

/**
 * Leverantörsloggor och samarbetspartners på startsidan (Vidar 2026-12-02). Text och källor i src/data/home-partners.ts.
 * Loggorna är olänkade och dämpade (gråskala) så att raden stöder förtroendet utan att ta fokus från referensjobben.
 */
const Partners = () => (
  <section aria-labelledby="leverantorer" className="border-y border-border bg-secondary/40 py-16 lg:py-20">
    <div className="mx-auto max-w-7xl px-6">
      <div className="grid grid-cols-12 items-end gap-y-5 lg:gap-8">
        <div className="col-span-12 lg:col-span-7">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.28em] text-accent">
            <span aria-hidden="true" className="h-px w-12 bg-accent/50" />
            {HOME_PARTNERS_TEXT.eyebrow}
          </p>
          <h2
            id="leverantorer"
            className="mt-5 max-w-[26ch] font-display text-[clamp(1.5rem,2.4vw,2rem)] font-bold leading-[1.18] tracking-[-0.02em] text-foreground text-balance"
          >
            {HOME_PARTNERS_TEXT.heading}
          </h2>
        </div>
        <p className="col-span-12 max-w-[46ch] text-[16px] leading-relaxed text-muted-foreground lg:col-span-5 lg:justify-self-end">
          {HOME_PARTNERS_TEXT.intro}
        </p>
      </div>

      {/* Fem loggor: två kolumner på mobil där den sista tar hela raden (ingen tom ruta), alla fem på en rad från sm. */}
      <ul className="mt-10 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-5">
        {HOME_LEVERANTORER.map((l) => (
          <li
            key={l.namn}
            className="group flex flex-col items-center justify-between gap-4 bg-background px-5 py-7 last:col-span-2 sm:px-3 sm:last:col-span-1 lg:px-5"
          >
            <div className="flex h-14 w-full items-center justify-center">
              <img
                src={l.src}
                alt={`${l.namn} logotyp`}
                width={l.bredd}
                height={l.hojd}
                loading="lazy"
                decoding="async"
                className="max-h-full w-auto max-w-[80%] object-contain opacity-75 grayscale transition-[filter,opacity] duration-500 group-hover:opacity-100 group-hover:grayscale-0"
              />
            </div>
            <span className="text-center text-[11px] font-semibold uppercase tracking-[0.18em] text-muted-foreground">
              {l.roll}
            </span>
          </li>
        ))}
      </ul>

      <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-baseline sm:gap-10">
        <h3 className="shrink-0 text-[11px] font-semibold uppercase tracking-[0.24em] text-accent">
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
                  className="inline-flex items-center gap-1 font-semibold text-primary underline underline-offset-4 hover:no-underline"
                >
                  {p.namn}
                  <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : (
                <span className="font-semibold text-foreground">{p.namn}</span>
              )}
              <span> – {p.beskrivning}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  </section>
);

export default Partners;
