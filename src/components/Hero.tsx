import { useEffect, useRef } from "react";
import { HOME_HERO, homeHeroAreasText } from "@/data/home-sections";
import { ArrowRight, Phone } from "lucide-react";
import GoogleReviews from "@/components/GoogleReviews";
import GarantiMarke from "@/components/GarantiMarke";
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

/* Startsidans LCP-element på mobil. Bilden ligger i bakgrunden över hela heron på alla bredder. */
export const heroPosterSrcSet = {
  avif: `${heroDronePosterAvif480} 480w, ${heroDronePosterAvif768} 768w, ${heroDronePosterAvif1080} 1080w`,
  webp: `${heroDronePosterWebp480} 480w, ${heroDronePosterWebp768} 768w, ${heroDronePosterWebp1080} 1080w`,
  sizes: "100vw",
};

/* Förädling 2026-12-03 (Vidar: "videon i bakgrunden av allt"): drönarfilmen från Singö fyller hela heron och texten står
   ovanpå, vit på en navy toning som är tätast bakom texten. Filmen (tyst, loopad) spelas på md+; mobil och "minska rörelse"
   visar stillbilden. Ingen etikett över H1, inga punkter i faktalistan. Allt syns direkt. */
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
        /* Postern sätts först här (prestanda 2026-12-08): som attribut hämtades JPG:en (246 KiB) på alla skärmar, även på
           mobil där filmen är dold. Nu hämtas den bara där filmen visas, och där är den samma bild som förut. */
        v.poster = heroDronePoster;
        v.src = heroDroneVideo;
        v.load();
        v.play().catch(() => undefined);
      }
    };
    start();
    mq.addEventListener("change", start);
    /* Filmen pausas när heron är ur bild (Vidar 2026-12-03: hack och blå blink vid scroll). Avkodningen tar då inga resurser
       medan resten av sidan scrollas, och spelningen fortsätter när heron syns igen. */
    const io = new IntersectionObserver(([e]) => {
      if (!v.src) return;
      if (e.isIntersecting) v.play().catch(() => undefined);
      else v.pause();
    });
    io.observe(v);
    return () => {
      mq.removeEventListener("change", start);
      io.disconnect();
    };
  }, [reduce]);

  return (
    <section className="hero-bg relative isolate overflow-hidden bg-primary text-white" aria-label="Huvudsektion">
      {/* Bakgrunden: bild, film och toning. Under dem ligger fotot och toningen också som sektionens egen bakgrund (.hero-bg i
          index.css), så att en tappad bildruta i filmlagret aldrig visar blank navy. Inget tvingat eget lager (translateZ): det
          gav en stor extra yta att rastrera vid varje scroll. */}
      <figure className="absolute inset-0 -z-10 m-0">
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
            className="absolute inset-0 h-full w-full object-cover"
          />
        </picture>
        {/* opacity 0.99 (osynligt) hindrar Chrome på Windows från att lägga filmen i ett eget hårdvaruplan under sidan
            ("underlay"): där stansas ett hål i sidan, filmplanet hinner inte med vid scroll och toningen syns mot svart = blå
            blink (Vidar 2026-12-03, kvar efter två försök). Nu ritas filmen ihop med resten av sidan. */}
        {!reduce && (
          <video
            ref={videoRef}
            muted
            loop
            playsInline
            preload="none"
            aria-hidden="true"
            className="absolute inset-0 hidden h-full w-full object-cover opacity-[0.99] md:block"
          />
        )}
        {/* Toningen: tät bakom texten (vänster på desktop, hela ytan på mobil), glesare där bilden ska synas. */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-primary/70 lg:bg-transparent lg:bg-[linear-gradient(90deg,hsl(var(--primary)/0.94)_0%,hsl(var(--primary)/0.86)_45%,hsl(var(--primary)/0.45)_72%,hsl(var(--primary)/0.15)_100%)]"
        />
        {/* Bildtexten i hörnet borttagen på Vidars ord 2026-12-04. */}
      </figure>

      <div className="relative mx-auto max-w-7xl px-6 pb-14 pt-28 md:pb-20 md:pt-36 lg:flex lg:min-h-[min(88svh,860px)] lg:items-center lg:pb-24 lg:pt-36">
        {/* Garantimärket i hörnet där filmen syns, som hos Swedala (Vidar 2026-12-04). Bara lg+: på mindre skärmar täcker texten
            hela heron, och där står märket i garantisektionen. */}
        <GarantiMarke className="absolute right-6 top-32 hidden h-[136px] w-[136px] drop-shadow-[0_6px_18px_rgba(0,0,0,0.35)] lg:block xl:h-[152px] xl:w-[152px]" />
        <div className="max-w-[40rem]">
          <h1 className="max-w-[16ch] font-display text-[clamp(2.25rem,1.2rem+3.6vw,4rem)] text-white">
            Takläggare i Storstockholm och Roslagen — takbyte & takrenovering
          </h1>
          <p className="mt-5 max-w-[48ch] text-[1.125rem] leading-[1.6] text-white/90 lg:text-[1.1875rem]">
            {HOME_HERO.text}
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <a
              href="/takkontroll"
              className="btn-cta group inline-flex min-h-[56px] items-center justify-center gap-3 px-7 text-[1.0625rem] font-semibold"
            >
              Boka kostnadsfri takkontroll
              <ArrowRight className="h-5 w-5 transition-transform duration-200 group-hover:translate-x-0.5" aria-hidden="true" />
            </a>
            <a
              href="tel:0701543639"
              className="inline-flex min-h-[56px] items-center justify-center gap-3 border border-white/60 px-7 text-[1.0625rem] font-semibold text-white transition-colors hover:border-white hover:bg-white/10"
            >
              <Phone className="h-5 w-5" aria-hidden="true" />
              Ring 070-154 36 39
            </a>
          </div>

          <p className="mt-5 flex flex-wrap gap-x-6 gap-y-2 text-[0.9375rem] text-white">
            <GoogleReviews variant="inline" className="font-normal text-white underline decoration-1 underline-offset-4 hover:!text-white hover:opacity-80" />
          </p>

          {/* Våra ledord (Vidar 2026-12-04) i stället för faktalistan; ROT-länken bredvid omdömena är borttagen. */}
          <p className="mt-9 text-[0.8125rem] font-semibold uppercase tracking-[0.12em] text-white/80">{HOME_HERO.ledordRubrik}</p>
          <ul
            className="mt-3 grid border-t border-white/25 text-white sm:grid-cols-2 sm:gap-x-8"
            aria-label={HOME_HERO.ledordRubrik}
          >
            {HOME_HERO.ledord.map((l) => (
              <li key={l.ord} className="border-b border-white/20 py-3">
                <span className="block text-[1rem] font-semibold">{l.ord}</span>{" "}
                <span className="block text-[0.9375rem] leading-snug text-white/85">{l.text}</span>
              </li>
            ))}
          </ul>

          <p className="mt-6 text-[0.9375rem] leading-relaxed text-white/85">
            {homeHeroAreasText()}{" "}
            <Link to="/omraden" className="text-white underline decoration-1 underline-offset-4 hover:opacity-80">
              {HOME_HERO.areasLink}
            </Link>
          </p>
        </div>
      </div>
    </section>
  );
};

export default Hero;
