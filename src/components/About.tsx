import {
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

/* Redesign "Trappan" (2026-12), förädlad 2026-12-03. Texterna ligger i src/data/home-about.ts (delas med den statiska HTML:en).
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
            <figcaption className="mt-3 text-[0.875rem] leading-snug text-muted-foreground">{HOME_ABOUT_CAPTION.text}</figcaption>
          </figure>
        </div>

        <div className="col-span-12 lg:col-span-7">
          <h2 id="about-heading" className="text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
            {HOME_ABOUT_INTRO.heading}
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

          {/* Ledorden: tre egenskaper, inte en följd, så ingen numrering och inga ikoner. */}
          <div className="mt-14 lg:mt-16">
            <h3 className="text-[1.5rem] text-foreground">{HOME_WORKFLOW.heading}</h3>

            <dl className="mt-5">
              {HOME_CORE_VALUES.map((value) => (
                <div
                  key={value.title}
                  className="grid gap-2 border-t border-border py-6 md:grid-cols-[13rem_minmax(0,1fr)] md:gap-8"
                >
                  <dt className="text-[1.125rem] font-semibold text-foreground">{value.title}</dt>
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
