import { ArrowUpRight } from "lucide-react";
import { HOME_MATERIAL, HOME_PARTNERS, HOME_PARTNERS_TEXT } from "@/data/home-partners";

/**
 * Material vi använder och samarbetspartners på startsidan (Vidar 2026-12-02, loggorna ersatta av text efter Juristen
 * 2026-12-03). Text i src/data/home-partners.ts.
 */
const Partners = () => (
  <section aria-labelledby="leverantorer" className="border-y border-border py-16 lg:py-20">
    <div className="mx-auto max-w-7xl px-6">
      {/* Ingressen struken på Vidars ord 2026-12-03 ("orelevanta"): rubriken står ensam. */}
      <h2 id="leverantorer" className="max-w-[26ch] text-balance text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] text-foreground">
        {HOME_PARTNERS_TEXT.heading}
      </h2>

      {/* Juristen 2026-12-03: inga loggor utan skriftligt tillstånd, materialen står som ord. Inga ord om partnerskap,
          auktorisation eller certifiering. */}
      <ul className="mt-10 grid border-t border-border sm:grid-cols-3">
        {HOME_MATERIAL.map((m) => (
          <li key={m.namn} className="border-b border-border py-5 sm:border-b-0 sm:py-6 sm:pr-8 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:pl-8">
            <span className="block font-display text-[1.375rem] leading-tight text-foreground">{m.namn}</span>
            <span className="mt-1.5 block text-[0.9375rem] leading-snug text-muted-foreground">{m.vad}</span>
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
