import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import type { SpecificBlock } from "@/data/service-blocks";
import { SIGNALS_COLUMNS } from "@/data/service-page";

/* Redesign "Trappan" (2026-12): samma text och ordning som förut, bara layouten är ny.
   Ljus botten med en tunn linje mot sektionen ovanför, kraftig linje över tabeller och listor,
   kolumnrubriker i grått i stället för ett blått tabellhuvud, inga zebrarader, kort, skuggor eller intoningar.
   Löpnummer bara där ordningen betyder något (regelverkets steg, årstiderna). */
const sectionCls = "border-t border-border bg-background py-20 lg:py-24";
const colHeadCls = "text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground";

/** Rubrikhuvud som delas av alla blocktyper. */
const BlockHead = ({ eyebrow, heading, intro }: { eyebrow: string; heading: string; intro: string }) => (
  <div className="max-w-3xl">
    <p className="rule-label">{eyebrow}</p>
    <h2 className="mt-5 text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
      {heading}
    </h2>
    <p className="mt-5 max-w-[68ch] text-[1.0625rem] leading-[1.7] text-muted-foreground">{intro}</p>
  </div>
);

/**
 * Tjänstspecifikt innehållsblock. Varje blocktyp har egen struktur
 * så att tjänstesidorna skiljer sig i uppbyggnad, inte bara i text.
 */
const ServiceSpecificBlock = ({ block }: { block: SpecificBlock }) => {
  if (block.kind === "matrix" || block.kind === "dimension") {
    const isDimension = block.kind === "dimension";
    return (
      <section className={sectionCls}>
        <div className="mx-auto max-w-7xl px-6">
          <BlockHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />

          <div className="mt-12 overflow-x-auto">
            <table className="w-full min-w-[42rem] border-collapse border-t-2 border-foreground text-left">
              <thead>
                <tr className="border-b border-foreground">
                  {block.columns.map((c) => (
                    <th key={c} scope="col" className={`py-3 pr-6 first:w-[30%] ${colHeadCls}`}>
                      {c}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {block.rows.map((row) => (
                  <tr key={row[0]} className="border-b border-border">
                    {row.map((cell, ci) => (
                      <td
                        key={`${row[0]}-${ci}`}
                        className={`py-4 pr-6 align-top ${
                          ci === 0
                            ? "text-[1rem] font-semibold text-foreground"
                            : ci === 1 && isDimension
                              ? "display text-[1rem] tabular-nums text-accent"
                              : "text-[0.9375rem] leading-[1.6] text-muted-foreground"
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {block.footnote && (
            <p className="mt-6 max-w-[68ch] text-[0.875rem] leading-relaxed text-muted-foreground">{block.footnote}</p>
          )}
        </div>
      </section>
    );
  }

  if (block.kind === "signals") {
    return (
      <section className={sectionCls}>
        <div className="mx-auto max-w-7xl px-6">
          <BlockHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />

          <ul className="mt-12 border-t-2 border-foreground">
            <li className={`hidden border-b border-foreground py-3 lg:grid lg:grid-cols-[1fr_1fr_1fr] lg:gap-8 ${colHeadCls}`}>
              {SIGNALS_COLUMNS.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </li>
            {block.items.map((it) => (
              <li key={it.sign} className="border-b border-border">
                <div className="grid gap-3 py-5 lg:grid-cols-[1fr_1fr_1fr] lg:gap-8">
                  <p className="text-[1rem] font-semibold leading-snug text-foreground">
                    {it.sign}
                  </p>
                  <p className="text-[0.9375rem] leading-[1.65] text-muted-foreground">{it.meaning}</p>
                  <p className="text-[0.9375rem] leading-[1.65] text-foreground">
                    {it.action}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (block.kind === "lookup") {
    return (
      <section className={sectionCls}>
        <div className="mx-auto max-w-7xl px-6">
          <BlockHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />

          <ul className="mt-12 border-t-2 border-foreground">
            <li className={`hidden border-b border-foreground py-3 lg:grid lg:grid-cols-[1fr_1fr] lg:gap-8 ${colHeadCls}`}>
              {block.columns.map((c) => (
                <span key={c}>{c}</span>
              ))}
            </li>
            {block.items.map((it) => (
              <li key={it.sign} className="border-b border-border">
                <div className="grid gap-3 py-5 lg:grid-cols-[1fr_1fr] lg:gap-8">
                  <p className="text-[1rem] font-semibold leading-snug text-foreground">
                    {it.sign}
                  </p>
                  <p className="text-[0.9375rem] leading-[1.65] text-foreground">
                    <Link
                      to={it.to}
                      className="inline-flex items-center gap-2 font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
                    >
                      {it.label}
                      <ArrowRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </Link>
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    );
  }

  if (block.kind === "regulatory") {
    return (
      <section className={sectionCls}>
        <div className="mx-auto max-w-7xl px-6">
          <BlockHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />

          <ol className="mt-12 grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-10 lg:grid-cols-3">
            {block.steps.map((s) => (
              <li key={s.code} className="flex flex-col gap-3 border-b border-border py-6">
                <span className="display text-[0.9375rem] tabular-nums text-accent">{s.code}</span>
                <h3 className="text-[1.125rem] text-foreground">{s.title}</h3>
                <p className="text-[0.9375rem] leading-[1.7] text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    );
  }

  if (block.kind === "checklist") {
    return (
      <section className={sectionCls}>
        <div className="mx-auto grid max-w-7xl gap-14 px-6 lg:grid-cols-[1fr_1.6fr] lg:gap-20">
          <BlockHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />

          <div className={`grid gap-x-12 gap-y-10 ${block.groups.length > 1 ? "sm:grid-cols-2" : "max-w-2xl"}`}>
            {block.groups.map((g) => (
              <div key={g.title} className="border-t-2 border-foreground pt-4">
                <h3 className="text-[1.125rem] text-foreground">
                  {g.title}
                </h3>
                <ul className="mt-3 divide-y divide-border border-t border-border">
                  {g.items.map((it) => (
                    <li key={it} className="py-2.5 text-[0.9375rem] leading-[1.6] text-muted-foreground">
                      {it}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>
    );
  }

  // season
  return (
    <section className={sectionCls}>
      <div className="mx-auto max-w-7xl px-6">
        <BlockHead eyebrow={block.eyebrow} heading={block.heading} intro={block.intro} />

        <ol className="mt-12 grid border-t-2 border-foreground md:grid-cols-2 lg:grid-cols-4">
          {block.periods.map((p) => (
            <li
              key={p.label}
              className="flex flex-col gap-3 border-b border-border py-6 md:odd:pr-6 md:even:border-l md:even:pl-6 lg:border-b-0 lg:border-l lg:px-6 lg:first:border-l-0 lg:first:pl-0"
            >
              <span className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-accent">{p.label}</span>
              <h3 className="text-[1.25rem] leading-snug text-foreground">
                {p.title}
              </h3>
              <p className="text-[0.9375rem] leading-[1.7] text-muted-foreground">{p.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
};

export default ServiceSpecificBlock;
