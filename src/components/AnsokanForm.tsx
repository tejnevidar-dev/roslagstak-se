import { useEffect, useState } from "react";
import { ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import Falla from "@/components/Falla";
import { skickaAnsokan } from "@/lib/skicka-ansokan";
import { KARRIAR_FORMULAR } from "@/data/karriar";

/* Ansökningsformuläret på /karriar. Samma fältstil som LeadForm, men egen väg (skickaAnsokan), aldrig CRM-leads
   och ingen generate_lead-händelse. Ingen filuppladdning: en länk till LinkedIn eller CV räcker i första steget. */

const inputClass =
  "min-h-12 w-full border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground/70 focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring";
const labelClass = "mb-1.5 block text-[0.9375rem] font-semibold text-foreground";
const valfritt = <span className="font-normal text-muted-foreground">(valfritt)</span>;

interface Props {
  /** Området som ska vara förvalt, till exempel när någon klickar "Ansök" på en tjänst. */
  omrade?: string;
  /** Tjänsten som ansökan gäller, om den kom från en tjänst. */
  tjanst?: string | null;
}

const tomt = { namn: "", telefon: "", epost: "", omrade: "", arbetsform: "", om_dig: "", lank: "", lastInfo: false };

const AnsokanForm = ({ omrade, tjanst = null }: Props) => {
  const [form, setForm] = useState(tomt);
  const [skickar, setSkickar] = useState(false);
  const [skickad, setSkickad] = useState(false);
  const [fel, setFel] = useState(false);

  useEffect(() => {
    if (omrade) setForm((f) => ({ ...f, omrade }));
  }, [omrade]);

  const satt = (k: keyof typeof tomt) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: e.target instanceof HTMLInputElement && e.target.type === "checkbox" ? e.target.checked : e.target.value }));

  const skicka = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (skickar) return;
    setSkickar(true);
    setFel(false);
    const { error } = await skickaAnsokan(
      {
        namn: form.namn.trim(),
        telefon: form.telefon.trim(),
        epost: form.epost.trim(),
        omrade: form.omrade,
        arbetsform: form.arbetsform,
        om_dig: form.om_dig.trim(),
        lank: form.lank.trim() || null,
        tjanst,
      },
      e.currentTarget,
    );
    setSkickar(false);
    if (error) {
      console.error("Ansökan:", error);
      setFel(true);
      return;
    }
    setSkickad(true);
  };

  if (skickad) {
    return (
      <div className="flex flex-col items-start gap-4 border border-border border-t-2 border-t-navy bg-background p-8" role="status">
        <CheckCircle className="h-9 w-9 text-navy" aria-hidden="true" />
        <h3 className="font-display text-2xl text-foreground">{KARRIAR_FORMULAR.tackRubrik}</h3>
        <p className="leading-relaxed text-muted-foreground">{KARRIAR_FORMULAR.tackText}</p>
      </div>
    );
  }

  return (
    <form onSubmit={skicka} aria-label="Ansökan" className="space-y-5 border border-border border-t-2 border-t-navy bg-background p-6 md:p-8">
      <Falla />
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ansokan-namn" className={labelClass}>Namn</label>
          <input id="ansokan-namn" required autoComplete="name" value={form.namn} onChange={satt("namn")} className={inputClass} />
        </div>
        <div>
          <label htmlFor="ansokan-telefon" className={labelClass}>Telefon</label>
          <input id="ansokan-telefon" type="tel" inputMode="tel" required autoComplete="tel" value={form.telefon} onChange={satt("telefon")} className={inputClass} />
        </div>
      </div>
      <div>
        <label htmlFor="ansokan-epost" className={labelClass}>E-post</label>
        <input id="ansokan-epost" type="email" required autoComplete="email" value={form.epost} onChange={satt("epost")} className={inputClass} />
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="ansokan-omrade" className={labelClass}>Område</label>
          <select id="ansokan-omrade" required value={form.omrade} onChange={satt("omrade")} className={inputClass}>
            <option value="" disabled>Välj område</option>
            {KARRIAR_FORMULAR.omrade.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="ansokan-arbetsform" className={labelClass}>Hur vill du arbeta?</label>
          <select id="ansokan-arbetsform" required value={form.arbetsform} onChange={satt("arbetsform")} className={inputClass}>
            <option value="" disabled>Välj</option>
            {KARRIAR_FORMULAR.arbetsform.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </div>
      </div>
      <div>
        <label htmlFor="ansokan-om-dig" className={labelClass}>Berätta kort om dig och din erfarenhet av försäljning</label>
        <textarea id="ansokan-om-dig" required rows={5} maxLength={3000} value={form.om_dig} onChange={satt("om_dig")} className={`${inputClass} resize-y`} />
      </div>
      <div>
        <label htmlFor="ansokan-lank" className={labelClass}>Länk till LinkedIn eller CV {valfritt}</label>
        <input id="ansokan-lank" type="url" inputMode="url" placeholder="https://" value={form.lank} onChange={satt("lank")} className={inputClass} />
      </div>
      <label className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-muted-foreground">
        <input type="checkbox" required checked={form.lastInfo} onChange={satt("lastInfo")} className="mt-1 h-5 w-5 shrink-0 accent-[hsl(var(--primary))]" />
        <span>
          Jag har läst hur ni behandlar mina uppgifter (
          <a href="#om-dina-uppgifter" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">om dina uppgifter</a>
          ).
        </span>
      </label>
      {fel && (
        <p role="alert" className="border-l-2 border-destructive bg-destructive/5 px-4 py-3 text-[0.9375rem] text-foreground">
          {KARRIAR_FORMULAR.fel}
        </p>
      )}
      <button
        type="submit"
        disabled={skickar}
        aria-busy={skickar}
        className="btn-cta w-full gap-2 text-[1.0625rem] disabled:cursor-not-allowed disabled:opacity-70"
      >
        {skickar ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Skickar
          </>
        ) : (
          <>
            {KARRIAR_FORMULAR.knapp} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
    </form>
  );
};

export default AnsokanForm;
