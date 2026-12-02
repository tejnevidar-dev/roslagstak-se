import { Link } from "react-router-dom";
import { ArrowRight, Calendar, Clock } from "lucide-react";
import SEOHead from "@/components/SEOHead";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import PageHero from "@/components/PageHero";
import { blogPosts } from "@/data/blog-posts";
import { synligaGuider } from "@/data/avindexerade-guider";

const Blog = () => {
  return (
    <>
      <SEOHead
        title="Blogg — Tips om takbyte & takrenovering i Roslagen"
        description="Artiklar och guider om takbyte, takrenovering, ROT-avdrag och takval i Roslagens skärgård. Från takläggare RoslagsTak."
        canonical="https://roslagstak.se/blogg"
      />
      <Header />
      <main>
        <div className="pt-24">
          <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Blogg" }]} />
        </div>
        <PageHero
          eyebrow="Blogg & tips"
          title="Allt om tak i Roslagen"
          text="Tips, guider och nyheter om takbyte, takrenovering och takläggning i Roslagens skärgård."
        />

        <div className="mx-auto max-w-7xl px-6 py-16 md:py-24">
          <div className="grid border-t-2 border-foreground md:grid-cols-2 md:gap-x-10">
            {synligaGuider(blogPosts).map((post) => (
              <Link
                key={post.slug}
                to={`/blogg/${post.slug}`}
                className="group flex flex-col border-b border-border py-8"
              >
                <div className="flex flex-1 flex-col">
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
                  <h2 className="mt-4 text-balance text-[1.5rem] leading-snug text-foreground transition-colors group-hover:text-accent">
                    {post.title}
                  </h2>
                  <p className="mt-3 text-[1rem] leading-[1.65] text-muted-foreground">
                    {post.excerpt}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-2 pt-4 text-[0.9375rem] font-semibold text-accent">
                    Läs mer <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
};

export default Blog;
