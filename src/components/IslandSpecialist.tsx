import { Anchor, Ship, Wrench, ArrowRight } from "lucide-react";
import { ISLAND_TEXT } from "@/data/taktyper-text";

/**
 * Skärgårdsblocket på /taktyper (Marknadschefen, backlog 1cl, underlag-taktyper-2026-10-05.md avsnitt 5): tre kort och ett
 * stycke. Ingen ö-lista (öarna utan bilväg, 10o), ingen "samma villkor som på fastlandet", ingen 30-årsgaranti och
 * Blidö och Singö nämns högst en gång. Ö-lydelsen är den ur location-mall.ts.
 */
const highlights = [Ship, Wrench, Anchor].map((icon, i) => ({ icon, ...ISLAND_TEXT.highlights[i] }));

const IslandSpecialist = () => {
  return (
    <section
      id="o-specialist"
      className="border-b border-border bg-background py-24 md:py-36"
      aria-labelledby="island-heading"
    >
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-14 max-w-3xl lg:mb-20">
          <p className="rule-label mb-6">{ISLAND_TEXT.eyebrow}</p>
          <h2 id="island-heading" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
            {ISLAND_TEXT.heading}
          </h2>
        </div>

        <div className="mb-16 grid gap-10 md:mb-20 md:grid-cols-3 md:gap-10">
          {highlights.map((item) => (
            <div
              key={item.title}
              className="border-t-2 border-foreground pt-6"
            >
              <item.icon className="h-5 w-5 text-accent" aria-hidden="true" />
              <h3 className="mt-4 text-balance text-[1.375rem] leading-snug text-foreground">{item.title}</h3>
              <p className="mt-3 text-[1rem] leading-[1.65] text-muted-foreground">{item.description}</p>
            </div>
          ))}
        </div>

        <div className="max-w-5xl">
          <div className="border-l-2 border-accent bg-secondary px-6 py-6 md:px-8">
            <p className="max-w-3xl text-[1.0625rem] leading-[1.7] text-foreground">
              {ISLAND_TEXT.note}
            </p>
            <div className="mt-6">
              <a
                href="/takkontroll"
                className="btn-cta text-[0.9375rem]"
              >
                Boka kostnadsfri takkontroll
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default IslandSpecialist;
