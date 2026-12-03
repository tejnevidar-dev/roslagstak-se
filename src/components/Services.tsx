import { Link } from "react-router-dom";
import { ArrowUpRight, Phone } from "lucide-react";
import { canonicalPath } from "@/lib/canonical";
import { HOME_SERVICES_INTRO } from "@/data/home-sections";
import {
  IconRoofNew,
  IconRoofRepair,
  IconGutter,
  IconDormer,
  IconInspection,
  IconSheetMetal,
  IconRoofCare,
  IconAsbestos,
} from "@/components/icons/RoofIcons";

type Service = {
  icon: typeof IconRoofNew;
  slug: string;
  title: string;
  short: string;
  description: string;
  /** Visas inte som kort på startsidan (finns som tjänstesida, i menyn och i sitemap). */
  hideOnHome?: boolean;
};

export const services: Service[] = [
  {
    icon: IconRoofNew,
    slug: "takomlaggning",
    title: "Takbyte och takomläggning",
    short: "Komplett takbyte",
    description:
      "Komplett takbyte där vi byter takmaterial, ser över råspont och underlagstäckning och utför allt enligt AMA.",
  },
  {
    icon: IconRoofRepair,
    slug: "takrenovering",
    title: "Takrenovering",
    short: "Laga skador",
    description:
      "Vi lagar skador på ditt befintliga tak, när taket inte behöver bytas helt.",
  },
  {
    icon: IconGutter,
    slug: "takavvattning",
    title: "Takavvattning",
    short: "Rännor & stuprör",
    description:
      "Nya hängrännor, stuprör och kompletta avvattningssystem som leder bort vattnet från grund och fasad.",
  },
  {
    icon: IconDormer,
    slug: "takkupor",
    title: "Takkupor & fönster",
    short: "Ljus på vinden",
    description:
      "Takkupor och takfönster: vi börjar med en kostnadsfri takkontroll utan förpliktelser. Du får en rapport om takets skick och fast pris i offerten.",
  },
  {
    icon: IconInspection,
    slug: "takinspektion",
    title: "Takkontroll",
    short: "Kostnadsfri takkontroll",
    description:
      "Vi tittar på taket på plats och du får en rapport om takets skick, utan förpliktelser.",
  },
  {
    icon: IconSheetMetal,
    slug: "platarbeten",
    title: "Plåtarbeten",
    short: "Plåt på taket",
    description:
      "Bandtäckning, skorstensinklädnad, fotplåt och beslag.",
  },
  {
    icon: IconRoofCare,
    slug: "takvard",
    title: "Taktvätt",
    short: "Tvätt & målning",
    description:
      "Taktvätt: vi börjar med en kostnadsfri takkontroll utan förpliktelser. Du får en rapport om takets skick och fast pris i offerten. Svar inom 24 timmar.",
  },
  {
    icon: IconAsbestos,
    slug: "eternit-asbest",
    title: "Byta eternittak",
    short: "Sanering via behörig saneringsfirma",
    description:
      "Eternit är skivor av asbestcement. Ska ett sådant tak bytas är arbetet delat mellan två företag: en saneringsfirma river det gamla taket, och vi lägger det nya.",
  },
  {
    icon: IconRoofNew,
    slug: "tegeltak",
    title: "Tegeltak i lertegel",
    short: "Klassiskt tegel",
    description:
      "Vi lägger tegeltak i lertegel — det klassiska materialvalet som passar både äldre och nyare hus, med fast pris efter kostnadsfri takkontroll.",
  },
  {
    icon: IconSheetMetal,
    slug: "taksakerhet",
    title: "Taksäkerhet",
    short: "Takstege & snörasskydd",
    description:
      "Taksäkerhet är den utrustning som gör att någon kan ta sig upp på taket och röra sig där säkrare, och som minskar risken för att snö och is rasar ner. Vi monterar takstege, gångbrygga och snörasskydd, antingen i samband med ett takbyte eller som ett eget arbete. Vi har vår bas i Norrtälje och tar uppdrag i Roslagen och Storstockholm.",
    hideOnHome: true,
  },
];


/* Redesign "Trappan" (2026-12): nio tjänster i ett 3 × 3-rutnät med hårlinjer, så ingen ruta blir ensam på sista raden.
   Tjänsterna är ingen följd, så ingen numrering. Hover: rubriken blir blå och en blå linje markerar överkanten, utan lyft. */
const Services = () => {
  return (
    <section id="tjanster" className="bg-background py-20 lg:py-28" aria-labelledby="services-heading">
      <div className="mx-auto max-w-7xl px-6">
        <div className="mb-12 grid grid-cols-12 items-end gap-y-8 lg:mb-16 lg:gap-x-8">
          <div className="col-span-12 lg:col-span-7">
            <p className="rule-label">{HOME_SERVICES_INTRO.eyebrow}</p>
            <h2
              id="services-heading"
              className="mt-5 max-w-[22ch] text-balance text-[clamp(2rem,1.4rem+2.2vw,3rem)] text-foreground"
            >
              {HOME_SERVICES_INTRO.headingA} <span className="text-accent">{HOME_SERVICES_INTRO.headingB}</span>
            </h2>
          </div>
          <div className="col-span-12 lg:col-span-5">
            <p className="max-w-[46ch] text-[1.0625rem] leading-[1.65] text-muted-foreground">{HOME_SERVICES_INTRO.text}</p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
              <a href="/offert" className="btn-cta whitespace-nowrap">
                Räkna på ditt tak
                <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
              </a>
              <a
                href="tel:0701543639"
                className="inline-flex min-h-[48px] items-center justify-center gap-2.5 whitespace-nowrap border border-foreground/25 px-6 py-3 text-[1rem] font-semibold text-foreground transition-colors hover:border-foreground"
              >
                <Phone className="h-5 w-5 text-accent" aria-hidden="true" />
                070-154 36 39
              </a>
            </div>
          </div>
        </div>

        <ul className="grid grid-cols-1 border-l border-t border-border sm:grid-cols-2 lg:grid-cols-3">
          {services.filter((s) => !s.hideOnHome).map((service) => (
            <li key={service.slug} className="border-b border-r border-border">
              <Link
                to={canonicalPath(`/tjanster/${service.slug}`)}
                className="group relative flex h-full flex-col p-7 transition-colors hover:bg-secondary lg:p-9"
              >
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-[3px] bg-accent opacity-0 transition-opacity group-hover:opacity-100" />
                <service.icon className="h-9 w-9 text-accent" aria-hidden="true" />
                <span className="mt-7 block text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-muted-foreground">
                  {service.short}
                </span>
                <h3 className="mt-3 text-[1.375rem] text-foreground transition-colors group-hover:text-accent">{service.title}</h3>
                <p className="mt-4 flex-1 text-[1rem] leading-[1.62] text-muted-foreground">{service.description}</p>
                <span className="mt-7 inline-flex items-center gap-2 text-[0.9375rem] font-semibold text-accent">
                  Läs mer
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Services;
