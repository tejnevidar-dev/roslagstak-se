import {
  HOME_ABOUT_BENEFITS,
  HOME_ABOUT_CAPTION,
  HOME_ABOUT_INTRO,
  HOME_ABOUT_P1,
  HOME_ABOUT_P2,
  HOME_ABOUT_P3,
  HOME_CORE_VALUES,
  HOME_WORKFLOW,
} from "@/data/home-about";
import { Link } from "react-router-dom";
import aboutImg from "@/assets/project-blido-hero.jpg";
import aboutImgAvif from "@/assets/project-blido-hero-1080.avif";
import aboutImgWebp from "@/assets/project-blido-hero-1080.webp";

/* Redesign "Trappan" (2026-12). Texterna ligger i src/data/home-about.ts (delas med den statiska HTML:en) och är oförändrade.
   Fotot står still (ingen parallax) och följer med texten på stora skärmar (sticky), så vänsterspalten aldrig blir tom.
   "Så jobbar vi" är en ljus lista med hårlinjer: mörka band sparas till verksamhetsområdet och sidfoten. */
const About = () => (
  <section id="om-oss" className="bg-background py-20 lg:py-28" aria-labelledby="about-heading">
    <div className="mx-auto max-w-7xl px-6">
      <div className="grid grid-cols-12 items-start gap-y-12 lg:gap-x-16">
        <div className="col-span-12 lg:sticky lg:top-28 lg:col-span-5">
          <figure className="m-0">
            <div className="aspect-[4/5] overflow-hidden bg-secondary">
              {/* 4:5-beskärning (object-cover): 1080-varianten i AVIF/WebP räcker (Lighthouse image-delivery, 2026-10-01). */}
              <picture className="contents">
                <source type="image/avif" srcSet={aboutImgAvif} />
                <source type="image/webp" srcSet={aboutImgWebp} />
                <img
                  src={aboutImg}
                  alt="Nylagt tak med svarta betongpannor från Benders på ett mörkbrunt trähus på Blidö, sett snett ovanifrån från altansidan med lövskog runt omkring."
                  width={800}
                  height={1000}
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </picture>
            </div>
            <figcaption className="mt-4 flex flex-wrap items-baseline gap-x-3 border-t border-border pt-4">
              <span className="text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-accent">
                {HOME_ABOUT_CAPTION.eyebrow}
              </span>
              <span className="text-[1rem] text-foreground">{HOME_ABOUT_CAPTION.text}</span>
            </figcaption>
          </figure>
        </div>

        <div className="col-span-12 lg:col-span-7">
          <p className="rule-label">{HOME_ABOUT_INTRO.eyebrow}</p>
          <h2
            id="about-heading"
            className="mt-5 max-w-[20ch] text-balance text-[clamp(2rem,1.4rem+2.2vw,3rem)] text-foreground"
          >
            {HOME_ABOUT_INTRO.headingA} <span className="text-accent">{HOME_ABOUT_INTRO.headingB}</span>
          </h2>
          <div className="mt-8 max-w-[62ch] space-y-6 text-[1.125rem] leading-[1.7] text-foreground/85">
            <p>{HOME_ABOUT_P1}</p>
            <p>{HOME_ABOUT_P2}</p>
            <p>
              {HOME_ABOUT_P3.before}
              <Link to="/projekt" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                {HOME_ABOUT_P3.linkProjects}
              </Link>
              {HOME_ABOUT_P3.middle}
              <Link to="/recensioner" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
                {HOME_ABOUT_P3.linkReviews}
              </Link>
              {HOME_ABOUT_P3.after}
            </p>
          </div>

          <ul className="mt-10 grid gap-x-10 sm:grid-cols-2">
            {HOME_ABOUT_BENEFITS.map((benefit) => (
              <li key={benefit} className="flex items-start gap-3 border-t border-border py-4 text-[1rem] text-foreground">
                <span className="mt-[0.5em] h-2 w-2 shrink-0 bg-accent" aria-hidden="true" />
                {benefit}
              </li>
            ))}
          </ul>

          {/* Ledorden: fyra egenskaper, inte en följd, så ingen numrering och inga ikoner. */}
          <div className="mt-16 border-t-2 border-foreground pt-10 lg:mt-20">
            <p className="rule-label">{HOME_WORKFLOW.eyebrow}</p>
            <h3 className="mt-5 text-[clamp(1.6rem,1.3rem+1.1vw,2.2rem)] text-foreground">{HOME_WORKFLOW.heading}</h3>
            <p className="mt-4 max-w-[52ch] text-[1.0625rem] leading-relaxed text-muted-foreground">{HOME_WORKFLOW.intro}</p>

            <dl className="mt-8">
              {HOME_CORE_VALUES.map((value) => (
                <div
                  key={value.title}
                  className="grid gap-2 border-t border-border py-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8"
                >
                  <dt className="text-[1.25rem] font-semibold text-foreground">{value.title}</dt>
                  <dd className="text-[1.0625rem] leading-relaxed text-muted-foreground">{value.description}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  </section>
);

export default About;
