import { ArrowRight, Star, ShieldCheck, MessageSquare } from "lucide-react";
import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageHero from "@/components/PageHero";
import RelatedLinks from "@/components/RelatedLinks";
import GoogleReviews from "@/components/GoogleReviews";
import QuickContactFacts from "@/components/QuickContactFacts";

const points = [
  {
    icon: ShieldCheck,
    title: "På Google, inte skrivna av oss",
    text: "Vi publicerar inga omdömen som vi själva har skrivit, och vi kan inte kontrollera vem som skriver på Google. Namn och datum visas hos Google, och vi kan inte redigera dem.",
  },
  {
    icon: MessageSquare,
    title: "Läs dem hos Google",
    text: "Google visar hela omdömet och när det skrevs. Det är enklare att bedöma än citat plockade ur sitt sammanhang.",
  },
  {
    icon: Star,
    title: "Har vi jobbat hos dig?",
    text: "Ett omdöme på Google hjälper nästa husägare att välja rätt takläggare. Skriv gärna vilken ort jobbet utfördes på och vilken typ av tak du fick.",
  },
];

const Reviews = () => {
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Omdömen", item: "https://roslagstak.se/recensioner" },
    ],
  };

  return (
    <>
      <SEOHead
        title="Omdömen — takläggare i Roslagen & Storstockholm | RoslagsTak"
        description="Läs omdömen om RoslagsTak direkt på vår Google-företagsprofil. Vi publicerar inga egenskrivna recensioner och kan inte kontrollera vem som skriver på Google."
        canonical="https://roslagstak.se/recensioner"
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <div className="pt-20">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Omdömen" }]} withSchema={false} />
        </div>
        <PageHero
          compact
          eyebrow="Omdömen"
          title="Omdömen om RoslagsTak"
          text="Våra omdömen finns på Google. Följ länken till vår Google-profil för att läsa dem. Vi publicerar inga egenskrivna recensioner och kan inte kontrollera vem som skriver på Google."
        />
        <div className="mx-auto max-w-7xl px-6 pb-20 pt-2 md:pb-28">
          <div className="max-w-5xl">
            <QuickContactFacts />
            <div className="mt-12">
              <GoogleReviews />
            </div>
          </div>

          <div className="mt-16 grid max-w-5xl gap-10 md:mt-20 md:grid-cols-3 md:gap-10">
            {points.map((p) => (
              <div key={p.title} className="border-t-2 border-foreground pt-6">
                <p.icon className="h-5 w-5 text-accent" aria-hidden="true" />
                <h2 className="mt-4 text-balance text-[1.375rem] leading-snug text-foreground">{p.title}</h2>
                <p className="mt-3 text-[1rem] leading-[1.65] text-muted-foreground">{p.text}</p>
              </div>
            ))}
          </div>

          <div className="mt-16 max-w-5xl md:mt-20">
            <div className="border border-border border-t-2 border-t-accent bg-background p-6 md:p-8">
              <h2 className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">
                Vill du ha ett pris på ditt tak?
              </h2>
              <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">
                Boka en kostnadsfri takkontroll. Behöver taket åtgärdas får du en offert med fast pris.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/takkontroll"
                  className="btn-cta"
                >
                  Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/offert#radgivning"
                  className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
                >
                  Kostnadsfri takkontroll
                </Link>
              </div>
            </div>
          </div>
        </div>
        <RelatedLinks currentPath="/recensioner" title="Läs vidare" />
      </main>
      <Footer />
    </>
  );
};

export default Reviews;
