interface PageHeroProps {
  eyebrow?: string;
  title: string;
  text?: string;
  /** Mindre padding så att telefon/CTA/förtroenderad ryms i första mobilskärmen (sprint-offensiv punkt 4). */
  compact?: boolean;
}

/* Redesign "Trappan" (2026-12): sidtopp för undersidor. Ljus yta, etikett med loggans trappa, rubrik i Archivo.
   Ingen suddig färgfläck, ingen rörelse. Rubrik och text är oförändrade (SEO). */
const PageHero = ({ eyebrow, title, text, compact }: PageHeroProps) => (
  <section className="border-b border-border bg-secondary text-foreground">
    <div
      className={
        compact
          ? "mx-auto max-w-7xl px-6 pb-6 pt-14 md:pb-10 md:pt-20"
          : "mx-auto max-w-7xl px-6 pb-16 pt-20 md:pb-24 md:pt-28"
      }
    >
      {eyebrow && <p className="rule-label mb-6">{eyebrow}</p>}
      <h1 className="max-w-[20ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">{title}</h1>
      {text && (
        <p className="mt-6 max-w-2xl text-[1.125rem] leading-relaxed text-muted-foreground md:text-[1.25rem]">{text}</p>
      )}
    </div>
  </section>
);

export default PageHero;
