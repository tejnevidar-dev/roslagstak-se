import { Link } from "react-router-dom";
import { HOME_INGAR, HOME_PRIS } from "@/data/home-erbjudande";

/* Uppdraget "Trust, credibility & commercial development" (2026-12-03): vad ingår i ett takbyte och vad det kostar.
   Tre kolumner med hårlinjer, inte tre kort: de är tre lägen (ingår, beror på taket, tillägg), inte tre likadana produkter.
   Riktpriserna är exakt de på /priser (prices.ts) och står som en tabell med siffrorna i linje. Texterna delas med prerender-content.ts. */
const HomeIngar = () => (
  <section id="vad-ingar" className="bg-background py-20 lg:py-28" aria-labelledby="ingar-heading">
    <div className="mx-auto max-w-7xl px-6">
      <div className="max-w-[62ch]">
        <h2 id="ingar-heading" className="text-[clamp(1.875rem,1.4rem+1.6vw,2.5rem)] text-foreground">
          {HOME_INGAR.heading}
        </h2>
        <p className="mt-5 text-[1.125rem] leading-[1.7] text-foreground/85">{HOME_INGAR.intro}</p>
      </div>

      <div className="mt-12 grid gap-y-10 border-t border-foreground/80 md:grid-cols-3 md:gap-y-0">
        {HOME_INGAR.columns.map((col, i) => (
          <div key={col.title} className={`pt-6 md:pr-8 ${i > 0 ? "md:border-l md:border-border md:pl-8" : ""}`}>
            <h3 className="text-[1.25rem] font-semibold text-foreground">{col.title}</h3>
            <ul className="mt-4">
              {col.items.map((item) => (
                <li key={item} className="border-t border-border py-3 text-[1.0625rem] leading-snug text-foreground/85 first:border-t-0">
                  {item}
                </li>
              ))}
            </ul>
            {"note" in col && col.note ? <p className="mt-4 text-[0.9375rem] leading-relaxed text-muted-foreground">{col.note}</p> : null}
          </div>
        ))}
      </div>

      <div className="mt-20 grid grid-cols-12 gap-y-8 lg:gap-x-16">
        <div className="col-span-12 lg:col-span-4">
          <h3 className="text-[1.5rem] text-foreground">{HOME_PRIS.heading}</h3>
          <p className="mt-4 text-[1.0625rem] leading-relaxed text-muted-foreground">{HOME_PRIS.intro}</p>
        </div>
        <div className="col-span-12 lg:col-span-8">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{HOME_PRIS.heading}</caption>
            <thead>
              <tr className="border-b border-foreground/80 text-[0.875rem] text-muted-foreground">
                <th scope="col" className="pb-3 font-normal">Taktyp</th>
                <th scope="col" className="pb-3 text-right font-normal">Per m²</th>
              </tr>
            </thead>
            <tbody>
              {HOME_PRIS.rows.map((r) => (
                <tr key={r.name} className="border-b border-border align-top">
                  <th scope="row" className="py-4 pr-6 font-normal">
                    <span className="block text-[1.0625rem] font-semibold text-foreground">{r.name}</span>
                    <span className="mt-1 block text-[0.9375rem] leading-snug text-muted-foreground">{r.description}</span>
                  </th>
                  <td className="whitespace-nowrap py-4 text-right text-[1.0625rem] tabular-nums text-foreground">{r.price}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <p className="mt-5 text-[0.875rem] leading-relaxed text-muted-foreground">{HOME_PRIS.note}</p>
          <p className="mt-4">
            <Link to="/priser" className="text-[1.0625rem] text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
              {HOME_PRIS.link}
            </Link>
          </p>
        </div>
      </div>
    </div>
  </section>
);

export default HomeIngar;
