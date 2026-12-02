import { useParams, Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import RelatedLinks from "@/components/RelatedLinks";
import { PROBLEM_PAGE_TEXT } from "@/data/problem-page-text";
import NotFound from "@/pages/NotFound";
import { ATGARDER_RAD, ATGARDER_RUBRIK, getProblem, SAKERHETSRUTA, type Problem } from "@/data/problems";
import { guidesForTitle } from "@/data/related-posts";
import { regionLinksForProblems, takkontrollLink } from "@/data/problem-links";
import { getProject } from "@/data/projects";

const sections: { key: keyof Problem; heading: string }[] = [
  { key: "symptom", heading: "Symptom" },
  { key: "orsaker", heading: "Vanliga orsaker" },
  { key: "akut", heading: "När är det akut?" },
  { key: "undersokning", heading: "Så undersöks det" },
  { key: "atgarder", heading: ATGARDER_RUBRIK },
  { key: "gorInteSjalv", heading: "Gör inte själv" },
];

const ProblemPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const problem = slug ? getProblem(slug) : undefined;

  if (!problem) return <NotFound />;

  const project = problem.relatedProject ? getProject(problem.relatedProject) : undefined;

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Takproblem", item: "https://roslagstak.se/takproblem" },
      { "@type": "ListItem", position: 3, name: problem.title, item: `https://roslagstak.se/takproblem/${problem.slug}` },
    ],
  };
  const faqJsonLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    /* Bara rubriker som står som frågor på sidan, med exakt samma rubrik och text (fas 2.19). */
    mainEntity: sections
      .filter((sec) => sec.heading.endsWith("?"))
      .map((sec) => ({
        "@type": "Question",
        name: sec.heading,
        acceptedAnswer: { "@type": "Answer", text: problem[sec.key] as string },
      })),
  };

  return (
    <>
      <SEOHead
        title={problem.metaTitle}
        description={problem.metaDescription}
        canonical={`https://roslagstak.se/takproblem/${problem.slug}`}
      />
      <Header />
      <main>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
        <div className="pt-24">
          <Breadcrumbs
            items={[
              { name: "Startsidan", path: "/" },
              { name: "Takproblem", path: "/takproblem" },
              { name: problem.title },
            ]}
            withSchema={false}
          />
        </div>

        <section className="border-b border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-6 pb-14 pt-14 md:pb-20 md:pt-20">
          <h1 className="max-w-[20ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">{problem.title}</h1>
          <p className="mt-6 max-w-2xl text-[1.125rem] leading-relaxed text-muted-foreground md:text-[1.25rem]">{problem.intro}</p>
          </div>
        </section>

        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="max-w-4xl">
          <div className="border-t-2 border-foreground">
            {sections.map((s) => (
              <div key={s.heading} className="grid gap-2 border-b border-border py-7 md:grid-cols-[13rem_1fr] md:gap-10">
                <h2 className="text-[1.25rem] leading-snug text-foreground">{s.heading}</h2>
                <p className="text-[1.0625rem] leading-[1.7] text-muted-foreground">{s.key === "atgarder" ? `${problem.atgarder} ${ATGARDER_RAD}` : (problem[s.key] as string)}</p>
              </div>
            ))}
          </div>

          <div className="mt-10 border-l-2 border-accent bg-secondary px-6 py-5">
            <p className="text-[0.9375rem] leading-[1.65] text-foreground">{SAKERHETSRUTA}</p>
          </div>

          {project && (
            <div className="mt-10 border-t-2 border-foreground pt-6">
              <p className="text-[0.75rem] font-semibold uppercase tracking-[0.12em] text-muted-foreground">
                {PROBLEM_PAGE_TEXT.exampleHeading}
              </p>
              <p className="mt-2 text-[1.0625rem] leading-[1.7] text-muted-foreground">
                {PROBLEM_PAGE_TEXT.exampleText(project.material)}
              </p>
              <Link
                to={`/projekt/${project.slug}`}
                className="mt-3 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2"
              >
                {project.title} <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </Link>
            </div>
          )}

          <div className="mt-10 border border-border border-t-2 border-t-accent bg-background p-6 md:p-8">
            <p className="max-w-[60ch] text-[1.125rem] leading-relaxed text-foreground">
              {PROBLEM_PAGE_TEXT.ctaText}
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

          <div className="mt-10 flex flex-wrap gap-3">
            {[
              ...problem.related,
              ...(problem.related.some((r) => r.to === "/tjanster/takomlaggning")
                ? []
                : [{ to: "/tjanster/takomlaggning", label: "Takbyte och takomläggning" }]),
              ...(problem.related.some((r) => r.to === takkontrollLink.to) ? [] : [takkontrollLink]),
            ].map((r) => (
              <Link
                key={r.to}
                to={r.to}
                className="inline-flex min-h-12 items-center border border-border px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-foreground hover:text-accent"
              >
                {r.label}
              </Link>
            ))}
          </div>
          </div>
        </div>

        <div className="mx-auto max-w-7xl px-6 pb-16 md:pb-20">
          <p className="mb-4 border-t border-border pt-10 text-[0.9375rem] font-semibold text-foreground">{PROBLEM_PAGE_TEXT.areasHeading}</p>
          <div className="flex flex-wrap gap-2">
            {regionLinksForProblems().map((r) => (
              <Link
                key={r.to}
                to={r.to}
                className="inline-flex min-h-10 items-center border border-border px-4 text-[0.9375rem] text-foreground transition-colors hover:border-foreground hover:text-accent"
              >
                {r.label}
              </Link>
            ))}
          </div>
        </div>

        <RelatedLinks
          currentPath={`/takproblem/${problem.slug}`}
          title={PROBLEM_PAGE_TEXT.relatedTitle}
          intro={PROBLEM_PAGE_TEXT.relatedIntro}
          extraLinks={[
            { to: "/takproblem", label: "Alla takproblem", description: "Fler vanliga tecken och åtgärder." },
            ...guidesForTitle(problem.title, 2).map((g) => ({ to: `/blogg/${g.slug}`, label: g.title, description: "Guide." })),
          ]}
        />
      </main>
      <Footer />
    </>
  );
};

export default ProblemPage;
