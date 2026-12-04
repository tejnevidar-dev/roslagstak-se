import { Link } from "react-router-dom";
import { sistaRadSpann } from "@/lib/sista-rad";
import { ArrowRight } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";
import { getRelatedLinks, type InternalLink } from "@/data/internal-links";
import { RELATED_LINKS_INTRO, RELATED_LINKS_TITLE } from "@/data/related-links-text";

interface RelatedLinksProps {
  /** Sökvägen för sidan som visar blocket — utesluts alltid ur länkarna. */
  currentPath: string;
  title?: string;
  intro?: string;
  /** Egna länkar som läggs först, t.ex. ortssidor. */
  extraLinks?: InternalLink[];
  serviceCount?: number;
  hubCount?: number;
}

/** Internlänknav: knyter ihop tjänstesidor, prissidor och FAQ. */
const RelatedLinks = ({
  currentPath,
  title = RELATED_LINKS_TITLE,
  intro = RELATED_LINKS_INTRO,
  extraLinks = [],
  serviceCount,
  hubCount,
}: RelatedLinksProps) => {
  const links = [...extraLinks, ...getRelatedLinks(currentPath, { serviceCount, hubCount })];

  /* Redesign "Trappan" (2026-12): linjerad lista i stället för kortrutnät. Kraftig linje överst, tunn linje
     under varje rad, inga rutor, ingen bakgrundsfärg på hover och ingen pil som flyttar sig. */
  return (
    <section
      className="border-t border-border bg-background py-20 md:py-24"
      aria-labelledby="related-links-heading"
    >
      <div className="mx-auto max-w-7xl px-6">
        <SectionHeading id="related-links-heading" title={title} intro={intro} />
        <ul className="mt-12 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-3">
          {links.map((link, i) => (
            <li key={link.to} className={`border-b border-border ${sistaRadSpann(links.length, i)}`}>
              <Link to={link.to} className="group flex h-full flex-col gap-1.5 py-5">
                <span className="flex items-baseline justify-between gap-4 text-[1.0625rem] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                  {link.label}
                  <ArrowRight className="h-4 w-4 shrink-0 translate-y-0.5 text-accent" aria-hidden="true" />
                </span>
                <span className="text-[0.9375rem] leading-[1.6] text-muted-foreground">
                  {link.description}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default RelatedLinks;
