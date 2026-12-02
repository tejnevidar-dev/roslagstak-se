import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageHero from "@/components/PageHero";
import { problems, SAKERHETSRUTA } from "@/data/problems";
import { PROBLEM_PAGE_TEXT } from "@/data/problem-page-text";

/* Marknadschefens instruktion 2026-09-29: hubb + 3 sidor publicerades först och verifierades live
   (build/validate/sitemap/link-audit gröna, 0 dubbletter/0 trasiga länkar). Nu publiceras resten. */
const published = problems;

const ProblemsPage = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Vanliga takproblem",
    url: "https://roslagstak.se/takproblem",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: published.map((p, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `https://roslagstak.se/takproblem/${p.slug}`,
        name: p.title,
      })),
    },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Takproblem", item: "https://roslagstak.se/takproblem" },
    ],
  };

  return (
    <>
      <SEOHead
        title="Takproblem – tecken, orsaker och vad du gör"
        description={PROBLEM_PAGE_TEXT.hubMeta}
        canonical="https://roslagstak.se/takproblem"
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <div className="pt-24">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Takproblem" }]} withSchema={false} />
        </div>
        <PageHero
          compact
          eyebrow="Takproblem"
          title="Vanliga takproblem – så känner du igen dem"
          text={PROBLEM_PAGE_TEXT.hubIntro}
        />
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-12 lg:grid-cols-3">
            {published.map((p) => (
              <Link
                key={p.slug}
                to={`/takproblem/${p.slug}`}
                className="group flex flex-col gap-2 border-b border-border py-7"
              >
                <h2 className="text-[1.25rem] leading-snug text-foreground transition-colors group-hover:text-accent">{p.title}</h2>
                <p className="text-[0.9375rem] leading-[1.65] text-muted-foreground">{p.intro}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-2 text-[0.9375rem] font-semibold text-accent">
                  Läs mer
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-14 max-w-4xl border-l-2 border-accent bg-secondary px-6 py-5">
            <p className="text-[0.9375rem] leading-[1.65] text-foreground">{SAKERHETSRUTA}</p>
          </div>

          <div className="mt-8 max-w-4xl border border-border border-t-2 border-t-accent bg-background p-6 md:p-8">
            <p className="max-w-[60ch] text-[1.125rem] leading-relaxed text-foreground">
              Osäker på hur allvarligt det är? Boka en kostnadsfri takkontroll utan förpliktelser. En av våra säljare
              tittar på taket på plats, och behöver något göras får du en offert med fast pris. Vi svarar inom 24 timmar.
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
      </main>
      <Footer />
    </>
  );
};

export default ProblemsPage;
