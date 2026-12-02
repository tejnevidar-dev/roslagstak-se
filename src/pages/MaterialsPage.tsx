import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageHero from "@/components/PageHero";
import { materials } from "@/data/materials";

const MaterialsPage = () => {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "Takmaterial",
    url: "https://roslagstak.se/material",
    mainEntity: {
      "@type": "ItemList",
      itemListElement: materials.map((m, i) => ({
        "@type": "ListItem",
        position: i + 1,
        url: `https://roslagstak.se${m.href}`,
        name: m.title,
      })),
    },
  };
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Material", item: "https://roslagstak.se/material" },
    ],
  };

  return (
    <>
      <SEOHead
        title="Takmaterial – betongpannor, lertegel, plåt och falsat"
        description="Jämför takmaterial: betongpannor, lertegel, TP20-plåt och dubbelfalsat plåttak. Vikt, synliga skruvar och vad som passar ditt hus."
        canonical="https://roslagstak.se/material"
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <div className="pt-24">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Material" }]} withSchema={false} />
        </div>
        <PageHero
          compact
          eyebrow="Material"
          title="Takmaterial – vad passar ditt hus?"
          text="Betongpannor, lertegel, plåt eller falsat — materialet avgör utseende, vikt och underhåll. Här går vi igenom vad som skiljer dem åt."
        />
        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-10 lg:grid-cols-4">
            {materials.map((m) => (
              <Link
                key={m.slug}
                to={m.href}
                className="group flex flex-col gap-2 border-b border-border py-7"
              >
                <h2 className="text-[1.375rem] leading-snug text-foreground transition-colors group-hover:text-accent">{m.title}</h2>
                <p className="text-[0.9375rem] leading-[1.65] text-muted-foreground">{m.hubDescription}</p>
                <span className="mt-auto inline-flex items-center gap-2 pt-2 text-[0.9375rem] font-semibold text-accent">
                  Läs mer
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>

          <div className="mt-16 max-w-4xl overflow-x-auto md:mt-20">
            <table className="w-full border-collapse text-[0.9375rem] tabular-nums">
              <caption className="mb-4 text-left text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Jämförelse
              </caption>
              <thead>
                <tr className="border-b border-t-2 border-b-border border-t-foreground text-left text-foreground">
                  <th className="py-3 pr-6 font-semibold">Material</th>
                  <th className="py-3 pr-6 font-semibold">Vikt</th>
                  <th className="py-3 pr-6 font-semibold">Synliga skruvar</th>
                  <th className="py-3 font-semibold">Lägsta lutning</th>
                </tr>
              </thead>
              <tbody>
                {materials.map((m) => (
                  <tr key={m.slug} className="border-b border-border text-muted-foreground">
                    <td className="py-3.5 pr-6 font-semibold text-foreground">{m.title}</td>
                    <td className="py-3.5 pr-6">{m.weight}</td>
                    <td className="py-3.5 pr-6">{m.visibleScrews}</td>
                    <td className="py-3.5">{m.minLutning}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="mt-12 max-w-4xl border border-border border-t-2 border-t-accent bg-background p-6 md:p-8">
            <p className="max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
              Vilket material som passar ditt hus beror på taket, lutningen, huset och uttrycket du vill ha. Boka en kostnadsfri takkontroll utan förpliktelser. En av våra säljare tittar på taket på plats, och behöver taket åtgärdas får du en offert med fast pris.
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

export default MaterialsPage;
