import { Link } from "react-router-dom";
import { ArrowRight, Phone } from "lucide-react";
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
  /** Ingressen på tjänstesidan (ServiceDetail, service-page.ts). Ändras inte här: T1 och tegeltakets ingress väntar på Vidars beslut. */
  description: string;
  /** Förädling 2026-12-03: startsidans rad om tjänsten, när den skiljer sig från ingressen. */
  homeText?: string;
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
    homeText:
      "Vi river det gamla taket, går igenom råsponten och lägger nytt underlag, ny läkt, nytt takmaterial och de plåtdetaljer taket behöver, enligt tillverkarnas monteringsanvisningar.",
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
    homeText:
      "Vad som går att göra med kupor och takfönster på ditt hus ser vi på plats, vid en kostnadsfri takkontroll. Du får ett fast pris i offerten.",
  },
  {
    icon: IconInspection,
    slug: "takinspektion",
    title: "Takkontroll",
    short: "Kostnadsfri takkontroll",
    description:
      "Vi tittar på taket på plats och du får en rapport om takets skick, utan förpliktelser.",
    homeText:
      "Vi går igenom taket på plats, det tar ungefär 1–2 timmar, och du får en rapport om skicket. Kostnadsfritt och utan förpliktelser.",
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
    homeText:
      "Tvätt och målning av tak. Om ditt tak går att måla, och vad som behöver göras först, ser vi vid en kostnadsfri takkontroll.",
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
    homeText:
      "Vi lägger tegeltak i lertegel, på äldre och nyare hus. Fast pris efter en kostnadsfri takkontroll.",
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


/* Förädling 2026-12-03: tjänsterna är en lista med hårlinjer, inte ett rutnät av kort med ikoner. Varje rad är tjänstens namn
   och en mening om vad den innebär. Rubriken säger vad avsnittet är. Tjänsterna är ingen följd, så ingen numrering. */
const Services = () => {
  return (
    <section id="tjanster" className="bg-background py-20 lg:py-28" aria-labelledby="services-heading">
      <div className="mx-auto grid max-w-7xl grid-cols-12 gap-y-10 px-6 lg:gap-x-16">
        <div className="col-span-12 lg:sticky lg:top-28 lg:col-span-4 lg:self-start">
          <h2 id="services-heading" className="text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
            {HOME_SERVICES_INTRO.heading}
          </h2>
          <p className="mt-5 max-w-[40ch] text-[1.0625rem] leading-[1.65] text-muted-foreground">{HOME_SERVICES_INTRO.text}</p>
          <div className="mt-7 flex flex-col items-start gap-4">
            <a href="/offert" className="btn-cta whitespace-nowrap">
              Räkna på ditt tak
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </a>
            <a
              href="tel:0701543639"
              className="inline-flex min-h-[44px] items-center gap-2.5 text-[1rem] font-semibold text-foreground underline decoration-1 underline-offset-4 hover:text-accent"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              070-154 36 39
            </a>
          </div>
        </div>

        <ul className="col-span-12 border-t border-foreground lg:col-span-8">
          {services.filter((s) => !s.hideOnHome).map((service) => (
            <li key={service.slug} className="border-b border-border">
              <Link
                to={canonicalPath(`/tjanster/${service.slug}`)}
                className="group grid gap-x-8 gap-y-2 py-6 md:grid-cols-[15rem_minmax(0,1fr)_auto] md:items-baseline"
              >
                <h3 className="text-[1.25rem] text-foreground transition-colors group-hover:text-accent">{service.title}</h3>
                <p className="max-w-[56ch] text-[1rem] leading-[1.6] text-muted-foreground">{service.homeText ?? service.description}</p>
                <ArrowRight
                  className="hidden h-4 w-4 text-muted-foreground transition-[color,transform] group-hover:translate-x-0.5 group-hover:text-accent md:block"
                  aria-hidden="true"
                />
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Services;
