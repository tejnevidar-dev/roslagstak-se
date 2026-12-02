import { useState } from "react";
import { LEAD_FORM_SUBTITLE } from "@/data/landing-text";
import { ArrowRight, CheckCircle, Loader2 } from "lucide-react";
import { utmLine, utmFields } from "@/lib/utm";
import { attributionFields } from "@/lib/attribution";
import { toast } from "@/hooks/use-toast";
import { trackLead } from "@/lib/analytics";
import { skickaForfragan } from "@/lib/skicka-forfragan";
import Falla from "@/components/Falla";

const PHONE_DISPLAY = "070-154 36 39";

const topics = [
  "Takbyte",
  "Takrenovering eller reparation",
  "Takmålning eller taktvätt",
  "Takkontroll",
  "Vet inte än",
] as const;

interface LeadFormProps {
  /** Text som hamnar först i meddelandet så att vi ser varifrån förfrågan kom. */
  source: string;
  /** Värde för GA4-händelsen generate_lead (parametern "form"). */
  formName: string;
  /** Valfri ort för GA4 (parametern "ort"). */
  ort?: string;
  defaultTopic?: (typeof topics)[number];
  addressPlaceholder?: string;
  title?: string;
}

const inputClass =
  "w-full rounded-xl border border-input bg-background px-4 py-3 text-[16px] text-foreground placeholder:text-muted-foreground/70 focus:outline-none focus:ring-2 focus:ring-ring";
const labelClass = "mb-1.5 block text-sm font-medium text-foreground";

/** Kort förfrågningsformulär för privatkund. Sparas i quote_requests som "consultation". */
const LeadForm = ({
  source,
  formName,
  ort,
  defaultTopic = "Takbyte",
  addressPlaceholder = "Gatuadress och ort",
  title = "Boka kostnadsfri takkontroll",
}: LeadFormProps) => {
  const initialForm = { name: "", phone: "", email: "", address: "", topic: defaultTopic as string, message: "" };
  const [form, setForm] = useState(initialForm);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const set = (key: keyof typeof initialForm) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>,
  ) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formular = e.currentTarget as HTMLFormElement;
    if (submitting) return;
    setSubmitting(true);

    const message = [source, utmLine() || null, `Gäller: ${form.topic}`, form.message.trim() ? `\n${form.message.trim()}` : null]
      .filter(Boolean)
      .join("\n");

    const { error, ignorerad } = await skickaForfragan({
      mode: "consultation",
      name: form.name.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      address: form.address.trim() || null,
      message,
      ...attributionFields(),
      ...utmFields(),
    }, formular, formName);

    setSubmitting(false);

    if (error) {
      console.error("Lead form error:", error);
      toast({
        title: "Något gick fel",
        description: `Försök igen eller ring oss direkt på ${PHONE_DISPLAY}.`,
        variant: "destructive",
      });
      return;
    }

    if (!ignorerad) trackLead(formName, { name: form.name, email: form.email, phone: form.phone, message: form.message }, { ort });
    setSubmitted(true);
  };

  if (submitted) {
    return (
      <div className="flex flex-col items-start gap-4 rounded-2xl border border-border bg-card p-8" role="status">
        <CheckCircle className="h-9 w-9 text-accent" aria-hidden="true" />
        <h2 className="font-display text-2xl text-foreground">Tack, vi har tagit emot din förfrågan.</h2>
        <p className="leading-relaxed text-muted-foreground">
          Vi återkommer inom 24 timmar för att boka en tid. Vill du prata direkt kan du ringa {PHONE_DISPLAY}.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      aria-label={title}
      className="space-y-4 border border-border border-t-2 border-t-foreground bg-card p-6 md:p-8"
    >
      <div>
        <h2 className="font-display text-2xl text-foreground">{title}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{LEAD_FORM_SUBTITLE}</p>
      </div>
      <Falla />
      {/* Fälten paras två och två från sm, så att formuläret inte blir högre än texten bredvid (Trappan 2026-12). */}
      <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="lead-name" className={labelClass}>Namn</label>
        <input id="lead-name" required autoComplete="name" value={form.name} onChange={set("name")} className={inputClass} />
      </div>
      <div>
        <label htmlFor="lead-phone" className={labelClass}>Telefon</label>
        <input id="lead-phone" type="tel" inputMode="tel" required autoComplete="tel" value={form.phone} onChange={set("phone")} className={inputClass} />
      </div>
      </div>
      <div className="grid gap-4 sm:grid-cols-2">
      <div>
        <label htmlFor="lead-email" className={labelClass}>E-post</label>
        <input id="lead-email" type="email" required autoComplete="email" value={form.email} onChange={set("email")} className={inputClass} />
      </div>
      <div>
        <label htmlFor="lead-address" className={labelClass}>Adress</label>
        <input id="lead-address" required autoComplete="street-address" value={form.address} onChange={set("address")} className={inputClass} placeholder={addressPlaceholder} />
      </div>
      </div>
      <div>
        <label htmlFor="lead-topic" className={labelClass}>Vad gäller det?</label>
        <select id="lead-topic" value={form.topic} onChange={set("topic")} className={inputClass}>
          {topics.map((t) => (
            <option key={t}>{t}</option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="lead-message" className={labelClass}>
          Meddelande <span className="font-normal text-muted-foreground">(valfritt)</span>
        </label>
        <textarea id="lead-message" rows={3} value={form.message} onChange={set("message")} className={`${inputClass} resize-none`} />
      </div>
      <button
        type="submit"
        disabled={submitting}
        aria-busy={submitting}
        className="inline-flex w-full items-center justify-center gap-2 bg-accent px-7 py-4 text-[17px] font-semibold text-accent-foreground transition-colors hover:bg-accent/90 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Skickar
          </>
        ) : (
          <>
            Skicka förfrågan <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </button>
      <p className="text-xs text-muted-foreground">
        Vi sparar dina uppgifter för att kunna kontakta dig om din förfrågan. Läs mer i vår{" "}
        <a href="/cookies" className="underline hover:text-foreground">integritetsinformation</a>.
      </p>
    </form>
  );
};

export default LeadForm;
