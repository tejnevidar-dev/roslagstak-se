import GoogleReviews from "@/components/GoogleReviews";
import { HOME_TRUST_ITEMS } from "@/data/home-sections";

const items = HOME_TRUST_ITEMS;

/* Redesign "Trappan" (2026-12): faktarad på vit yta direkt under heron. Tre värden åtskilda av hårlinjer,
   siffran i rubrikstil och förklaringen i vanlig text. Inga kort, ingen rörelse. Mörka band sparas till längre ned. */
const TrustBar = () => (
  <section className="relative z-20 border-b border-border bg-background" aria-label="Våra löften">
    <div className="mx-auto max-w-7xl px-6">
      <ul className="grid grid-cols-1 divide-y divide-border md:grid-cols-3 md:divide-x md:divide-y-0">
        {items.map((item) => (
          <li key={item.label} className="flex flex-col gap-1.5 py-6 md:px-8 md:py-9 md:first:pl-0 md:last:pr-0">
            <span
              className={`display text-[1.75rem] leading-none lg:text-[2.25rem] ${
                item.accent ? "text-accent" : "text-foreground"
              }`}
            >
              {item.value}
            </span>
            <span className="text-[0.9375rem] leading-snug text-muted-foreground">{item.label}</span>
          </li>
        ))}
      </ul>
      <div className="flex border-t border-border py-4">
        <GoogleReviews variant="inline" className="text-foreground underline-offset-4 hover:underline" />
      </div>
    </div>
  </section>
);

export default TrustBar;
