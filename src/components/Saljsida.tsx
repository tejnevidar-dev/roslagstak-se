import { ExternalLink } from "lucide-react";
import LeadForm from "@/components/LeadForm";
import { renderInline } from "@/lib/inline-md";
import type { SaljBlock, Saljsida } from "@/data/saljsidor";

/** Säljsidans överdel: texten och formuläret sida vid sida (SEO-revisionen P1-4). Ersätter ingressen, förtroenderaden och telefonraden i heron på de åtta ägarsidorna. */
export const SaljsidaTopp = ({ sida, ort }: { sida: Saljsida; ort: string }) => (
  <div className="grid gap-10 lg:grid-cols-12 lg:gap-12">
    <div className="lg:col-span-7">
      {sida.topp.map((text) => (
        <p key={text} className="mb-4 text-lg leading-relaxed text-muted-foreground">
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
        <div className="mb-6 max-w-full overflow-x-auto rounded-2xl border border-border">
          <table className="w-full min-w-[40rem] border-collapse text-left text-sm">
            <thead className="bg-card">
              <tr>
                {block.rubriker.map((r) => (
                  <th key={r} scope="col" className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-primary">
                    {r}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {block.rader.map((rad) => (
                <tr key={rad[0]} className="border-t border-border align-top">
                  {rad.map((cell, i) => (
                    <td key={i} className="px-4 py-3 leading-relaxed text-muted-foreground">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case "extern":
      return (
        <p className="mb-6">
          <a
            href={block.url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-semibold text-primary underline underline-offset-4 hover:no-underline"
          >
            {block.text} <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>
        </p>
      );
    case "kalla":
      return (
        <p className="mb-6 text-xs text-muted-foreground">
          Källa:{" "}
          <a href={block.url} target="_blank" rel="noopener noreferrer" className="text-primary underline underline-offset-4 hover:no-underline">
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
  </>
);

