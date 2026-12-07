import { Link } from "react-router-dom";
import { Phone, Mail, MapPin } from "lucide-react";
import logoWhite from "@/assets/roslagstak-logo-white.png";
import ContentOverrides from "@/components/ContentOverrides";

const tjanster = [
  { to: "/tjanster/takomlaggning", label: "Takomläggning" },
  { to: "/tjanster/takrenovering", label: "Takrenovering" },
  { to: "/tjanster/takavvattning", label: "Takavvattning" },
  { to: "/tjanster/platarbeten", label: "Plåtarbeten" },
  { to: "/tjanster/takinspektion", label: "Takkontroll" },
  { to: "/tjanster/taksakerhet", label: "Taksäkerhet" },
  { to: "/takkontroll", label: "Kostnadsfri takkontroll" },
  { to: "/takreparation", label: "Takreparation" },
  { to: "/rot-avdrag", label: "ROT-avdrag på tak" },
  { to: "/akut-lackage", label: "Läckage i taket" },
  { to: "/hangrannor", label: "Hängrännor och stuprör" },
  { to: "/platslagare", label: "Plåt på taket" },
  { to: "/tjanster/taktvatt", label: "Taktvätt" },
  { to: "/tjanster/eternit-asbest", label: "Byta eternittak" },
];

const genvagar = [
  { to: "/omraden", label: "Områden & orter" },
  { to: "/taktyper", label: "Taktyper" },
  { to: "/brf", label: "BRF & fastigheter" },
  { to: "/takbyte-var-2027", label: "Planera takbyte våren 2027" },
  { to: "/takomlaggning-norrtalje", label: "Takomläggning i Norrtälje" },
  { to: "/takrenovering-stockholm", label: "Takrenovering i Stockholm" },
  { to: "/hur-det-gar-till", label: "Så går det till" },
  { to: "/priser", label: "Prislista" },
  { to: "/recensioner", label: "Omdömen" },
  { to: "/blogg", label: "Blogg & tips" },
  { to: "/takkontroll", label: "Boka kostnadsfri takkontroll" },
  { to: "/kontakt", label: "Kontakt" },
  { to: "/karriar", label: "Karriär" },
  { to: "/cookies", label: "Cookies & integritet" },
];

const Footer = () => {
  return (
    <>
    <ContentOverrides />
    <footer className="bg-ink text-primary-foreground" role="contentinfo">
      <div className="mx-auto max-w-7xl px-6 py-16">
        <div className="grid gap-12 border-b border-primary-foreground/15 pb-12 md:grid-cols-2 lg:grid-cols-[4fr_3fr_3fr_3fr] lg:gap-x-10">
          <div>
            <img
              src={logoWhite}
              alt="RoslagsTak logotyp"
              width={1437}
              height={535}
              loading="lazy"
              className="mb-6 h-10 w-auto"
            />
            <p className="max-w-sm text-[17px] leading-relaxed text-primary-foreground/70">
              Takfirma i Storstockholm och Roslagen, med bas i Norrtälje. Takbyte, takomläggning och takrenovering.
            </p>
          </div>

          <nav aria-label="Tjänster">
            <h3 className="mb-5 text-[0.9375rem] font-semibold text-white">Tjänster</h3>
            <ul className="space-y-3 text-[17px] text-primary-foreground/75">
              {tjanster.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="transition-colors hover:text-primary-foreground">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Genvägar">
            <h3 className="mb-5 text-[0.9375rem] font-semibold text-white">Genvägar</h3>
            <ul className="space-y-3 text-[17px] text-primary-foreground/75">
              {genvagar.map((item) => (
                <li key={item.to}>
                  <Link to={item.to} className="transition-colors hover:text-primary-foreground">{item.label}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <h3 className="mb-5 text-[0.9375rem] font-semibold text-white">Kontakt</h3>
            <ul className="space-y-3 text-[17px] text-primary-foreground/75">
              <li>
                <a href="tel:0701543639" className="flex items-center gap-2 font-semibold text-primary-foreground">
                  <Phone className="h-4 w-4" aria-hidden="true" /> 070-154 36 39
                </a>
              </li>
              <li>
                <a href="mailto:info@roslagstak.se" className="flex items-center gap-2 hover:text-primary-foreground">
                  <Mail className="h-4 w-4" aria-hidden="true" /> info@roslagstak.se
                </a>
              </li>
              <li className="flex items-center gap-2">
                <MapPin className="h-4 w-4" aria-hidden="true" /> Norrtälje, Roslagen
              </li>
            </ul>
          </div>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-primary-foreground/60 sm:flex-row sm:items-center sm:justify-between">
          <span>© {new Date().getFullYear()} RoslagsTak. Alla rättigheter förbehållna.</span>
          {/* Vidar 2026-12-07: företagsuppgifterna bara på kontrollsidan, nådd härifrån */}
          <Link to="/impressum" className="transition-colors hover:text-primary-foreground">Impressum</Link>
        </div>
      </div>
    </footer>
    </>
  );
};

export default Footer;
