import { HOME_LEVERANTORER, HOME_PARTNERS_TEXT } from "@/data/home-partners";

/**
 * Leverantörsloggor på startsidan (Vidar 2026-12-02). Text och källor i src/data/home-partners.ts.
 * Loggorna är olänkade och dämpade (gråskala) så att raden stöder förtroendet utan att ta fokus från referensjobben.
 * Vidar 2026-12-03: loggorna tillbaka (ersätter textrutnätet), rubriken "Leverantörer vi använder". Inga ord om
 * partnerskap, auktorisation eller certifiering i raden.
 */
const Partners = () => (
  <section aria-labelledby="leverantorer" className="border-y border-border py-16 lg:py-20">
    <div className="mx-auto max-w-7xl px-6">
      {/* Ingressen struken på Vidars ord 2026-12-03 ("orelevanta"): rubriken står ensam. */}
      <h2 id="leverantorer" className="max-w-[26ch] text-balance text-[clamp(1.5rem,1.2rem+1vw,1.875rem)] text-foreground">
        {HOME_PARTNERS_TEXT.heading}
      </h2>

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

      {/* Samarbetspartners (Kompentra, StegMontören) borttagna helt, Vidar 2026-12-07. */}
    </div>
  </section>
);

export default Partners;
