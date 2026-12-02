import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import LeadForm from "@/components/LeadForm";
import { renderInline } from "@/lib/inline-md";
import type { SaljBlock, Saljsida } from "@/data/saljsidor";

/** Säljsidans överdel: texten och formuläret sida vid sida (SEO-revisionen P1-4). Ersätter ingressen, förtroenderaden och telefonraden i heron på de åtta ägarsidorna. */
export const SaljsidaTopp = ({ sida, ort, children }: { sida: Saljsida; ort: string; children?: ReactNode }) => (
  <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
    <div className="lg:col-span-7">
      {children}
      {sida.topp.map((text) => (
        <p key={text} className="mb-5 text-[1.1875rem] leading-[1.6] text-muted-foreground first-of-type:text-[1.3125rem] first-of-type:text-foreground">
          {renderInline(text)}
        </p>
      ))}
      <p className="mt-6 text-base font-semibold text-foreground">{renderInline(sida.kontakt)}</p>
    </div>
    <div id="forfragan" className="scroll-mt-24 lg:col-span-5">
      <LeadForm source={`Sida /taklaggare-${sida.slug}`} formName={`taklaggare-${sida.slug}`} ort={ort} defaultTopic="Takkontroll" />
    </div>
  </div>
);

const Block = ({ block }: { block: SaljBlock }) => {
  switch (block.typ) {
    case "p":
      return <p className="mb-6 leading-relaxed text-muted-foreground">{renderInline(block.text)}</p>;
    case "ol":
      return (
        <ol className="mb-6 list-decimal space-y-3 pl-5 leading-relaxed text-muted-foreground">
          {block.rader.map((rad) => (
            <li key={rad}>{renderInline(rad)}</li>
          ))}
        </ol>
      );
    case "ul":
      return (
        <ul className="mb-6 list-disc space-y-2 pl-5 leading-relaxed text-muted-foreground">
          {block.rader.map((rad) => (
            <li key={rad}>{renderInline(rad)}</li>
          ))}
        </ul>
      );
    case "tabell":
      return (
        <div className="mb-6 max-w-full overflow-x-auto border border-border">
          {/* Under md: ett kort per jobb med etikett före varje värde (data-label), så att alla fem uppgifterna syns utan sidled. Från md: vanlig tabell. */}
          <table className="block w-full border-collapse text-left text-sm md:table md:min-w-[40rem]">
            <thead className="hidden bg-card md:table-header-group">
              <tr>
                {block.rubriker.map((r) => (
                  <th key={r} scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-primary">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {block.rader.map((rad) => (
                <tr key={rad[0]} className="block border-t border-border p-4 align-top first:border-t-0 md:table-row md:p-0 md:first:border-t">
                  {rad.map((cell, i) => (
                    <td
                      key={i}
                      data-label={block.rubriker[i]}
                      className="block py-1 leading-relaxed text-muted-foreground before:block before:text-xs before:font-semibold before:uppercase before:tracking-wider before:text-primary before:content-[attr(data-label)] md:table-cell md:px-4 md:py-3 md:before:hidden"
                    >
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "kalla":
      return (
        <p className="mb-6 text-xs text-muted-foreground">
          Källa:{" "}
          <a href={block.url} target="_blank" rel="noopener noreferrer" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
            {block.titel}
          </a>
          {block.datum ? ` (${block.datum})` : ""}
        </p>
      );
  }
};

/** Säljsidans avsnitt i utkastens ordning (tjänster, process, vad du får, pris, garanti, jobb, omdömen, husen och bygglov). */
export const SaljsidaSektioner = ({ sida }: { sida: Saljsida }) => (
  <>
    {sida.sektioner.map((s) => (
      <section key={s.id} id={s.id} aria-labelledby={`${s.id}-rubrik`} className="mb-10 scroll-mt-24">
        <h2 id={`${s.id}-rubrik`} className="mb-4 font-display text-2xl text-foreground">
          {s.rubrik}
        </h2>
        {s.block.map((b, i) => (
          <Block key={i} block={b} />
        ))}
      </section>
    ))}
    {sida.lankrad && (
      <p className="mb-6 leading-relaxed text-muted-foreground">
        <strong className="font-semibold text-foreground">{sida.lankrad.rubrik}:</strong>{" "}
        {sida.lankrad.lankar.map((l, i) => (
          <span key={l.href}>
            {i > 0 && ", "}
            <Link to={l.href} className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
              {l.label}
            </Link>
          </span>
        ))}
        .
      </p>
    )}
  </>
);

