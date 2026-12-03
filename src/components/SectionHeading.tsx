import type { ReactNode } from "react";

interface SectionHeadingProps {
  /** Etikett över rubriken. Använd bara när den tillför något som rubriken inte redan säger. */
  meta?: string;
  index?: string;
  title: ReactNode;
  intro?: ReactNode;
  tone?: "light" | "dark";
  align?: "left" | "center";
  id?: string;
  className?: string;
}

/** Redesign "Trappan" (2026-12): avsnittsetikett med loggans trappa, rubrik i Archivo och ingress. Statisk, ingen intoning.
    index (t.ex. "02") visas inte längre: numrering används bara där innehållet verkligen är en följd. */
const SectionHeading = ({ meta, title, intro, tone = "light", align = "left", id, className = "" }: SectionHeadingProps) => {
  const dark = tone === "dark";

  return (
    <div className={`${align === "center" ? "mx-auto max-w-3xl text-center" : "max-w-3xl"} ${className}`}>
      {meta && <p className={`rule-label mb-5 ${dark ? "!text-primary-foreground/75" : ""}`}>{meta}</p>}

      <h2
        id={id}
        className={`text-balance font-display text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] ${
          dark ? "text-primary-foreground" : "text-foreground"
        }`}
      >
        {title}
      </h2>

      {intro && (
        <p
          className={`mt-5 max-w-2xl text-[1.125rem] leading-relaxed ${
            dark ? "text-primary-foreground/75" : "text-muted-foreground"
          } ${align === "center" ? "mx-auto" : ""}`}
        >
          {intro}
        </p>
      )}
    </div>
  );
};

export default SectionHeading;
