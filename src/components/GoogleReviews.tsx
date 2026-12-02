import { Star, ExternalLink } from "lucide-react";
import { googleReviews } from "@/data/google-reviews";
import { GOOGLE_REVIEWS_TEXT } from "@/data/google-reviews-text";

const GOOGLE_REVIEWS_URL = "https://www.google.com/search?q=RoslagsTak+recensioner";

/** Ordagranna Google-omdömen, när src/data/google-reviews.ts har några. */
const ReviewCards = () => {
  if (googleReviews.length === 0) return null;
  return (
    <ul className="mt-8 grid gap-4 sm:grid-cols-2">
      {googleReviews.map((r) => (
        <li key={`${r.author}-${r.date}`} className="border-t-2 border-foreground bg-background py-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex gap-0.5" aria-hidden="true">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className={`h-4 w-4 ${i < r.rating ? "fill-primary text-primary" : "text-border"}`} />
              ))}
            </div>
            <span className="text-xs text-muted-foreground">Källa: Google · {r.date}</span>
          </div>
          <p className="mt-3 text-sm leading-relaxed text-foreground">"{r.text}"</p>
          <p className="mt-2 text-xs font-semibold text-muted-foreground">— {r.author}</p>
        </li>
      ))}
    </ul>
  );
};

interface GoogleReviewsProps {
  /** Rubrik ovanför knappen. */
  title?: string;
  /** Kort förklarande text. */
  intro?: string;
  /** "panel" = ljus ruta, "band" = helbredds-avsnitt (ljust sedan redesignen Trappan 2026-12), "inline" = smal rad. */
  variant?: "panel" | "band" | "inline";
  /** Ort eller tjänst som nämns i texten, t.ex. "Blidö". */
  place?: string;
  className?: string;
}

const RECENSIONER_INGRESS = GOOGLE_REVIEWS_TEXT.ingress;

/**
 * Hänvisar till företagets riktiga omdömen på Google.
 * Vi publicerar inga egenskrivna omdömen på sajten.
 */
const GoogleReviews = ({
  title = GOOGLE_REVIEWS_TEXT.title,
  intro,
  variant = "panel",
  place,
  className = "",
}: GoogleReviewsProps) => {
  const text = intro ?? RECENSIONER_INGRESS;

  if (variant === "inline") {
    return (
      <a
        href={GOOGLE_REVIEWS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className={`inline-flex min-h-6 items-center gap-2.5 text-[15px] font-semibold transition-colors hover:text-accent ${className}`}
      >
        Läs våra omdömen på Google
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  }

  if (variant === "band") {
    return (
      <section
        aria-label="Omdömen på Google"
        className={`border-y border-border bg-background py-16 lg:py-20 ${className}`}
      >
        <div className="mx-auto grid max-w-7xl grid-cols-12 items-end gap-y-8 px-6 lg:gap-10">
          <div className="col-span-12 lg:col-span-7">
            <p className="rule-label">
              {GOOGLE_REVIEWS_TEXT.bandEyebrow}
            </p>
            <h2 className="mt-5 max-w-[28ch] text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
              {title}
            </h2>
            <p className="mt-5 max-w-[58ch] text-[1.0625rem] leading-[1.7] text-muted-foreground">
              {text}
            </p>
          </div>
          <div className="col-span-12 lg:col-span-5 lg:text-right">
            <a
              href={GOOGLE_REVIEWS_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[3.25rem] items-center justify-center gap-3 border-2 border-foreground px-5 py-3 font-semibold leading-tight text-foreground sm:px-6 transition-colors hover:border-accent hover:text-accent"
            >
              Läs omdömena på Google
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div className={`border-t-2 border-accent bg-secondary p-6 md:p-10 ${className}`}>
      <span className="rule-label">
        Läs våra omdömen på Google
      </span>
      <h2 className="mt-5 text-balance text-[clamp(1.5rem,1.25rem+1vw,2rem)] text-foreground">{title}</h2>
      <p className="mt-3 max-w-2xl text-[1.0625rem] leading-[1.7] text-muted-foreground">{text}</p>
      <ReviewCards />
      <a
        href={GOOGLE_REVIEWS_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="btn-cta mt-7"
      >
        Läs våra omdömen på Google
        <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    </div>
  );
};

export { GOOGLE_REVIEWS_URL };
export default GoogleReviews;
