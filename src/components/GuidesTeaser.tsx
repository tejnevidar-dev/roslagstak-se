import { Link } from "react-router-dom";
import { ArrowUpRight } from "lucide-react";
import { homeGuideCards } from "@/data/home-guide-cards";
import { HOME_GUIDES, homeGuideLeadCaption, homeGuideReadTime } from "@/data/home-guides";
import roofMacro from "@/assets/roof-build-01-raspont.jpg";

/* Redesign "Trappan" (2026-12): en utvald guide med bild till vänster (följer med på stora skärmar), övriga som lista med hårlinjer.
   Guiderna är ingen följd, så ingen numrering. Bilden är en 3D-visualisering och beskrivs så i alt-texten. */
const GuidesTeaser = () => {
  // Korten hämtas ur en liten genererad lista (scripts/generate-home-guide-cards.ts), inte ur hela guidetexten i blog-posts.ts (paket 74a).
  const featured = homeGuideCards;
  const [lead, ...rest] = featured;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Guider och råd om tak i Roslagen",
    itemListElement: featured.map((post, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `https://roslagstak.se/blogg/${post.slug}`,
      name: post.title,
    })),
  };

  return (
    <section id="guider" className="border-t border-border bg-secondary py-20 lg:py-28" aria-labelledby="guides-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="rule-label">{HOME_GUIDES.eyebrow}</p>
            <h2 id="guides-heading" className="mt-5 text-balance text-[clamp(2rem,1.4rem+2.2vw,3rem)] text-foreground">
              {HOME_GUIDES.headingA} <span className="text-accent">{HOME_GUIDES.headingB}</span>
            </h2>
          </div>
          <Link
            to="/blogg"
            className="inline-flex items-center gap-2 self-start text-[1.0625rem] font-semibold text-foreground underline decoration-accent decoration-2 underline-offset-[6px] hover:text-accent lg:self-auto"
          >
            {HOME_GUIDES.allLink} <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-12 grid grid-cols-12 items-start gap-y-12 lg:mt-16 lg:gap-x-16">
          {lead && (
            <div className="col-span-12 lg:sticky lg:top-28 lg:col-span-5">
              <Link to={`/blogg/${lead.slug}`} className="group block">
                <figure className="m-0">
                  <img
                    src={roofMacro}
                    alt="3D-visualisering av ett tak med råspont"
                    width={900}
                    height={675}
                    loading="lazy"
                    className="aspect-[4/3] w-full bg-background object-cover"
                  />
                  <figcaption className="mt-4 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                    {homeGuideLeadCaption(lead)}
                  </figcaption>
                </figure>
                <h3 className="mt-3 text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground transition-colors group-hover:text-accent">
                  {lead.title}
                </h3>
                <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                <span className="mt-6 inline-flex items-center gap-2 text-[1rem] font-semibold text-accent">
                  {HOME_GUIDES.leadReadMore}
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </div>
          )}

          <ul className="col-span-12 lg:col-span-7">
            {rest.map((post) => (
              <li key={post.slug} className="border-t border-border last:border-b">
                <Link to={`/blogg/${post.slug}`} className="group flex items-start gap-6 py-7">
                  <span className="flex-1">
                    <span className="display block text-[1.375rem] leading-snug text-foreground transition-colors [font-variation-settings:'wdth'_90] group-hover:text-accent">
                      {post.title}
                    </span>
                    <span className="mt-2 block text-[1rem] leading-relaxed text-muted-foreground">{post.excerpt}</span>
                    <span className="mt-3 block text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                      {homeGuideReadTime(post)}
                    </span>
                  </span>
                  <ArrowUpRight className="mt-1 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};

export default GuidesTeaser;
