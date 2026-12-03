import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

import { locationIndex as locations } from "@/data/location-index";
import { synligaOrter } from "@/data/avindexerade-orter";
import { regionOrder } from "@/data/regions";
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
  }));

/* Redesign "Trappan" (2026-12), förädlad 2026-12-03: sidans enda mörka band. Rubrikspalten följer med (sticky) medan
   regionerna rullar förbi. Ingen etikett, ingen tvåfärgsrubrik, ingen stor siffra. Regionerna visas som namn + ortslänkar i
   två spalter (beskrivningarna står på /omraden), så blocket blir ungefär hälften så högt. SEO-texten står på ljus botten under bandet. */
const ServiceArea = () => {
  return (
    <section id="omraden" aria-labelledby="area-heading">
      <div className="bg-marine py-20 text-marine-foreground lg:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-12 gap-y-10 px-6 lg:gap-x-16">
          <div className="col-span-12 lg:col-span-4">
            <div className="lg:sticky lg:top-28">
              <h2 id="area-heading" className="text-balance text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)]">
                {HOME_AREA_INTRO.heading}
              </h2>
              <p className="mt-5 text-[1.0625rem] leading-relaxed text-marine-foreground/80">
                {homeAreaIntroText(areas.length)}
              </p>
              <p className="mt-4 text-[0.9375rem] leading-relaxed text-marine-foreground/75">{HOME_AREA_PANEL.islandText}</p>
              <Link
                to="/omraden"
                className="mt-7 inline-flex items-center gap-2 text-[1rem] font-semibold text-marine-foreground underline decoration-marine-foreground/40 underline-offset-[6px] hover:decoration-marine-foreground"
              >
                {HOME_AREA_PANEL.allLink}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div className="col-span-12 grid gap-x-12 sm:grid-cols-2 lg:col-span-8">
            {areas.map((area) => (
              <div key={area.region} className="border-t border-marine-foreground/20 py-6">
                <h3 className="text-[1.125rem] font-semibold">{area.region}</h3>
                <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-[0.875rem] text-marine-foreground/80">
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
