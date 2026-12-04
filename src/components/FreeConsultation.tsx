import { ArrowRight, Phone } from "lucide-react";
import { FREE_CONSULT } from "@/data/offert-text";
import SectionHeading from "@/components/SectionHeading";

/* Redesign "Trappan" (2026-12): ljust band i stället för helblått (högst två marinblå band per sida: tjänsteområdet och
   sidfoten). De tre vägarna är alternativ, ingen följd, så numreringen visas inte. Samma text och ordning som förut.
   Vidar 2026-12-04: knapparna har samma bredd så kanterna linjerar, och blå kontur (trygghetens färg). Bara ringknappen
   till vänster är helblå, så den förblir sidans huvudval. */
const FreeConsultation = () => {
  return (
    <section id="radgivning" className="border-b border-border bg-secondary py-20 md:py-28" aria-labelledby="consultation-heading">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
          <div className="lg:col-span-5">
            <SectionHeading
              id="consultation-heading"
              title={FREE_CONSULT.heading}
              intro={FREE_CONSULT.text}
            />
            <a href="tel:+46701543639" className="btn-cta mt-8">
              <Phone className="h-4 w-4" aria-hidden="true" /> 070-154 36 39
            </a>
          </div>

          <div className="lg:col-span-7">
            <div className="border-t-2 border-foreground">
              {FREE_CONSULT.items.map((item) => (
                <div
                  key={item.no}
                  className="flex flex-col gap-4 border-b border-border py-6 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div>
                    <h3 className="text-[1.25rem] leading-snug text-foreground">{item.title}</h3>
                    {item.text && <p className="mt-1 text-[1rem] leading-[1.6] text-muted-foreground">{item.text}</p>}
                  </div>
                  <a
                    href={item.href}
                    className="inline-flex min-h-12 w-full shrink-0 items-center justify-between gap-3 self-start border-2 border-accent px-5 text-[0.9375rem] font-semibold text-accent transition-colors hover:bg-accent hover:text-accent-foreground focus-visible:bg-accent focus-visible:text-accent-foreground sm:w-60 sm:self-auto"
                  >
                    {item.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default FreeConsultation;
