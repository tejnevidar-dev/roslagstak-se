import { useParams, Link } from "react-router-dom";
import { BLOG_TEMPLATE, blogHasAside } from "@/data/blog-template-text";
import { Fragment, useEffect } from "react";
import { Calendar, Clock, ArrowRight, Phone } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getBlogPostBySlug, blogPosts } from "@/data/blog-posts";
import { guideAvindexerad } from "@/data/avindexerade-guider";
import QuickContactFacts from "@/components/QuickContactFacts";
import NotFound from "./NotFound";
import { isHeading, stripInlineMd, renderInline } from "@/lib/inline-md";
import { guideContent } from "@/data/blog-cta";
import { relatedForPost } from "@/data/blog-related";
import { relatedPosts } from "@/data/related-posts";
import { buildBlogPostingSchema } from "@/lib/blog-schema";

/** Tjänstesida som passar artikelns ämne bäst (första träff vinner), för internlänkning från blogg till tjänst. */
const serviceForSlug = (slug: string): { to: string; label: string } | null => {
  const rules: [RegExp, { to: string; label: string }][] = [
    [/kupa/, { to: "/tjanster/takkupor", label: "Takkupor" }],
    [/eternit|asbest/, { to: "/tjanster/eternit-asbest", label: "Eternit och asbest" }],
    [/mossa|takmalning|tvatt/, { to: "/tjanster/taktvatt", label: "Takvård och taktvätt" }],
    [/hangrannor|stupror|avrinning/, { to: "/tjanster/takavvattning", label: "Takavvattning" }],
    [/inspektion|hur-lange|tecken/, { to: "/tjanster/takinspektion", label: "Takkontroll" }],
    [/plat|bandtack|epdm|snorasskydd|vindskivor|takstege|falsad/, { to: "/tjanster/platarbeten", label: "Plåtarbeten" }],
    [/renovering|papp|ventilation/, { to: "/tjanster/takrenovering", label: "Takrenovering" }],
    [/byta|takbyte|tak-pa|lagga-om|forbered|kostnad|material/, { to: "/tjanster/takomlaggning", label: "Takomläggning" }],
  ];
  return rules.find(([re]) => re.test(slug))?.[1] ?? null;
};

/** Länk till takbyte-ort-sidan när artikeln handlar om en specifik ort. */
const locationForSlug = (slug: string): { to: string; label: string } | null => {
  const rules: [RegExp, { to: string; label: string }][] = [
    [/norrtalje/, { to: "/takbyte-norrtalje", label: "Takbyte i Norrtälje" }],
    [/-taby-|-taby$/, { to: "/takbyte-taby", label: "Takbyte i Täby" }],
    [/ljustero/, { to: "/taklaggare-ljustero", label: "Takläggare på Ljusterö" }],
    [/blido/, { to: "/taklaggare-blido", label: "Takläggare på Blidö" }],
    [/vaxholm/, { to: "/taklaggare-vaxholm", label: "Takläggare i Vaxholm" }],
    [/husaro|finnhamn/, { to: "/taklaggare-husaro", label: "Takläggare på Husarö" }],
    [/radmanso|vato/, { to: "/taklaggare-radmanso", label: "Takläggare på Rådmansö" }],
    [/-stockholm/, { to: "/taklaggare-stockholm", label: "Takläggare i Stockholm" }],
  ];
  return rules.find(([re]) => re.test(slug))?.[1] ?? null;
};

/** Linjerad länkrad i "Läs vidare"-rutan. Ämneslänkarna är halvfeta, de fasta lite lättare. */
const linkRow =
  "flex min-h-12 items-center gap-2 border-b border-border py-3 text-[0.9375rem] font-semibold text-foreground transition-colors hover:text-accent";
const linkRowLight =
  "flex min-h-12 items-center gap-2 border-b border-border py-3 text-[0.9375rem] text-foreground transition-colors hover:text-accent";

