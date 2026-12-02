import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { locationIndex as locations } from "@/data/location-index";
import { synligaOrter } from "@/data/avindexerade-orter";
import { regionIntros, regionOrder } from "@/data/regions";
import {
  HOME_AREA_INTRO,
  HOME_AREA_PANEL,
  HOME_AREA_SEO_HEADING,
  HOME_AREA_SEO_PARAGRAPHS,
  homeAreaIntroText,
} from "@/data/home-area";
import type { ReactNode } from "react";

/** Fetstil i texterna är markerad med ** och interna länkar med [text](/länk) (se home-area.ts). */
const withBold = (s: string): ReactNode[] =>
  s.split(/(\*\*[^*]+\*\*|\[[^\]]+\]\(\/[^)\s]*\))/).map((part, i) => {
    const länk = part.match(/^\[([^\]]+)\]\((\/[^)\s]*)\)$/);
    if (länk)
      return (
        <Link key={i} to={länk[2]} className="font-semibold underline decoration-foreground/30 underline-offset-4 transition-colors hover:text-accent hover:decoration-accent">
          {länk[1]}
        </Link>
      );
    const fet = part.match(/^\*\*([^*]+)\*\*$/);
    return fet ? <strong key={i} className="font-semibold">{fet[1]}</strong> : part;
  });

const areas = regionOrder
  .filter((region) => synligaOrter(locations).some((l) => l.region === region))
  .map((region) => ({
    region,
    locations: synligaOrter(locations.filter((l) => l.region === region)),
    description: regionIntros[region] ?? "",
  }));

/* Redesign "Trappan" (2026-12): ett av sidans två mörka band. Rubrikspalten följer med (sticky) medan regionerna rullar förbi.
   Regionerna är ingen följd, så ingen numrering och inga ankarikoner. SEO-texten står på ljus botten under bandet,
   ordagrant som förut (home-area.ts). */
const ServiceArea = () => {
  return (
    <section id="omraden" aria-labelledby="area-heading">
      <div className="bg-marine py-20 text-marine-foreground lg:py-28">
        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-y-12 px-6 lg:gap-x-16">
          <div className="col-span-12 lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <p className="rule-label !text-marine-foreground/75">{HOME_AREA_INTRO.eyebrow}</p>
              <h2 id="area-heading" className="mt-5 text-balance text-[clamp(2rem,1.4rem+2.2vw,3rem)]">
                {HOME_AREA_INTRO.headingA} <span className="text-accent">{HOME_AREA_INTRO.headingB}</span>
              </h2>
              <p className="mt-6 text-[1.0625rem] leading-relaxed text-marine-foreground/80">
                {homeAreaIntroText(areas.length)}
              </p>

              <div className="mt-10 border-t border-marine-foreground/25 pt-8">
                <p className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-marine-foreground/70">
                  {HOME_AREA_PANEL.label}
                </p>
                <p className="mt-4 flex items-baseline gap-3">
                  <span className="display text-[3.5rem] tabular-nums leading-none">{areas.length}</span>
                  <span className="text-[1.25rem] font-semibold">{HOME_AREA_PANEL.unit}</span>
                </p>
                <p className="mt-5 text-[0.9375rem] leading-relaxed text-marine-foreground/80">{HOME_AREA_PANEL.workflow}</p>
                <p className="mt-6 border-t border-marine-foreground/25 pt-5 text-[0.9375rem] leading-relaxed text-marine-foreground/80">
                  <span className="font-semibold text-marine-foreground">{HOME_AREA_PANEL.islandLead}</span> {HOME_AREA_PANEL.islandText}
                </p>
              </div>
            </div>
          </div>

          <div className="col-span-12 lg:col-span-8">
            {areas.map((area) => (
              <div key={area.region} className="border-t border-marine-foreground/20 py-8 last:border-b">
                <h3 className="text-[clamp(1.35rem,1.15rem+0.8vw,1.75rem)]">{area.region}</h3>
                <p className="mt-3 max-w-2xl text-[1rem] leading-relaxed text-marine-foreground/80">{area.description}</p>
                <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-[0.875rem] text-marine-foreground/80">
                  {area.locations.map((place) => (
                    <li key={place.slug}>
                      <Link
                        to={`/taklaggare-${place.slug}`}
                        className="underline decoration-marine-foreground/30 underline-offset-4 transition-colors hover:text-marine-foreground hover:decoration-marine-foreground"
                      >
                        {place.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <Link
              to="/omraden"
              className="mt-9 inline-flex items-center gap-2 text-[1rem] font-semibold text-marine-foreground underline decoration-marine-foreground/40 underline-offset-[6px] hover:decoration-marine-foreground"
            >
              {HOME_AREA_PANEL.allLink}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-background py-16 lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-y-8 px-6 lg:gap-x-16">
          <div className="col-span-12 lg:col-span-4">
            <h3 className="text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground">{HOME_AREA_SEO_HEADING}</h3>
          </div>
          <div className="col-span-12 text-[1rem] leading-[1.7] text-foreground/85 lg:col-span-8 lg:columns-2 lg:gap-12 [&>p]:mb-5">
            {HOME_AREA_SEO_PARAGRAPHS.map((stycke) => (
              <p key={stycke.slice(0, 40)}>{withBold(stycke)}</p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

export default ServiceArea;
