import { Check, Plus, SlidersHorizontal } from "lucide-react";
import { HOME_INGAR } from "@/data/home-erbjudande";

/* Vad ingår i ett takbyte, i tre lägen (ingår normalt, beror på ditt tak, tillägg bara efter ditt ja). Delas av startsidan,
   /priser och takbytessidorna (Vidar 2026-12-03 punkt 18–20) så att gränsen alltid är densamma. Texterna står i
   home-erbjudande.ts och förrenderas från samma data.
   Vidar 2026-12-04 ("lite rörig"): inga lodräta linjer som slutar på olika höjd. Varje kolumn har en egen överlinje,
   skiljelinjer i full kolumnbredd och en blå symbol som säger vilket läge det är (bock, beror på, plus). Noten är
   förklaring, inte en punkt, och har därför en blå kantlinje i stället för en skiljelinje. */
const IKONER = [Check, SlidersHorizontal, Plus] as const;

const IngarKolumner = ({ className = "" }: { className?: string }) => (
  <div className={`grid gap-12 md:grid-cols-3 md:gap-8 lg:gap-12 ${className}`}>
    {HOME_INGAR.columns.map((col, i) => {
      const Ikon = IKONER[i] ?? Check;
      return (
        <div key={col.title} className="border-t-2 border-foreground pt-5">
          <div className="flex items-center gap-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent" aria-hidden="true">
              <Ikon className="h-4 w-4" strokeWidth={2.5} />
            </span>
            <h3 className="text-[1.25rem] font-semibold leading-snug text-foreground">{col.title}</h3>
          </div>
          <ul className="mt-5 border-t border-border">
            {col.items.map((item) => (
              <li key={item} className="border-b border-border py-3 text-[1.0625rem] leading-snug text-foreground/85">
                {item}
              </li>
            ))}
          </ul>
          {"note" in col && col.note ? (
            <p className="mt-5 border-l-2 border-accent pl-4 text-[0.9375rem] leading-relaxed text-muted-foreground">{col.note}</p>
          ) : null}
        </div>
      );
    })}
  </div>
);

export default IngarKolumner;
