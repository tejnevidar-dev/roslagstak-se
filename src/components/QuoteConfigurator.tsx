import { useState, useEffect, useRef } from "react";
import { QUOTE_CONFIG } from "@/data/offert-text";
import { ArrowRight, CheckCircle, Home, Clock, Mail, Phone, MessageCircle, Loader2 } from "lucide-react";
import { withUtm, utmFields } from "@/lib/utm";
import { attributionFields } from "@/lib/attribution";
import { toast } from "@/hooks/use-toast";
import { trackEvent, trackLead } from "@/lib/analytics";
import { skickaForfragan } from "@/lib/skicka-forfragan";
import Falla from "@/components/Falla";

const roofTypeOptions = [
  "TP20 Plåttak",
  "Tegelplåttak",
  "Pannplåttak",
  "Dubbelfalsat plåttak",
  "Lertegeltak",
  "Betongpannetak",
  "Glacerade pannor",
  "Papptak",
  "Vet ej / Behöver rådgivning",
];

type TabMode = "configure" | "consultation";

const QuoteConfigurator = () => {
  const [mode, setMode] = useState<TabMode>("configure");
  const [currentRoof, setCurrentRoof] = useState("");
  const [newRoof, setNewRoof] = useState("");
  const [raspont, setRaspont] = useState("");
  const [gangbrygga, setGangbrygga] = useState(false);
  const [takstege, setTakstege] = useState(false);
  const [avvattning, setAvvattning] = useState("");
  const [floors, setFloors] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    if (submitted && sectionRef.current) {
      sectionRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [submitted]);

  const startedRef = useRef(false);
  useEffect(() => {
    if (startedRef.current) return;
    const touched =
      currentRoof || newRoof || raspont || gangbrygga || takstege || avvattning || floors || name || phone || email || address || message;
    if (touched) {
      startedRef.current = true;
      trackEvent("begin_quote", { mode });
    }
  }, [mode, currentRoof, newRoof, raspont, gangbrygga, takstege, avvattning, floors, name, phone, email, address, message]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const formular = e.currentTarget as HTMLFormElement;
    if (submitting) return;
    setSubmitting(true);

    const payload = {
      mode,
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      address: address.trim() || null,
      current_roof: mode === "configure" ? currentRoof || null : null,
      new_roof: mode === "configure" ? newRoof || null : null,
      raspont: mode === "configure" ? raspont || null : null,
      gangbrygga: mode === "configure" ? gangbrygga : false,
      takstege: mode === "configure" ? takstege : false,
      avvattning: mode === "configure" ? avvattning || null : null,
      floors: mode === "configure" ? floors || null : null,
      message: withUtm(mode === "consultation" ? message : null),
      ...attributionFields(),
      ...utmFields(),
    };

    const { error, ignorerad } = await skickaForfragan(payload, formular, mode === "configure" ? "offert_konfigurator" : "offert_radgivning");

    if (error) {
      console.error("Quote request error:", error);
      toast({
        title: "Något gick fel",
        description: "Vänligen försök igen eller ring oss direkt på 070-154 36 39.",
        variant: "destructive",
      });
      setSubmitting(false);
      return;
    }

    if (!ignorerad) trackLead(mode === "configure" ? "offert_konfigurator" : "offert_radgivning", { name, email, phone, message });
    setSubmitted(true);
    setSubmitting(false);
    toast({
      title: "Tack för din förfrågan!",
      description:
        mode === "configure"
          ? "Vi svarar inom 24 timmar."
          : "Vi svarar inom 24 timmar.",
    });
  };

  if (submitted) {
    return (
      <section ref={sectionRef} id="offert" className="border-b border-border bg-background py-20 md:py-28" aria-labelledby="quote-heading">
        <div className="mx-auto max-w-7xl px-6">
          <div className="max-w-2xl space-y-4 border-t-2 border-accent pt-8">
            <CheckCircle className="h-10 w-10 text-accent" aria-hidden="true" />
            <h2 className="text-balance font-display text-[clamp(2rem,1.4rem+2.2vw,3rem)] text-foreground">Tack för din förfrågan!</h2>
            {mode === "configure" ? (
              <p className="text-[1.125rem] leading-relaxed text-muted-foreground">
                Vi svarar inom <strong>24 timmar</strong>.
              </p>
            ) : (
              <p className="text-[1.125rem] leading-relaxed text-muted-foreground">
                Vi svarar <strong>inom 24 timmar</strong> från och med nu.
              </p>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section ref={sectionRef} id="offert" className="border-b border-border bg-background py-20 md:py-28" aria-labelledby="quote-heading">
      <div className="mx-auto max-w-7xl px-6">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-32">
          <p className="rule-label mb-5">{QUOTE_CONFIG.eyebrow}</p>
          <h2 id="quote-heading" className="text-balance font-display text-[clamp(2rem,1.4rem+2.2vw,3rem)] text-foreground">
            {QUOTE_CONFIG.heading}
          </h2>
          <p className="mt-5 text-[1.125rem] leading-relaxed text-muted-foreground">
            {QUOTE_CONFIG.intro}
          </p>
          </div>
        </div>
        <div className="lg:col-span-8">

        {/* Tab switcher */}
        <div className="mb-10">
          <div className="grid grid-cols-2 border-b border-border">
            <button
              type="button"
              onClick={() => setMode("configure")}
              aria-pressed={mode === "configure"}
              className={`-mb-px flex items-start gap-3 border-b-2 py-4 pr-4 text-left text-[1.0625rem] font-semibold transition-colors ${
                mode === "configure"
                  ? "border-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <Mail className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div className="text-left">
                <div>Konfigurera själv</div>
                <div className="mt-0.5 text-[0.875rem] font-normal text-muted-foreground">
                  Vi svarar inom 24 timmar
                </div>
              </div>
            </button>
            <button
              type="button"
              onClick={() => setMode("consultation")}
              aria-pressed={mode === "consultation"}
              className={`-mb-px flex items-start gap-3 border-b-2 py-4 pr-4 text-left text-[1.0625rem] font-semibold transition-colors ${
                mode === "consultation"
                  ? "border-accent text-foreground"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              <MessageCircle className="mt-1 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              <div className="text-left">
                <div>Kostnadsfri takkontroll</div>
                <div className="mt-0.5 text-[0.875rem] font-normal text-muted-foreground">
                  Vi svarar inom 24 timmar
                </div>
              </div>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-10">
          
          {/* Info banner */}
          {mode === "configure" ? (
            <div className="flex items-start gap-3 border-l-2 border-accent bg-secondary px-5 py-4">
              <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-[0.9375rem] font-semibold text-foreground">{QUOTE_CONFIG.bannerTitle}</p>
                <p className="mt-1 text-[0.875rem] leading-[1.6] text-muted-foreground">
                  {QUOTE_CONFIG.bannerText}
                </p>
              </div>
            </div>
          ) : (
            <div className="flex items-start gap-3 border-l-2 border-accent bg-secondary px-5 py-4">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
              <div>
                <p className="text-[0.9375rem] font-semibold text-foreground">Vi svarar inom 24 timmar</p>
                <p className="mt-1 text-[0.875rem] leading-[1.6] text-muted-foreground">
                  Beskriv ditt takprojekt eller ställ en fråga. Vi svarar inom 24 timmar från att formuläret skickas in. Helt kostnadsfritt.
                </p>
              </div>
            </div>
          )}

          {mode === "configure" && (
            <>
              {/* Current roof */}
              <div>
                <label className="mb-3 block text-[0.9375rem] font-semibold text-foreground">
                  <Home className="mr-2 inline h-4 w-4 text-accent" aria-hidden="true" />
                  Befintlig taktyp
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {roofTypeOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setCurrentRoof(opt)}
                      aria-pressed={currentRoof === opt}
                      className={`min-h-12 px-3 py-2.5 text-[0.9375rem] leading-snug border transition-colors last:col-span-2 sm:last:col-span-1 ${
                        currentRoof === opt
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:border-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* New roof */}
              <div>
                <label className="mb-3 block text-[0.9375rem] font-semibold text-foreground">Önskad ny taktyp</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {roofTypeOptions.map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setNewRoof(opt)}
                      aria-pressed={newRoof === opt}
                      className={`min-h-12 px-3 py-2.5 text-[0.9375rem] leading-snug border transition-colors last:col-span-2 sm:last:col-span-1 ${
                        newRoof === opt
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:border-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Råspontbyte */}
              <div>
                <label className="mb-3 block text-[0.9375rem] font-semibold text-foreground">Råspontbyte (underlagsbyte)</label>
                <div className="flex flex-wrap gap-2">
                  {["Ja", "Nej", "Vet ej"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setRaspont(opt)}
                      aria-pressed={raspont === opt}
                      className={`min-h-12 px-6 py-2.5 text-[0.9375rem] border transition-colors ${
                        raspont === opt
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:border-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Taksäkerhet */}
              <div>
                <label className="mb-3 block text-[0.9375rem] font-semibold text-foreground">Taksäkerhet</label>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => setGangbrygga(!gangbrygga)}
                    aria-pressed={gangbrygga}
                    className={`min-h-12 px-5 py-2.5 text-[0.9375rem] border transition-colors ${
                      gangbrygga
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-background text-foreground hover:border-foreground"
                    }`}
                  >
                    Gångbrygga
                  </button>
                  <button
                    type="button"
                    onClick={() => setTakstege(!takstege)}
                    aria-pressed={takstege}
                    className={`min-h-12 px-5 py-2.5 text-[0.9375rem] border transition-colors ${
                      takstege
                        ? "border-accent bg-accent text-accent-foreground"
                        : "border-border bg-background text-foreground hover:border-foreground"
                    }`}
                  >
                    Takstege
                  </button>
                </div>
              </div>

              {/* Avvattning */}
              <div>
                <label className="mb-3 block text-[0.9375rem] font-semibold text-foreground">Byte av avvattning (hängrännor & stuprör)</label>
                <div className="flex flex-wrap gap-2">
                  {["Ja", "Nej", "Vet ej"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setAvvattning(opt)}
                      aria-pressed={avvattning === opt}
                      className={`min-h-12 px-6 py-2.5 text-[0.9375rem] border transition-colors ${
                        avvattning === opt
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:border-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>

              {/* Antal våningar */}
              <div>
                <label className="mb-3 block text-[0.9375rem] font-semibold text-foreground">Antal våningar</label>
                <div className="flex flex-wrap gap-2">
                  {["1", "1.5", "2", "2.5", "3+"].map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setFloors(opt)}
                      aria-pressed={floors === opt}
                      className={`min-h-12 px-5 py-2.5 text-[0.9375rem] border transition-colors ${
                        floors === opt
                          ? "border-accent bg-accent text-accent-foreground"
                          : "border-border bg-background text-foreground hover:border-foreground"
                      }`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {mode === "consultation" && (
            <div>
              <label htmlFor="quote-message" className="mb-3 block text-[0.9375rem] font-semibold text-foreground">
                Beskriv ditt takprojekt eller ställ en fråga
              </label>
              <textarea
                id="quote-message"
                placeholder="T.ex. Vi har en sommarstuga på Ljusterö med ett gammalt papptak som behöver bytas. Vad rekommenderar ni?"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full resize-none border border-input bg-background px-4 py-3 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          )}

          {/* Kontaktuppgifter */}
          <div className="border-t-2 border-foreground pt-6">
            <label className="mb-4 block text-[0.9375rem] font-semibold text-foreground">Dina kontaktuppgifter</label>
            <div className="grid sm:grid-cols-2 gap-4">
              <input
                type="text"
                placeholder="Namn"
                aria-label="Namn"
                autoComplete="name"
                autoCapitalize="words"
                enterKeyHint="next"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="tel"
                placeholder="Telefon"
                aria-label="Telefon"
                autoComplete="tel"
                inputMode="tel"
                enterKeyHint="next"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="email"
                placeholder="E-post"
                aria-label="E-post"
                autoComplete="email"
                enterKeyHint="next"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <input
                type="text"
                placeholder="Adress / Ö (t.ex. Ljusterö)"
                aria-label="Adress eller ö"
                autoComplete="street-address"
                enterKeyHint="done"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base text-foreground placeholder:text-muted-foreground focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            aria-busy={submitting}
            className="btn-cta w-full gap-2 text-[1.0625rem] disabled:cursor-not-allowed disabled:opacity-70"
          >
            {submitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Skickar din förfrågan...
              </>
            ) : mode === "configure" ? (
              <>
                Skicka förfrågan
                <ArrowRight className="w-4 h-4" />
              </>
            ) : (
              <>
                Skicka förfrågan
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>

          {submitting && (
            <div
              role="status"
              aria-live="polite"
              className="flex items-center gap-2 border-l-2 border-accent bg-secondary px-4 py-3 text-sm font-medium text-foreground"
            >
              <Loader2 className="h-4 w-4 animate-spin text-accent" aria-hidden="true" />
              <span>Vi tar emot din förfrågan – ett ögonblick...</span>
            </div>
          )}

          <p className="text-[0.8125rem] leading-[1.6] text-muted-foreground">
            {mode === "configure"
              ? QUOTE_CONFIG.finePrintConfigure
              : QUOTE_CONFIG.finePrintConsultation}
          </p>
          <p className="text-[0.8125rem] leading-[1.6] text-muted-foreground">
            {QUOTE_CONFIG.privacy}{" "}
            <a href="/cookies" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">{QUOTE_CONFIG.privacyLink}</a>.
          </p>
          <Falla />
        </form>
        </div>
        </div>
      </div>
    </section>
  );
};

export default QuoteConfigurator;
