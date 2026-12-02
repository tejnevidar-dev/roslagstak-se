import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { trackEvent } from "@/lib/analytics";
import {
  RIKTPRIS_ANKARE,
  RIKTPRIS_FRISKRIVNING,
  RIKTPRIS_MATERIAL,
  RIKTPRIS_TEXT,
  RIKTPRIS_TILLVAL,
  TILLVAL_FRISKRIVNING,
  TILLVAL_MENING,
  riktprisRad,
  tillvalRad,
} from "@/data/riktpris";

/**
 * Riktpris per material (P2-2, Juristens svar 2026-10-25). Besökaren väljer material och ser materialets riktpris per kvadratmeter ur prices.ts, med friskrivningen.
 * Inga fält om kundens tak (ingen kvadratmeter, ingen takstorlek, ingen adress) och inga summor. Valet hålls bara i komponentens state: ingen lagring i webbläsaren,
 * varken lokalt, per session eller som kaka, och det följer inte med till något formulär eller till CRM. Statistikhändelsen skickas via trackEvent, som bara skickar efter godkänd statistik.
 * Namnet mot besökaren är RIKTPRIS_NAMN; ord som antyder att verktyget räknar ut kundens pris används inte (provet p2-2-riktpris.test.tsx låser det).
 */
const RiktprisPerMaterial = () => {
  const [valt, setValt] = useState(RIKTPRIS_MATERIAL[0].slug);
  const [tillval, setTillval] = useState<string[]>([]);
  const material = RIKTPRIS_MATERIAL.find((m) => m.slug === valt) ?? RIKTPRIS_MATERIAL[0];

  const valjMaterial = (slug: string) => {
    setValt(slug);
    trackEvent("riktpris_valt", { material: slug });
  };
  const vaxlaTillval = (slug: string) => setTillval((nu) => (nu.includes(slug) ? nu.filter((s) => s !== slug) : [...nu, slug]));
  const valdaTillval = RIKTPRIS_TILLVAL.filter((t) => tillval.includes(t.slug));

  return (
    <section id={RIKTPRIS_ANKARE} aria-labelledby="riktpris-rubrik" className="mb-16 max-w-5xl scroll-mt-28 border border-border border-t-2 border-t-accent bg-background p-6 md:mb-20 md:p-8">
      <h2 id="riktpris-rubrik" className="text-balance text-[clamp(1.5rem,1.2rem+1.2vw,2rem)] text-foreground">
        {RIKTPRIS_TEXT.rubrik}
      </h2>
      <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{RIKTPRIS_TEXT.ingress}</p>

      <fieldset className="mt-8">
        <legend className="mb-3 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{RIKTPRIS_TEXT.materialRubrik}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RIKTPRIS_MATERIAL.map((m) => (
            <label
              key={m.slug}
              className={`flex min-h-12 cursor-pointer items-center gap-3 border px-4 py-3 text-[0.9375rem] transition-colors ${
                valt === m.slug ? "border-foreground bg-secondary font-semibold text-foreground" : "border-border text-muted-foreground hover:border-foreground hover:text-foreground"
              }`}
            >
              <input type="radio" name="riktpris-material" value={m.slug} checked={valt === m.slug} onChange={() => valjMaterial(m.slug)} className="h-4 w-4 shrink-0 accent-accent" />
              <span className="first-letter:uppercase">{m.namn}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div role="status" aria-live="polite" className="mt-6 border-l-2 border-accent bg-secondary px-6 py-5">
        <p className="text-[1rem] leading-[1.65] text-foreground">
          {riktprisRad(material)} {RIKTPRIS_FRISKRIVNING}
        </p>
        <Link to={material.sida} className="mt-3 inline-flex items-center gap-1.5 text-[0.9375rem] font-semibold text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
          Läs mer om {material.namn} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <fieldset className="mt-8">
        <legend className="mb-3 text-[0.8125rem] font-semibold uppercase tracking-[0.14em] text-muted-foreground">{RIKTPRIS_TEXT.tillvalRubrik}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RIKTPRIS_TILLVAL.map((t) => (
            <label key={t.slug} className="flex min-h-12 cursor-pointer items-center gap-3 border border-border px-4 py-3 text-[0.9375rem] text-muted-foreground transition-colors hover:border-foreground hover:text-foreground has-[:checked]:border-foreground has-[:checked]:bg-secondary has-[:checked]:text-foreground">
              <input type="checkbox" checked={tillval.includes(t.slug)} onChange={() => vaxlaTillval(t.slug)} className="h-4 w-4 shrink-0 accent-accent" />
              <span className="first-letter:uppercase">{t.namn}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {valdaTillval.length > 0 && (
        <ul className="mt-4 space-y-2 text-[1rem] leading-[1.65] text-foreground">
          {valdaTillval.map((t) => (
            <li key={t.slug}>{tillvalRad(t)}</li>
          ))}
        </ul>
      )}
      <p className="mt-5 max-w-3xl text-[0.9375rem] leading-[1.65] text-muted-foreground">
        <strong className="font-semibold text-foreground">{TILLVAL_MENING}</strong> {TILLVAL_FRISKRIVNING}
      </p>

      <Link
        to={RIKTPRIS_TEXT.knappTill}
        className="btn-cta mt-6"
      >
        {RIKTPRIS_TEXT.knapp} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
};

export default RiktprisPerMaterial;
