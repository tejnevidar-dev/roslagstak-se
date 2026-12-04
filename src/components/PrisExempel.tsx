import { PRISEXEMPEL_150 as E } from "@/data/prices";

/* Räkneexempel för ett standardtak (Vidar 2026-12-04, i stil med Swedala). Till vänster vad exemplet gäller, till höger
   uträkningen som ett kvitto: yta, pris per m² och summan. Förbehållet står direkt under, med moms (som Swedala
   saknar). Vidar 2026-12-04: 1 325 kr/m² efter ROT (198 750 kr); inget pris före ROT, det är inte belagt. Texten står i prices.ts och förrenderas från samma data. Lokalt: publiceras först efter Vidars ja. */
const PrisExempel = ({ className = "" }: { className?: string }) => (
  <section id={E.id} className={`max-w-5xl scroll-mt-28 ${className}`} aria-labelledby="prisexempel-heading">
    <p className="text-[0.8125rem] font-semibold uppercase tracking-[0.08em] text-accent">{E.etikett}</p>
    <h2 id="prisexempel-heading" className="mt-3 text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
      {E.rubrik}
    </h2>
    <p className="mt-4 max-w-3xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{E.ingress}</p>

    <div className="mt-8 grid gap-10 md:grid-cols-2 md:gap-12">
      <dl className="border-t-2 border-foreground">
        {E.forutsattningar.map((f) => (
          <div key={f.etikett} className="grid grid-cols-[7.5rem_1fr] gap-4 border-b border-border py-3">
            <dt className="text-[0.9375rem] font-semibold text-foreground">{f.etikett}</dt>
            <dd className="text-[0.9375rem] leading-snug text-foreground/85">{f.text}</dd>
          </div>
        ))}
      </dl>

      <div className="self-start border-t-2 border-accent bg-secondary px-6 pb-6 pt-2">
        {[
          { text: "Takyta", belopp: E.yta },
          { text: "Pris per m², efter ROT och inkl. moms", belopp: E.perM2 },
        ].map((r) => (
          <div key={r.text} className="flex items-baseline justify-between gap-6 border-b border-border py-3">
            <span className="text-[0.9375rem] text-foreground/85">{r.text}</span>
            <span className="shrink-0 whitespace-nowrap text-[1.0625rem] font-semibold tabular-nums text-foreground">{r.belopp}</span>
          </div>
        ))}
        <div className="pt-5">
          <p className="text-[0.9375rem] font-semibold text-foreground">{E.summa.text}*</p>
          <p className="mt-1 font-display text-[clamp(2.25rem,1.8rem+1.8vw,3rem)] leading-none tabular-nums text-accent">
            {E.summa.belopp}
          </p>
          <p className="mt-2 text-[0.9375rem] text-muted-foreground">inkl. moms</p>
        </div>
      </div>
    </div>

    <p className="mt-6 max-w-3xl text-[0.875rem] leading-[1.6] text-muted-foreground">* {E.forbehall}</p>
  </section>
);

export default PrisExempel;
