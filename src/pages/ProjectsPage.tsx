import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageHero from "@/components/PageHero";
import RelatedLinks from "@/components/RelatedLinks";
import { projects } from "@/data/projects";

const ProjectsPage = () => {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Referensjobb", item: "https://roslagstak.se/projekt" },
    ],
  };

  return (
    <>
      <SEOHead
        title="Referensjobb – riktiga takprojekt i Roslagen"
        description="Se riktiga takprojekt vi har utfört i Roslagen, med bilder och fakta om material, omfattning och plats."
        canonical="https://roslagstak.se/projekt"
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <div className="pt-24">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Referensjobb" }]} withSchema={false} />
        </div>
        <PageHero
          eyebrow="Referensjobb"
          title="Riktiga takprojekt i Roslagen"
          text="Här visar vi jobb vi har utfört, med kundens samtycke. Riktiga bilder, riktiga material."
        />
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="grid gap-x-10 gap-y-14 md:grid-cols-2">
            {projects.map((p) => (
              <Link
                key={p.slug}
                to={`/projekt/${p.slug}`}
                className="group flex flex-col"
              >
                <img
                  src={p.heroImage}
                  alt={p.heroAlt}
                  loading="lazy"
                  className="aspect-[3/2] h-auto w-full object-cover"
                />
                <div className="flex flex-1 flex-col gap-2 border-b border-border pb-7 pt-6">
                  <p className="inline-flex items-center gap-2 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> {p.locationName}
                  </p>
                  <h2 className="mt-1 text-balance text-[1.5rem] leading-snug text-foreground transition-colors group-hover:text-accent">{p.title}</h2>
                  <p className="text-[1rem] leading-[1.65] text-muted-foreground">{p.summary}</p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-3 text-[0.9375rem] font-semibold text-accent">
                    Se projektet
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
        <RelatedLinks currentPath="/projekt" title="Läs vidare" />
      </main>
      <Footer />
    </>
  );
};

export default ProjectsPage;
