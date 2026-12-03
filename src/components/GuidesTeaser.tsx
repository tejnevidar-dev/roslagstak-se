import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { homeGuideCards } from "@/data/home-guide-cards";
import { HOME_GUIDES, homeGuideReadTime } from "@/data/home-guides";
import { getProject } from "@/data/projects";

/* Redesign "Trappan" (2026-12), förädlad 2026-12-03: den första guiden står större till vänster, övriga som lista med hårlinjer.
   Ingen etikett, lästid i vanlig skiftläge. Bilden är ett riktigt foto från Singö-jobbet (inte 3D-bilden från v1), med alt-texten ur projektdatan. Guiderna är ingen följd, så ingen numrering.
   Rubriknivåerna i React är som förut (listtitlarna är inga h3 i DOM). */
const guideFoto = getProject("takbyte-singo")?.gallery[0];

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
    <section id="guider" className="border-t border-border bg-secondary py-20 lg:py-24" aria-labelledby="guides-heading">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <div className="mx-auto max-w-7xl px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-baseline sm:justify-between">
          <h2 id="guides-heading" className="text-balance text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
            {HOME_GUIDES.heading}
          </h2>
          <Link
            to="/blogg"
            className="inline-flex items-center gap-2 self-start text-[1rem] font-semibold text-foreground underline decoration-1 underline-offset-[6px] hover:text-accent sm:self-auto"
          >
            {HOME_GUIDES.allLink} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-12 items-start gap-y-10 border-t border-foreground pt-10 lg:gap-x-16">
          {lead && (
            <div className="col-span-12 lg:sticky lg:top-24 lg:col-span-5">
              <Link to={`/blogg/${lead.slug}`} className="group block">
                {guideFoto && (
                  <div className="mb-6 overflow-hidden bg-background">
                    <picture className="contents">
                      <source type="image/webp" srcSet={guideFoto.webp} />
                      <img
                        src={guideFoto.src}
                        alt={guideFoto.alt}
                        width={guideFoto.width}
                        height={guideFoto.height}
                        loading="lazy"
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </picture>
                  </div>
                )}
                <h3 className="text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground transition-colors group-hover:text-accent">
                  {lead.title}
                </h3>
                <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">{lead.excerpt}</p>
                <p className="mt-5 flex items-center gap-4 text-[0.9375rem]">
                  <span className="font-semibold text-foreground underline decoration-1 underline-offset-4 group-hover:text-accent">
                    {HOME_GUIDES.leadReadMore}
                  </span>
                  <span className="text-muted-foreground">{homeGuideReadTime(lead)}</span>
                </p>
              </Link>
            </div>
          )}

          <ul className="col-span-12 lg:col-span-7">
            {rest.map((post) => (
              <li key={post.slug} className="border-b border-border first:pt-0 lg:first:border-t-0">
                <Link to={`/blogg/${post.slug}`} className="group flex items-start gap-6 py-6">
                  <span className="flex-1">
                    <span className="block text-[1.25rem] font-semibold leading-snug text-foreground transition-colors group-hover:text-accent">
                      {post.title}
                    </span>
                    <span className="mt-2 block text-[1rem] leading-relaxed text-muted-foreground">{post.excerpt}</span>
                    <span className="mt-2 block text-[0.875rem] text-muted-foreground">{homeGuideReadTime(post)}</span>
                  </span>
                  <ArrowRight className="mt-1.5 h-5 w-5 shrink-0 text-foreground/50 transition-colors group-hover:text-accent" aria-hidden="true" />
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
