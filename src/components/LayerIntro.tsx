import { ArrowDown } from "lucide-react";
import SectionHeading from "@/components/SectionHeading";

const layers = [
  {
    name: "Råspont",
    detail: "Brädlagret som resten av taket vilar på. Skadad råspont syns först när det gamla taket är rivet.",
  },
  {
    name: "Underlagspapp",
    detail: "Takets andra skydd, som tar hand om det vatten som kan ta sig förbi ytmaterialet.",
  },
  {
    name: "Fotplåt och hängrännor",
    detail: "Fotplåten leder vattnet ner i hängrännan. Hängrännor byts om de ingår i offerten.",
  },
  {
    name: "Vindskivor",
    detail: "Vindskivorna och plåten på gavlarna är takets kanter.",
  },
  {
    name: "Läkt",
    detail: "Ströläkt och bärläkt läggs ovanpå underlaget. Läkten bär takmaterialet.",
  },
  {
    name: "Takmaterial",
    detail: "Pannor eller plåt: det material som står i offerten.",
  },
  {
    name: "Plåtdetaljer",
    detail: "Plåtbeslag kring skorsten, ventiler och genomföringar. Taksäkerhet monteras om den ingår i offerten.",
  },
];

/* Redesign "Trappan" (2026-12): lagren är en verklig följd (så byggs taket), därför numrerade. Statisk lista med hårlinjer,
   ingen intoning, ingen skugga. */
const LayerIntro = () => (
  <section className="relative border-b border-border bg-secondary py-20 md:py-28" aria-labelledby="layers-heading">
    <div className="mx-auto max-w-5xl px-6">
      <SectionHeading
        meta="Konstruktion"
        title="Ett tak byggs upp i sju lager"
        intro="Ett tak är inte ett skikt utan flera. Ordningen är underlag, läkt, takmaterial och plåtdetaljer."
        id="layers-heading"
      />

      <ol className="mt-12 border-b border-border">
        {layers.map((layer, i) => (
          <li
            key={layer.name}
            className="grid grid-cols-[3rem_minmax(0,1fr)] items-baseline gap-x-4 border-t border-border py-6 sm:grid-cols-[4.5rem_minmax(0,1fr)] sm:py-7"
          >
            <span className="display text-[1.5rem] leading-none tabular-nums text-accent sm:text-[1.875rem]">
              {String(i + 1).padStart(2, "0")}
            </span>
            <div>
              <h3 className="text-[1.25rem] text-foreground sm:text-[1.5rem]">{layer.name}</h3>
              <p className="mt-2 max-w-[60ch] text-[1.0625rem] leading-relaxed text-muted-foreground">{layer.detail}</p>
            </div>
          </li>
        ))}
      </ol>

      <a href="#hur-det-gar-till" className="btn-cta mt-12">
        Se hela arbetsgången i bild
        <ArrowDown className="h-5 w-5" aria-hidden="true" />
      </a>
    </div>
  </section>
);

export default LayerIntro;
