import { useParams, Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { ArrowRight, MapPin, Layers, CalendarDays, Ruler, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import { renderInline } from "@/lib/inline-md";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedLinks from "@/components/RelatedLinks";
import NotFound from "@/pages/NotFound";
import { getProject } from "@/data/projects";
import { projektOrtLank } from "@/data/project-lank";
import { materials } from "@/data/materials";

/* Stabila sökvägar under public/og/ (kopior av samma foton som heroImage) för og:image/
   twitter:image — Vite-hashade importsökvägar duger inte där, se prerender-content.ts som
   sätter samma bild i den statiska HTML:en (SEO-audit P2, 2026-09-29). */
const OG_IMAGES: Record<string, string> = {
  "takrenovering-blido": "/og/project-blido-hero.jpg",
  "takbyte-singo": "/og/project-singo-hero.jpg",
  "takbyte-grisslehamn": "/og/project-grisslehamn-hero.jpg",
};

const ProjectPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = slug ? getProject(slug) : undefined;

  if (!project) return <NotFound />;

  // Beskrivningen delas i sektioner efter fetstilta ledord ("**Råsponten.** …"). Ingen text skrivs här, bara ordning och rubriker.
  const placeShort = project.locationName.split(",")[0];
  const parts = project.description.map((p) => {
    const m = p.match(/^\*\*(.+?)\.\*\*\s*([\s\S]*)$/);
    return m ? { lead: m[1], body: m[2] } : { lead: null as string | null, body: p };
  });
  const intro = parts[0] && parts[0].lead === null ? parts[0] : null;
  const rest = parts.slice(intro ? 1 : 0);
  const SPECIAL = new Set(["Så jobbar vi", "Så arbetar vi", "Tre jobb att jämföra", "Fler jobb", "Vad som ingick"]);
  const included = rest.filter((p) => p.lead && !SPECIAL.has(p.lead));
  const includedNote = rest.find((p) => p.lead === "Vad som ingick");
  const compare = rest.find((p) => p.lead === "Tre jobb att jämföra");
  const process = rest.find((p) => p.lead === "Så jobbar vi" || p.lead === "Så arbetar vi");
  const moreJobs = rest.find((p) => p.lead === "Fler jobb");
  const closing = rest.filter((p) => !p.lead);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Referensjobb", item: "https://roslagstak.se/projekt" },
      { "@type": "ListItem", position: 3, name: project.title, item: `https://roslagstak.se/projekt/${project.slug}` },
    ],
  };

  return (
    <>
      <SEOHead
        title={`${project.title} — referensjobb`}
        description={project.metaDescription ?? project.summary}
        canonical={`https://roslagstak.se/projekt/${project.slug}`}
        type="article"
        image={OG_IMAGES[project.slug]}
        imageAlt={project.heroAlt}
      />
      <Helmet>
        {/* LCP-bilden (#1h/#1k): förladdar rätt AVIF-storlek innan React hunnit rendera <picture>. */}
        <link
          rel="preload"
          as="image"
          // @ts-expect-error -- imagesrcset/imagesizes stöds av moderna browsers men saknas i React:s typer
          imagesrcset={project.heroResponsive.avifSrcSet}
          imagesizes="(min-width: 1024px) 896px, 100vw"
        />
      </Helmet>
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <div className="pt-24">
          <Breadcrumbs
            items={[
              { name: "Hem", path: "/" },
              { name: "Referensjobb", path: "/projekt" },
              { name: project.title },
            ]}
            withSchema={false}
          />
        </div>

        <section className="border-b border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-6 pb-12 pt-12 md:pb-16 md:pt-16">
          <p className="inline-flex items-center gap-2 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
            <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> {project.locationName}
          </p>
          <h1 className="mt-5 max-w-[22ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">{project.title}</h1>
          <p className="mt-6 max-w-2xl text-[1.125rem] leading-relaxed text-muted-foreground md:text-[1.25rem]">{project.summary}</p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-6 pt-10 md:pt-14">
        <div className="max-w-5xl">

          <figure className="border-b border-border">
            <picture>
              <source type="image/avif" srcSet={project.heroResponsive.avifSrcSet} sizes="(min-width: 1024px) 896px, 100vw" />
              <source type="image/webp" srcSet={project.heroResponsive.webpSrcSet} sizes="(min-width: 1024px) 896px, 100vw" />
              <img
                src={project.heroImage}
                alt={project.heroAlt}
                width={project.heroResponsive.width}
                height={project.heroResponsive.height}
                fetchPriority="high"
                decoding="async"
                className="w-full object-cover"
              />
            </picture>
            <figcaption className="py-3 text-[0.875rem] leading-[1.5] text-muted-foreground">{project.heroCaption ?? project.heroAlt}</figcaption>
          </figure>

          {/* Faktaruta: samma rader på alla referensjobb. Yta och period visas bara när de är uppgivna. */}
          <dl className="mt-10 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-8 lg:grid-cols-4">
            <div className="border-b border-border py-4">
              <dt className="flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <MapPin className="h-4 w-4" aria-hidden="true" /> Ort
              </dt>
              <dd className="mt-1.5 text-[0.9375rem] leading-[1.55] text-foreground">
                <Link to={`/taklaggare-${project.locationSlug}`} className="font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">{placeShort}</Link>, Norrtälje kommun
              </dd>
            </div>
            <div className="border-b border-border py-4">
              <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">Jobb</dt>
              <dd className="mt-1.5 text-[0.9375rem] leading-[1.55] text-foreground">
                <Link to={`/tjanster/${project.serviceSlug}`} className="inline-flex min-h-6 items-center gap-1.5 font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                  {project.serviceName} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                </Link>
              </dd>
            </div>
            {project.area && (
              <div className="border-b border-border py-4">
                <dt className="flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <Ruler className="h-4 w-4" aria-hidden="true" /> Yta
                </dt>
                <dd className="mt-1.5 text-[0.9375rem] leading-[1.55] text-foreground">{project.area}</dd>
              </div>
            )}
            <div className="border-b border-border py-4">
              <dt className="flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                <Layers className="h-4 w-4" aria-hidden="true" /> Material
              </dt>
              <dd className="mt-1.5 text-[0.9375rem] leading-[1.55] text-foreground">{project.material}</dd>
              <dd className="mt-2 flex flex-wrap gap-x-4 gap-y-1">
                {project.materialSlugs.map((slug) => {
                  const m = materials.find((mat) => mat.slug === slug);
                  if (!m) return null;
                  return (
                    <Link key={slug} to={m.href} className="inline-flex min-h-6 items-center gap-1 text-[0.8125rem] font-semibold text-accent hover:underline">
                      {m.title} <ArrowRight className="h-3 w-3" aria-hidden="true" />
                    </Link>
                  );
                })}
              </dd>
            </div>
            {project.facts?.map((fact) => (
              <div key={fact.label} className="border-b border-border py-4">
                <dt className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">{fact.label}</dt>
                <dd className="mt-1.5 text-[0.9375rem] leading-[1.55] text-foreground">{fact.value}</dd>
              </div>
            ))}
            {project.period && (
              <div className="border-b border-border py-4">
                <dt className="flex items-center gap-2 text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                  <CalendarDays className="h-4 w-4" aria-hidden="true" /> Utfört
                </dt>
                <dd className="mt-1.5 text-[0.9375rem] leading-[1.55] text-foreground">{project.period}</dd>
              </div>
            )}
          </dl>

          {/* Knapprad direkt efter faktarutan: första vägen till en förfrågan ligger annars flera skärmar ner (förslag till Vidar) */}
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/takkontroll"
              className="btn-cta"
            >
              Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <a
              href="tel:+46701543639"
              className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <Phone className="h-4 w-4" aria-hidden="true" /> Ring 070-154 36 39
            </a>
          </div>

          {intro && (
            <section className="mt-16 md:mt-20" aria-labelledby="om-jobbet">
              <h2 id="om-jobbet" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">Om jobbet</h2>
              <p className="mt-5 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(intro.body)}</p>
            </section>
          )}

          {(included.length > 0 || includedNote) && (
            <section className="mt-16 md:mt-20" aria-labelledby="vad-som-ingick">
              <h2 id="vad-som-ingick" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">Vad som ingick</h2>
              {includedNote && <p className="mt-5 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(includedNote.body)}</p>}
              {included.length > 0 && (
                <ul className="mt-8 grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-12">
                  {included.map((p) => (
                    <li key={p.lead} className="border-b border-border py-6">
                      <h3 className="text-[1.25rem] leading-snug text-foreground">{p.lead}</h3>
                      <p className="mt-2 text-[0.9375rem] leading-[1.65] text-muted-foreground">{renderInline(p.body)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          )}

          {project.gallery.length > 0 && (
            <section className="mt-16 md:mt-20" aria-labelledby="bilder">
              <h2 id="bilder" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">Bilder från jobbet</h2>
              <div className="mt-8 space-y-10">
                {project.gallery.map((img) => (
                  <figure key={img.src} className="border-b border-border">
                    <picture>
                      {img.webp && <source type="image/webp" srcSet={img.webp} />}
                      <img
                        src={img.src}
                        alt={img.alt}
                        width={img.width}
                        height={img.height}
                        loading="lazy"
                        decoding="async"
                        className="h-auto w-full object-cover"
                      />
                    </picture>
                    <figcaption className="py-3 text-[0.875rem] leading-[1.5] text-muted-foreground">{img.alt}</figcaption>
                  </figure>
                ))}
              </div>
            </section>
          )}

          {compare && (
            <section className="mt-16 md:mt-20" aria-labelledby="jamfor">
              <h2 id="jamfor" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">{compare.lead}</h2>
              <p className="mt-5 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(compare.body)}</p>
            </section>
          )}

          {process && (
            <section className="mt-16 md:mt-20" aria-labelledby="sa-jobbar-vi">
              <h2 id="sa-jobbar-vi" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">{process.lead}</h2>
              <div className="mt-5 max-w-3xl space-y-4">
                {process.body.split("\n\n").map((para, i) => (
                  <p key={i} className="text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(para)}</p>
                ))}
              </div>
            </section>
          )}

          {moreJobs && (
            <section className="mt-16 md:mt-20" aria-labelledby="fler-jobb">
              <h2 id="fler-jobb" className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">{moreJobs.lead}</h2>
              <p className="mt-5 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(moreJobs.body)}</p>
            </section>
          )}

          {closing.length > 0 && (
            <div className="mt-10 max-w-3xl space-y-4">
              {closing.map((p, i) => (
                <p key={i} className="text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(p.body)}</p>
              ))}
            </div>
          )}

          {/* Bokning */}
          <section className="mt-16 border border-border border-t-2 border-t-accent bg-background p-6 md:mt-20 md:p-8" aria-labelledby="boka">
            <h2 id="boka" className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">Boka en kostnadsfri takkontroll utan förpliktelser</h2>
            <p className="mt-3 max-w-xl text-[1.0625rem] text-muted-foreground">Svar inom 24 timmar.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                to="/takkontroll"
                className="btn-cta"
              >
                Boka takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="tel:+46701543639"
                className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                <Phone className="h-4 w-4" aria-hidden="true" /> Ring 070-154 36 39
              </a>
              <Link
                to={`/taklaggare-${project.locationSlug}`}
                className="inline-flex min-h-12 items-center gap-2 border border-border px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-foreground hover:text-accent"
              >
                {projektOrtLank(project)}
              </Link>
              <Link
                to="/takbyte-norrtalje"
                className="inline-flex min-h-12 items-center gap-2 border border-border px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-foreground hover:text-accent"
              >
                Byta tak i Norrtälje
              </Link>
            </div>
          </section>
        </div>
        </div>

        <div className="mt-20 md:mt-28">
          <RelatedLinks
            currentPath={`/projekt/${project.slug}`}
            title="Fler projekt och tjänster"
            extraLinks={[{ to: "/projekt", label: "Alla referensjobb", description: "Fler riktiga takprojekt vi utfört." }]}
          />
        </div>
      </main>
      <Footer />
    </>
  );
};

export default ProjectPage;
