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
    <section id={RIKTPRIS_ANKARE} aria-labelledby="riktpris-rubrik" className="max-w-4xl mx-auto bg-card border border-border rounded-2xl p-6 sm:p-8 mb-16 scroll-mt-28">
      <h2 id="riktpris-rubrik" className="font-display text-xl text-foreground mb-2">
        {RIKTPRIS_TEXT.rubrik}
      </h2>
      <p className="text-muted-foreground text-sm leading-relaxed mb-5">{RIKTPRIS_TEXT.ingress}</p>

      <fieldset className="mb-5">
        <legend className="mb-2 text-sm font-semibold text-card-foreground">{RIKTPRIS_TEXT.materialRubrik}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RIKTPRIS_MATERIAL.map((m) => (
            <label
              key={m.slug}
              className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition-colors ${
                valt === m.slug ? "border-primary bg-primary/5 text-foreground" : "border-border text-muted-foreground hover:bg-secondary"
              }`}
            >
              <input type="radio" name="riktpris-material" value={m.slug} checked={valt === m.slug} onChange={() => valjMaterial(m.slug)} className="h-4 w-4 accent-primary" />
              <span className="first-letter:uppercase">{m.namn}</span>
            </label>
          ))}
        </div>
      </fieldset>

      <div role="status" aria-live="polite" className="rounded-xl border border-border bg-background p-5">
        <p className="text-sm leading-relaxed text-card-foreground">
          {riktprisRad(material)} {RIKTPRIS_FRISKRIVNING}
        </p>
        <Link to={material.sida} className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary hover:gap-2 transition-all">
          Läs mer om {material.namn} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>

      <fieldset className="mt-6">
        <legend className="mb-2 text-sm font-semibold text-card-foreground">{RIKTPRIS_TEXT.tillvalRubrik}</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          {RIKTPRIS_TILLVAL.map((t) => (
            <label key={t.slug} className="flex cursor-pointer items-center gap-3 rounded-xl border border-border px-4 py-3 text-sm text-muted-foreground hover:bg-secondary">
              <input type="checkbox" checked={tillval.includes(t.slug)} onChange={() => vaxlaTillval(t.slug)} className="h-4 w-4 accent-primary" />
              <span className="first-letter:uppercase">{t.namn}</span>
            </label>
          ))}
        </div>
      </fieldset>
      {valdaTillval.length > 0 && (
        <ul className="mt-4 space-y-2 text-sm leading-relaxed text-card-foreground">
          {valdaTillval.map((t) => (
            <li key={t.slug}>{tillvalRad(t)}</li>
          ))}
        </ul>
      )}
      <p className="mt-4 text-sm leading-relaxed text-muted-foreground">
        <strong className="font-semibold text-card-foreground">{TILLVAL_MENING}</strong> {TILLVAL_FRISKRIVNING}
      </p>

      <Link
        to={RIKTPRIS_TEXT.knappTill}
        className="mt-6 inline-flex items-center justify-center gap-2 rounded-full bg-primary px-8 py-3 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        {RIKTPRIS_TEXT.knapp} <ArrowRight className="h-4 w-4" aria-hidden="true" />
      </Link>
    </section>
  );
};

export default RiktprisPerMaterial;
