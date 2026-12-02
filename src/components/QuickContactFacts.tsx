import { GARANTI_RENOVERING_CHIP } from "@/data/guarantee";
import { ArrowRight, Award, Clock, Phone, Shield } from "lucide-react";
import { Link } from "react-router-dom";

/**
 * Telefon + "Boka kostnadsfri takkontroll" + förtroenderad med belagda fakta.
 * Samma klasser/mönster som redan användes i Hero.tsx, LocationPage.tsx och
 * ServiceLocationPage.tsx — ingen ny design, bara återanvänt på fler sidor
 * (sprint-offensiv-2026-09-28.md punkt 4) så att det syns i första skärmen på mobil.
 */
const QuickContactFacts = () => (
  <div className="mt-8 border-t border-border pt-6">
    <div className="flex flex-wrap gap-3">
      <a
        href="tel:0701543639"
        className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
      >
        <Phone className="h-4 w-4" aria-hidden="true" /> Ring 070-154 36 39
      </a>
      <Link
        to="/takkontroll"
        className="btn-cta"
      >
        Boka kostnadsfri takkontroll <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </div>
    <div className="mt-5 flex flex-wrap gap-x-6 gap-y-2">
      <div className="inline-flex items-center gap-2 text-[0.875rem] text-muted-foreground">
        <Shield className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> 10 års utförandegaranti
      </div>
      <div className="inline-flex items-center gap-2 text-[0.875rem] text-muted-foreground">
        <Shield className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> {GARANTI_RENOVERING_CHIP}
      </div>
      <div className="inline-flex items-center gap-2 text-[0.875rem] text-muted-foreground">
        <Award className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Fast pris, arbete enligt AMA
      </div>
      <div className="inline-flex items-center gap-2 text-[0.875rem] text-muted-foreground">
        <Clock className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" /> Svar inom 24 timmar
      </div>
    </div>
  </div>
);

export default QuickContactFacts;
