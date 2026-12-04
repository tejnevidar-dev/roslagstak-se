import { HOME_GARANTI } from "@/data/home-erbjudande";
import GarantiMarke from "@/components/GarantiMarke";

/* Uppdraget "Trust, credibility & commercial development" (2026-12-03): garantier och ansvar.
   Tre skydd som inte får blandas ihop (vår garanti, lagen, försäkring; tillverkarens struken av Vidar 2026-12-04) står som en lista med hårlinjer.
   Garantimärket (Vidar 2026-12-04) säger 20 års garanti, inget om certifiering. På stora skärmar står det i heronas hörn i stället. "Om något blir fel" säger bara det som är belagt (svar inom 24 h). */
const HomeGaranti = () => (
  <section id="garantier" className="bg-background py-20 lg:py-28" aria-labelledby="garanti-heading">
    <div className="mx-auto max-w-7xl px-6">
      <div className="grid grid-cols-12 gap-y-10 lg:gap-x-16">
        <div className="col-span-12 lg:col-span-4">
          <h2 id="garanti-heading" className="text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
            {HOME_GARANTI.heading}
          </h2>
          <p className="mt-5 text-[1.125rem] leading-[1.7] text-foreground/85">{HOME_GARANTI.intro}</p>
          <GarantiMarke className="mt-10 h-32 w-32 lg:hidden" />
        </div>

        <div className="col-span-12 lg:col-span-8">
          <dl>
            {HOME_GARANTI.items.map((item) => (
              <div key={item.title} className="grid gap-2 border-t border-border py-6 md:grid-cols-[14rem_minmax(0,1fr)] md:gap-8">
                <dt className="text-[1.125rem] font-semibold text-foreground">{item.title}</dt>
                <dd className="text-[1.0625rem] leading-relaxed text-muted-foreground">{item.text}</dd>
              </div>
            ))}
          </dl>

          <div className="mt-10 border-t-2 border-navy pt-6">
            <h3 className="text-[1.25rem] font-semibold text-foreground">{HOME_GARANTI.felHeading}</h3>
            <p className="mt-3 max-w-[62ch] text-[1.0625rem] leading-relaxed text-foreground/85">{HOME_GARANTI.felText}</p>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default HomeGaranti;
