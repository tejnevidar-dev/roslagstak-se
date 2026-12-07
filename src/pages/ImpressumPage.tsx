import { Link } from "react-router-dom";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { BOLAG, IMPRESSUM } from "@/data/bolag";

/* Impressum (Vidar 2026-12-07): kontrollsida med företagsuppgifterna, noindex, länkad bara från sidfotens hörn.
   Inga nya påståenden, bara uppgifterna i src/data/bolag.ts. */

const rader: { etikett: string; varde: React.ReactNode }[] = [
  { etikett: "Företag", varde: BOLAG.namn },
  { etikett: "Organisationsnummer", varde: BOLAG.orgnr },
  { etikett: "Adress", varde: BOLAG.adress },
  { etikett: "E-post", varde: <a href={`mailto:${BOLAG.epost}`} className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">{BOLAG.epost}</a> },
  { etikett: "Telefon", varde: <a href={BOLAG.telefonHref} className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">{BOLAG.telefon}</a> },
];

const ImpressumPage = () => (
  <>
    <SEOHead title={IMPRESSUM.title} description={IMPRESSUM.description} canonical="https://roslagstak.se/impressum" noindex />
    <Header />
    <main className="bg-background">
      <section className="mx-auto max-w-3xl px-6 pb-16 pt-32 md:pb-24 md:pt-40">
        <h1 className="font-display text-[clamp(2rem,1.6rem+1.6vw,2.75rem)] text-foreground">{IMPRESSUM.title}</h1>
        <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">{IMPRESSUM.intro}</p>
        <dl className="mt-10 border-t border-border">
          {rader.map((r) => (
            <div key={r.etikett} className="grid gap-1 border-b border-border py-4 sm:grid-cols-[14rem_1fr] sm:gap-6">
              <dt className="text-[0.9375rem] font-semibold text-foreground">{r.etikett}</dt>
              <dd className="text-[1rem] text-muted-foreground">{r.varde}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-8 text-[0.9375rem] leading-relaxed text-muted-foreground">
          Hur vi hanterar personuppgifter står under{" "}
          <Link to="/cookies" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">Cookies och integritet</Link>.
        </p>
      </section>
    </main>
    <Footer />
  </>
);

export default ImpressumPage;
