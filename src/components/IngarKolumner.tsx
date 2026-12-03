import { HOME_INGAR } from "@/data/home-erbjudande";

/* Vad ingår i ett takbyte, i tre lägen (ingår normalt, beror på ditt tak, tillägg bara efter ditt ja). Delas av startsidan,
   /priser och takbytessidorna (Vidar 2026-12-03 punkt 18–20) så att gränsen alltid är densamma. Tre kolumner med hårlinjer,
   inte tre kort. Texterna står i home-erbjudande.ts och förrenderas från samma data. */
const IngarKolumner = ({ className = "" }: { className?: string }) => (
  <div className={`grid gap-y-10 border-t border-foreground/80 md:grid-cols-3 md:gap-y-0 ${className}`}>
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
);

export default IngarKolumner;