const BlogPost = () => {
  const { slug } = useParams<{ slug: string }>();
  const post = slug ? getBlogPostBySlug(slug) : undefined;

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!post) return <NotFound />;

  const url = `https://roslagstak.se/blogg/${post.slug}`;
  const articleBody = post.content.map(stripInlineMd).join("\n\n");
  const wordCount = articleBody.split(/\s+/).filter(Boolean).length;

  const jsonLd = buildBlogPostingSchema(post);

  const breadcrumbsLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Startsidan", item: "https://roslagstak.se/" },
      { "@type": "ListItem", position: 2, name: "Blogg", item: "https://roslagstak.se/blogg" },
      { "@type": "ListItem", position: 3, name: post.title, item: url },
    ],
  };

  // Topiskt relevanta guider (delad logik med prerender, src/data/related-posts.ts)
  const otherPosts = relatedPosts(post, 4);

  return (
    <>
      <SEOHead
        title={post.title}
        description={post.excerpt}
        canonical={`https://roslagstak.se/blogg/${post.slug}`}
        type="article"
        noindex={guideAvindexerad(post.slug) ? "follow" : undefined}
      />
      <Header />
      <main className="pt-24">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsLd) }}
        />
        <div className="border-b border-border bg-background">
          <nav className="mx-auto flex max-w-7xl flex-wrap items-center gap-2 px-6 py-4 text-sm text-muted-foreground" aria-label="Brödsmulor">
            <Link to="/" className="transition-colors hover:text-accent">Startsidan</Link>
            <span className="text-border" aria-hidden="true">/</span>
            <Link to="/blogg" className="transition-colors hover:text-accent">Blogg</Link>
            <span className="text-border" aria-hidden="true">/</span>
            <span className="line-clamp-1 font-medium text-foreground">{post.title}</span>
          </nav>
        </div>

        <article>
          <header className="border-b border-border bg-secondary">
            <div className="mx-auto max-w-7xl px-6 pb-12 pt-10 md:pb-16 md:pt-14">
              <div className="max-w-3xl">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {new Date(post.date).toLocaleDateString("sv-SE")}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-accent" aria-hidden="true" />
                    {post.readTime}
                  </span>
                </div>
                <h1 className="mt-5 text-balance text-[clamp(2rem,1.4rem+2.6vw,3.25rem)] text-foreground">
                  {post.title}
                </h1>
                <p className="mt-6 text-[1.125rem] leading-relaxed text-muted-foreground md:text-[1.25rem]">
                  {post.excerpt}
                </p>
                <QuickContactFacts />
              </div>
            </div>
          </header>

          <div className="mx-auto max-w-7xl px-6 pb-20 pt-12 md:pb-28 md:pt-16">
          <div className="max-w-3xl">
            <div className="space-y-6">
              {guideContent(post).map((paragraph, i, all) => {
                const lead = paragraph.match(/^(Steg \d+ — [^:]{2,70}|Vanliga misstag|Så kan RoslagsTak hjälpa): /);
                return (
                  <Fragment key={i}>
                  {i === 3 + (all.length - post.content.length) && blogHasAside(post.content.length) && (
                    <aside className="border-l-2 border-accent bg-secondary px-6 pb-2 pt-5" aria-label="Kostnadsfri takkontroll">
                      <p className="text-[1rem] leading-[1.65] text-foreground">
                        <strong className="font-semibold">{BLOG_TEMPLATE.asideLead}</strong> {BLOG_TEMPLATE.asideRest}
                      </p>
                      <div className="flex flex-wrap items-center gap-x-6 text-[0.9375rem]">
                        <Link to="/takkontroll" className="inline-flex items-center gap-1.5 font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                          Boka takkontroll <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                        </Link>
                        <a href="tel:0701543639" className="inline-flex items-center gap-1.5 font-semibold text-foreground transition-colors hover:text-accent">
                          <Phone className="h-3.5 w-3.5 text-accent" aria-hidden="true" /> 070-154 36 39
                        </a>
                      </div>
                    </aside>
                  )}
                  {isHeading(paragraph) ? (
                    <h2 className="text-balance pt-6 text-[clamp(1.5rem,1.25rem+0.9vw,1.875rem)] text-foreground">{paragraph.slice(3)}</h2>
                  ) : (
                    <p className="text-[1.0625rem] leading-[1.75] text-muted-foreground">
                      {lead ? (
                        <>
                          <strong className="font-semibold text-foreground">{lead[1]}.</strong>{" "}
                          {renderInline(paragraph.slice(lead[0].length))}
                        </>
                      ) : (
                        renderInline(paragraph)
                      )}
                    </p>
                  )}
                  </Fragment>
                );
              })}
            </div>

            {/* Internal links */}
            <div className="mt-16 md:mt-20">
              <h2 className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">{BLOG_TEMPLATE.linksHeading}</h2>
              <div className="mt-6 grid border-t-2 border-foreground sm:grid-cols-2 sm:gap-x-8">
                {serviceForSlug(post.slug) && (
                  <Link to={serviceForSlug(post.slug)!.to} className={`${linkRow} sm:col-span-2`}>
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Om vår tjänst: {serviceForSlug(post.slug)!.label}
                  </Link>
                )}
                {relatedForPost(post).map((r) => (
                  <Link key={r.to} to={r.to} className={`${linkRow} sm:col-span-2`}>
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {r.label}
                  </Link>
                ))}
                {locationForSlug(post.slug) && (
                  <Link to={locationForSlug(post.slug)!.to} className={`${linkRow} sm:col-span-2`}>
                    <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {locationForSlug(post.slug)!.label}
                  </Link>
                )}
                <Link to="/tjanster/takomlaggning" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Takomläggning
                </Link>
                <Link to="/tjanster/takrenovering" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Takrenovering
                </Link>
                <Link to="/brf" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Takbyte för BRF
                </Link>
                <Link to="/priser" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Se prislista
                </Link>
                <Link to="/takkontroll" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Kostnadsfri takkontroll
                </Link>
                <Link to="/takreparation" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Takreparation
                </Link>
                <Link to="/rot-avdrag" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> ROT-avdrag på tak
                </Link>
                <Link to="/taklaggare-blido" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Takläggare på Blidö
                </Link>
                <Link to="/taklaggare-ljustero" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Takläggare på Ljusterö
                </Link>
                <Link to="/recensioner" className={linkRowLight}>
                  <ArrowRight className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Omdömen på Google
                </Link>
              </div>
            </div>

            {/* CTA */}
            <div className="mt-16 border border-border border-t-2 border-t-accent bg-background p-6 md:mt-20 md:p-8">
              <h2 className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">{BLOG_TEMPLATE.ctaHeading}</h2>
              <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{BLOG_TEMPLATE.ctaText}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link to="/takkontroll" className="btn-cta">
                  Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a href="tel:0701543639" className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent">
                  <Phone className="h-4 w-4" aria-hidden="true" /> Ring 070-154 36 39
                </a>
              </div>
              <p className="mt-5 text-[0.9375rem]">
                <Link to="/takkontroll" className="inline-flex items-center gap-1.5 font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                  Boka kostnadsfri takkontroll <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </p>
            </div>
          </div>
          </div>
        </article>

        {/* Related posts */}
        {otherPosts.length > 0 && (
          <section className="border-t border-border">
            <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
              <h2 className="text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">{BLOG_TEMPLATE.relatedHeading}</h2>
              <div className="mt-8 grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-10">
                {otherPosts.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/blogg/${p.slug}`}
                    className="group flex flex-col gap-2 border-b border-border py-6"
                  >
                    <h3 className="text-[1.25rem] leading-snug text-foreground transition-colors group-hover:text-accent">
                      {p.title}
                    </h3>
                    <p className="line-clamp-2 text-[0.9375rem] leading-[1.65] text-muted-foreground">{p.excerpt}</p>
                  </Link>
                ))}
              </div>
            </div>
          </section>
        )}
      </main>
      <Footer />
    </>
  );
};

export default BlogPost;
