import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { projectTexts } from "@/data/project-texts";
import { HOME_REFERENS, HOME_REFERENS_ORDER } from "@/data/home-referens";
import imgGrisslehamn from "@/assets/project-grisslehamn-hero.jpg";
import imgGrisslehamnAvif480 from "@/assets/project-grisslehamn-hero-480.avif";
import imgGrisslehamnAvif768 from "@/assets/project-grisslehamn-hero-768.avif";
import imgGrisslehamnWebp480 from "@/assets/project-grisslehamn-hero-480.webp";
import imgGrisslehamnWebp768 from "@/assets/project-grisslehamn-hero-768.webp";
import imgSingo from "@/assets/project-singo-hero.jpg";
import imgSingoAvif480 from "@/assets/project-singo-hero-480.avif";
import imgSingoAvif768 from "@/assets/project-singo-hero-768.avif";
import imgSingoWebp480 from "@/assets/project-singo-hero-480.webp";
import imgSingoWebp768 from "@/assets/project-singo-hero-768.webp";
import imgBlido from "@/assets/project-blido-hero.jpg";
import imgBlidoAvif480 from "@/assets/project-blido-hero-480.avif";
import imgBlidoAvif768 from "@/assets/project-blido-hero-768.avif";
import imgBlidoWebp480 from "@/assets/project-blido-hero-480.webp";
import imgBlidoWebp768 from "@/assets/project-blido-hero-768.webp";

/**
 * Startsidans referensjobb (Vidar 2026-10-06): de tre riktiga jobben högt upp på sidan.
 * Text kommer ur src/data/project-texts.ts (samma källa som projektsidorna, bara belagda fakta);
 * bilderna är samma hero-bilder som projektsidorna, i de två mindre varianterna.
 * Importerar medvetet inte src/data/projects.ts (den drar in hela orts-datan).
 */
const images: Record<string, { jpg: string; avif: string; webp: string }> = {
  "takbyte-grisslehamn": {
    jpg: imgGrisslehamn,
    avif: `${imgGrisslehamnAvif480} 480w, ${imgGrisslehamnAvif768} 768w`,
    webp: `${imgGrisslehamnWebp480} 480w, ${imgGrisslehamnWebp768} 768w`,
  },
  "takbyte-singo": {
    jpg: imgSingo,
    avif: `${imgSingoAvif480} 480w, ${imgSingoAvif768} 768w`,
    webp: `${imgSingoWebp480} 480w, ${imgSingoWebp768} 768w`,
  },
  "takrenovering-blido": {
    jpg: imgBlido,
    avif: `${imgBlidoAvif480} 480w, ${imgBlidoAvif768} 768w`,
    webp: `${imgBlidoWebp480} 480w, ${imgBlidoWebp768} 768w`,
  },
};

const SIZES = "(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw";

const ReferenceCases = () => {
  const cases = HOME_REFERENS_ORDER.map((slug) => projectTexts.find((p) => p.slug === slug)).filter(
    (p): p is NonNullable<typeof p> => !!p,
  );

  return (
    <section aria-labelledby="referensjobb" className="bg-background py-20 lg:py-28">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid grid-cols-12 items-end gap-y-6 lg:gap-8">
          <div className="col-span-12 lg:col-span-7">
            <h2 id="referensjobb" className="text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
              {HOME_REFERENS.heading}
            </h2>
          </div>
          <p className="col-span-12 max-w-[46ch] text-[17px] leading-relaxed text-muted-foreground lg:col-span-5 lg:justify-self-end">
            {HOME_REFERENS.intro}
          </p>
        </div>

        <ul className="mt-12 grid gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
          {cases.map((p) => {
            const img = images[p.slug];
            return (
              <li key={p.slug} className="flex">
                <Link
                  to={`/projekt/${p.slug}`}
                  className="group flex w-full flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-secondary">
                    <picture className="contents">
                      <source type="image/avif" srcSet={img.avif} sizes={SIZES} />
                      <source type="image/webp" srcSet={img.webp} sizes={SIZES} />
                      <img
                        src={img.jpg}
                        alt={p.heroAlt}
                        width={800}
                        height={600}
                        loading="lazy"
                        decoding="async"
                        className="h-full w-full object-cover"
                      />
                    </picture>
                    {/* Platsetiketten från v1: liten navy ruta med ortnamnet */}
                    <span className="absolute bottom-0 left-0 bg-navy px-3 py-1.5 text-[0.8125rem] font-semibold text-white">
                      {p.locationName}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col pt-5">
                    <h3 className="text-[1.375rem] text-foreground transition-colors group-hover:text-accent">{p.title}</h3>
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 border-y border-border py-4 text-[0.9375rem]">
                      <dt className="text-muted-foreground">{HOME_REFERENS.labels.job}</dt>
                      <dd className="text-foreground">{p.serviceName}</dd>
                      {p.area && (
                        <>
                          <dt className="text-muted-foreground">{HOME_REFERENS.labels.area}</dt>
                          <dd className="text-foreground">{p.area}</dd>
                        </>
                      )}
                      <dt className="text-muted-foreground">{HOME_REFERENS.labels.material}</dt>
                      <dd className="text-foreground">{p.material}</dd>
                      {p.period && (
                        <>
                          <dt className="text-muted-foreground">{HOME_REFERENS.labels.period}</dt>
                          <dd className="text-foreground">{p.period}</dd>
                        </>
                      )}
                    </dl>
                    <p className="mt-4 flex-1 text-[1rem] leading-relaxed text-muted-foreground">{p.metaDescription ?? p.summary}</p>
                    <span className="mt-5 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-foreground underline decoration-1 underline-offset-4 group-hover:text-accent">
                      {HOME_REFERENS.readMore}
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <p className="mt-10 flex flex-wrap gap-x-8 gap-y-3">
          <Link to="/projekt" className="text-[15px] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
            {HOME_REFERENS.allLink}
          </Link>
          <Link to="/takbyte-norrtalje" className="text-[15px] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
            {HOME_REFERENS.nearLink}
          </Link>
        </p>
      </div>
    </section>
  );
};

export default ReferenceCases;
