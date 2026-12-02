import { useEffect, useRef } from "react";
import { HOME_HERO } from "@/data/home-sections";
import { ArrowRight, Phone } from "lucide-react";
import { Link } from "react-router-dom";
import { useReducedMotion } from "framer-motion";
import heroDroneVideo from "@/assets/hero-drone.mp4";
import heroDronePoster from "@/assets/hero-drone-poster.jpg";
import heroDronePosterAvif480 from "@/assets/hero-drone-poster-480.avif";
import heroDronePosterAvif768 from "@/assets/hero-drone-poster-768.avif";
import heroDronePosterAvif1080 from "@/assets/hero-drone-poster-1080.avif";
import heroDronePosterWebp480 from "@/assets/hero-drone-poster-480.webp";
import heroDronePosterWebp768 from "@/assets/hero-drone-poster-768.webp";
import heroDronePosterWebp1080 from "@/assets/hero-drone-poster-1080.webp";

/* Startsidans LCP-element på mobil. Bilden tar hela bredden på mobil och drygt halva på desktop. */
export const heroPosterSrcSet = {
  avif: `${heroDronePosterAvif480} 480w, ${heroDronePosterAvif768} 768w, ${heroDronePosterAvif1080} 1080w`,
  webp: `${heroDronePosterWebp480} 480w, ${heroDronePosterWebp768} 768w, ${heroDronePosterWebp1080} 1080w`,
  sizes: "(min-width: 1024px) 55vw, 100vw",
};

const areaTeaser = ["Norrtälje", "Vaxholm", "Ljusterö", "Blidö", "Väddö"];

/* Redesign "Trappan" (2026-12): texten står på ljus yta, drönarbilden från ett riktigt jobb (Singö) visas utan slöja,
   med loggans trappa uthuggen i nedre vänstra hörnet och en bildtext. Filmen (tyst, loopad) spelas i samma ram på md+;
   mobil och "minska rörelse" visar stillbilden. Inga intoningar: allt syns direkt. */
const Hero = () => {
  const reduce = useReducedMotion();
  const videoRef = useRef<HTMLVideoElement>(null);

  /* Filmen (4–5 MB) hämtas bara på skärmar där den visas (md och uppåt). */
  useEffect(() => {
    const v = videoRef.current;
    if (!v || reduce) return;
    const mq = window.matchMedia("(min-width: 768px)");
    const start = () => {
      if (mq.matches && !v.src) {
        v.src = heroDroneVideo;
        v.load();
        v.play().catch(() => undefined);
      }
    };
    start();
    mq.addEventListener("change", start);
    return () => mq.removeEventListener("change", start);
  }, [reduce]);

  return (
    <section className="overflow-hidden border-b border-border bg-secondary" aria-label="Huvudsektion">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 pt-24 md:pt-28 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:items-stretch lg:gap-14 lg:pt-20">
        <div className="lg:pb-14 lg:pt-14 xl:pt-16">
          <p className="rule-label">{HOME_HERO.eyebrow}</p>
          <h1 className="mt-5 max-w-[16ch] font-display text-[clamp(2.25rem,1.2rem+3.6vw,4rem)] text-foreground">
            Takläggare i Roslagen — takbyte & takrenovering
          </h1>
          <p className="mt-5 max-w-[48ch] text-[1.125rem] leading-[1.6] text-muted-foreground lg:text-[1.1875rem]">
            {HOME_HERO.text}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href="/takkontroll"
              className="hero-offer-pulse btn-cta group inline-flex min-h-[56px] items-center justify-center gap-3 px-7 text-[1.0625rem] font-semibold"
            >
              Boka kostnadsfri takkontroll
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href="tel:0701543639"
              className="inline-flex min-h-[56px] items-center justify-center gap-3 border border-foreground/25 bg-background px-7 text-[1.0625rem] font-semibold text-foreground transition-colors hover:border-foreground"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              Ring 070-154 36 39
            </a>
          </div>

          <p className="mt-5 text-[0.9375rem] text-muted-foreground">
            <Link to="/takkontroll" className="whitespace-nowrap font-semibold text-accent underline underline-offset-4 hover:text-cta-hover">
              Boka kostnadsfri takkontroll
            </Link>
            <span aria-hidden="true"> · </span>
            <Link to="/rot-avdrag" className="whitespace-nowrap underline underline-offset-4 hover:text-foreground">
              ROT-avdrag på tak
            </Link>
          </p>

          <ul
            className="mt-8 grid border-t border-line-2 text-[0.9375rem] text-foreground sm:grid-cols-2 sm:gap-x-8"
            aria-label="Fakta om RoslagsTak"
          >
            {HOME_HERO.chips.map((t) => (
              <li key={t} className="flex items-baseline gap-3 border-b border-border py-3">
                <span aria-hidden="true" className="h-2 w-2 flex-none -translate-y-px bg-accent" />
                {t}
              </li>
            ))}
          </ul>

          <p className="mt-6 text-[0.875rem] leading-relaxed text-muted-foreground">
            <span className="font-semibold text-foreground">Vi finns här</span>{" "}
            {areaTeaser.join(" · ")} · och Storstockholm —{" "}
            <Link to="/omraden" className="font-semibold text-accent underline underline-offset-4 hover:text-cta-hover">
              se alla områden
            </Link>
          </p>
        </div>

        <figure className="hero-bleed flex flex-col max-lg:-mx-6">
          <div className="clip-trappa relative aspect-[4/3] bg-primary lg:aspect-auto lg:min-h-[600px] lg:flex-1">
            <picture>
              <source type="image/avif" srcSet={heroPosterSrcSet.avif} sizes={heroPosterSrcSet.sizes} />
              <source type="image/webp" srcSet={heroPosterSrcSet.webp} sizes={heroPosterSrcSet.sizes} />
              <img
                src={heroDronePoster}
                alt="Drönarfoto rakt uppifrån av ett hus på Singö med röda betongpannor på huvudtaket och röd TP20-plåt på de lägre takdelarna"
                width={1920}
                height={1080}
                fetchPriority="high"
                decoding="async"
                className={`absolute inset-0 h-full w-full object-cover ${reduce ? "" : "md:hidden"}`}
              />
            </picture>
            {!reduce && (
              <video
                ref={videoRef}
                muted
                loop
                playsInline
                poster={heroDronePoster}
                preload="none"
                aria-hidden="true"
                className="absolute inset-0 hidden h-full w-full object-cover md:block"
              />
            )}
          </div>
          <figcaption className="px-6 pb-4 pt-2.5 text-[0.8125rem] leading-snug text-muted-foreground lg:px-0">
            Singö, september 2026. Betongpannor och TP20-plåt.
          </figcaption>
        </figure>
      </div>
    </section>
  );
};

export default Hero;
