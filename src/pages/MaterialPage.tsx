import { useScrollToHash } from "@/lib/use-scroll-to-hash";
import { useParams, Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedLinks from "@/components/RelatedLinks";
import { MATERIAL_PAGE_TEXT } from "@/data/material-page-text";
import NotFound from "@/pages/NotFound";
import { getMaterial, MATERIAL_PRIS_LANK, type MaterialDetail } from "@/data/materials";
import { MATERIAL_KORT_SVAR, MATERIAL_PRISAVSNITT, PRIS_ANKARE } from "@/data/material-prices";
import { MATERIAL_EXTRAS } from "@/data/page-extras";
import { renderInline } from "@/lib/inline-md";
import { ExtraBlocks, ExtraFaq } from "@/components/PageExtras";
import { guidesForTitle } from "@/data/related-posts";
import { getProjectsByMaterial } from "@/data/projects";

/* Stabila sökvägar under public/og/ (kopior av samma foton som redan används på /taktyper,
   RoofTypes.tsx) — inga nya bilder, bara återanvända för sidspecifik og:image i stället för den
   sitewide og-image.jpg (SEO-audit P2, 2026-09-29). Samma sökvägar sätts i den statiska HTML:en av
   prerender-content.ts, så crawler-spegling och den riktiga sidan visar samma delningsbild. */
const OG_IMAGES: Record<string, { src: string; alt: string }> = {
  betongpannor: { src: "/og/material-betongpannor.jpg", alt: "Närbild på svart betongpannetak med vågprofil" },
  "tp20-plattak": { src: "/og/material-tp20-plattak.jpg", alt: "Närbild på trapetsprofilerad TP20-plåt" },
};

const sections: { key: keyof MaterialDetail; heading: string }[] = [
  { key: "funktion", heading: "Funktion" },
  { key: "anvandning", heading: "Användning" },
  { key: "livslangd", heading: "Livslängd" },
  { key: "fordelar", heading: "Fördelar" },
  { key: "nackdelar", heading: "Nackdelar" },
  { key: "passarNar", heading: "Passar när" },
  { key: "underhall", heading: "Underhåll" },
  { key: "vanligaFel", heading: "Vanliga fel" },
  { key: "delAvTaksystemet", heading: "Del av taksystemet" },
];

const MaterialPage = () => {
  useScrollToHash();
  const { slug } = useParams<{ slug: string }>();
  const material = slug ? getMaterial(slug) : undefined;

  if (!material || !material.detail) return <NotFound />;
  const { detail } = material;
  const relatedProjects = getProjectsByMaterial(material.slug);

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Material", item: "https://roslagstak.se/material" },
      { "@type": "ListItem", position: 3, name: material.title, item: `https://roslagstak.se${material.href}` },
    ],
  };

  return (
    <>
      <SEOHead
        title={detail.metaTitle}
        description={detail.metaDescription}
        canonical={`https://roslagstak.se${material.href}`}
        image={OG_IMAGES[material.slug]?.src}
        imageAlt={OG_IMAGES[material.slug]?.alt}
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <div className="pt-24">
          <Breadcrumbs
            items={[
              { name: "Hem", path: "/" },
              { name: "Material", path: "/material" },
              { name: material.title },
            ]}
            withSchema={false}
          />
        </div>

        <section className="border-b border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-6 pb-12 pt-12 md:pb-16 md:pt-16">
          <h1 className="max-w-[20ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">{material.title}</h1>
          {MATERIAL_KORT_SVAR[material.slug] && (
            <p className="mt-6 max-w-2xl text-[1.125rem] leading-relaxed text-foreground md:text-[1.25rem]">{renderInline(MATERIAL_KORT_SVAR[material.slug])}</p>
          )}
          <p className="mt-4 max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{detail.intro}</p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-6 pb-20 pt-10 md:pb-28 md:pt-14">
        <div className="max-w-5xl">
          <div className="border-t-2 border-foreground">
            {sections.map((s) => (
              <div key={s.heading} className="grid gap-2 border-b border-border py-7 md:grid-cols-[13rem_1fr] md:gap-10">
                <h2 className="text-[1.375rem] leading-snug text-foreground">{s.heading}</h2>
                <p className="text-[1.0625rem] leading-[1.7] text-muted-foreground">{renderInline(detail[s.key] as string)}</p>
              </div>
            ))}
            {!MATERIAL_EXTRAS[material.slug] && (
            <div className="grid gap-2 border-b border-border py-7 md:grid-cols-[13rem_1fr] md:gap-10">
              <h2 className="text-[1.375rem] leading-snug text-foreground">Kostnadsdrivare</h2>
              <p className="text-[1.0625rem] leading-[1.7] text-muted-foreground">
                {detail.kostnadsdrivare}{" "}
                <Link to="/priser" className="font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                  Se riktpriser på /priser
                </Link>
                . Läs också om{" "}
                <Link to="/tjanster/takomlaggning" className="font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                  takbyte och takomläggning
                </Link>
                .
              </p>
            </div>
            )}
          </div>

          {detail.hallIsar && (
            <div className="mt-10 border-l-2 border-accent bg-secondary px-6 py-5">
              <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Håll isär</p>
              <p className="mt-2 text-[1rem] leading-[1.65] text-foreground">{detail.hallIsar}</p>
            </div>
          )}

          {detail.hosOss && !MATERIAL_EXTRAS[material.slug] && (
            <div className="mt-10 border border-border border-t-2 border-t-accent bg-background p-6 md:p-8">
              <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">Hos oss</p>
              <p className="mt-3 text-[1.0625rem] leading-[1.7] text-muted-foreground">{detail.hosOss}</p>
              {relatedProjects.length > 0 && (
                <div className="mt-6 flex flex-wrap gap-3">
                  {relatedProjects.map((p) => (
                    <Link
                      key={p.slug}
                      to={`/projekt/${p.slug}`}
                      className="inline-flex min-h-12 items-center gap-2 border border-border px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-foreground hover:text-accent"
                    >
                      {p.title} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          )}

          {MATERIAL_PRISAVSNITT[material.slug] && (
            <section id={PRIS_ANKARE} className="mt-16 scroll-mt-28 md:mt-20">
              <h2 className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">{MATERIAL_PRISAVSNITT[material.slug].rubrik}</h2>
              {MATERIAL_PRISAVSNITT[material.slug].stycken.map((t) => (
                <p key={t} className="mt-4 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
                  {renderInline(t)}
                </p>
              ))}
            </section>
          )}

          {MATERIAL_EXTRAS[material.slug] && (
            <>
              <ExtraBlocks blocks={MATERIAL_EXTRAS[material.slug].blocks} />
              <div className="mt-16 md:mt-20">
                <h2 className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">{MATERIAL_PAGE_TEXT.readMoreHeading}</h2>
                <ul className="mt-6 flex flex-wrap gap-3">
                  {(MATERIAL_EXTRAS[material.slug].links ?? []).map((l) => (
                    <li key={l.to}>
                      <Link
                        to={l.to}
                        className="inline-flex min-h-12 items-center gap-2 border border-border px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-foreground hover:text-accent"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            </>
          )}

          {!MATERIAL_PRISAVSNITT[material.slug] && MATERIAL_PRIS_LANK[material.slug] && (
            <p className="mt-10 text-[1.0625rem] leading-[1.7] text-muted-foreground">
              Riktpris efter ROT-avdrag:{" "}
              <Link to={MATERIAL_PRIS_LANK[material.slug].to} className="font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                {MATERIAL_PRIS_LANK[material.slug].label}
              </Link>
            </p>
          )}

          <div className="mt-16 border border-border border-t-2 border-t-accent bg-background p-6 md:mt-20 md:p-8">
            <p className="max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
              {MATERIAL_PAGE_TEXT.ctaText}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/takkontroll"
                className="btn-cta"
              >
                Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="tel:0701543639"
                className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
              >
                <Phone className="h-4 w-4" aria-hidden="true" /> 070-154 36 39
              </a>
            </div>
          </div>
        </div>
        </div>

        {MATERIAL_EXTRAS[material.slug] && <ExtraFaq extras={MATERIAL_EXTRAS[material.slug]} path={material.href} />}

        <RelatedLinks
          currentPath={material.href}
          title={MATERIAL_PAGE_TEXT.relatedTitle}
          extraLinks={[
            { to: "/material", label: "Alla material", description: "Jämför betongpannor, lertegel, plåt och falsat." },
            ...guidesForTitle(material.title, 2).map((g) => ({ to: `/blogg/${g.slug}`, label: g.title, description: "Guide." })),
          ]}
        />
      </main>
      <Footer />
    </>
  );
};

export default MaterialPage;
