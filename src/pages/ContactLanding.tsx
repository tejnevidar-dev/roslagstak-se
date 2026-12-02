import { useState } from "react";
import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Clock, ArrowRight, CheckCircle, Loader2, Home } from "lucide-react";
import logo from "@/assets/roslagstak-logo.png";
import { withUtm, utmFields } from "@/lib/utm";
import { attributionFields } from "@/lib/attribution";
import { toast } from "@/hooks/use-toast";
import { trackLead } from "@/lib/analytics";
import { skickaForfragan } from "@/lib/skicka-forfragan";
import Falla from "@/components/Falla";
import { linkPhone } from "@/lib/inline-md";
import SEOHead from "@/components/SEOHead";
import Breadcrumbs from "@/components/Breadcrumbs";

const ContactLanding = () => {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formular = e.currentTarget as HTMLFormElement;
    if (submitting) return;
    setSubmitting(true);

    const { error, ignorerad } = await skickaForfragan({
      mode: "consultation",
      name: name.trim(),
      phone: phone.trim(),
      email: email.trim(),
      message: withUtm(message.trim() || "Önskar kostnadsfri takkontroll (via kontaktsida)"),
      ...attributionFields(),
      ...utmFields(),
    }, formular, "kontakt_sida");

    if (error) {
      console.error("Contact landing error:", error);
      toast({
        title: "Något gick fel",
        description: "Vänligen försök igen eller ring oss direkt på 070-154 36 39.",
        variant: "destructive",
      });
      setSubmitting(false);
      return;
    }

    if (!ignorerad) trackLead("kontakt_sida", { name, email, phone, message });
    setSubmitted(true);
    setSubmitting(false);
    setName("");
    setPhone("");
    setEmail("");
    setMessage("");
    toast({
      title: "Tack för din förfrågan!",
      description: "Vi svarar inom 24 timmar och bokar in din kostnadsfria takkontroll.",
    });
  };

  return (
    <>
      <SEOHead
        title="Kontakt & Kostnadsfri Takkontroll — RoslagsTak"
        description="Boka kostnadsfri takkontroll med RoslagsTak. Ring 070-154 36 39 eller fyll i formuläret — vi svarar inom 24 timmar. Takfirma med bas i Norrtälje."
        canonical="https://roslagstak.se/kontakt"
      />

      <main className="min-h-screen bg-background">
        {/* Minimal header */}
        <header className="border-b border-border bg-background">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-6 py-4">
            <Link to="/" className="flex shrink-0 items-center" aria-label="RoslagsTak">
              <img src={logo} alt="RoslagsTak logotyp" width={1437} height={535} className="h-9 w-auto md:h-10" />
            </Link>
            <Link
              to="/"
              aria-label="Gå till hemsidan"
              className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              <span>Till hemsidan</span>
            </Link>
          </div>
        </header>

        <Breadcrumbs items={[{ name: "Hem", path: "/" }, { name: "Kontakt", path: "/kontakt" }]} />

        {/* Hero */}
        <section className="border-b border-border bg-secondary">
          <div className="mx-auto max-w-7xl px-6 pb-14 pt-14 md:pb-20 md:pt-20">
            <p className="rule-label mb-6">
              Kostnadsfri takkontroll
            </p>
            <h1 className="max-w-[20ch] text-balance text-[clamp(2.25rem,1.5rem+3vw,4rem)] text-foreground">
              Boka kostnadsfri takkontroll
            </h1>
            <p className="mt-6 max-w-2xl text-[1.125rem] leading-relaxed text-muted-foreground md:text-[1.25rem]">
              Ring oss direkt eller fyll i formuläret nedan. Vi svarar inom 24 timmar — kostnadsfritt och utan förpliktelser.
            </p>
            <a
              href="tel:+46701543639"
              className="btn-cta mt-8"
            >
              <Phone className="h-4 w-4" aria-hidden="true" />
              Ring 070-154 36 39
            </a>
          </div>
        </section>

        {/* Form + info */}
        <section className="py-16 md:py-24">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
              <div className="lg:col-span-5">
                <h2 className="mb-6 text-balance text-[clamp(1.75rem,1.3rem+1.6vw,2.5rem)] text-foreground">
                  Så fungerar det
                </h2>
                <ul className="mb-8 border-t-2 border-foreground">
                  {[
                    { title: "1. Du hör av dig", text: "Ring eller fyll i formuläret — beskriv kort ditt projekt." },
                    { title: "2. Vi svarar inom 24 timmar", text: "Vi svarar inom 24 timmar och bokar en tid för takkontroll som passar dig." },
                    { title: "3. Kostnadsfri takkontroll", text: "En av våra säljare tittar på taket på plats. Efter takkontrollen får du en rapport om takets skick. Behöver taket åtgärdas får du också en offert med fast pris." },
                  ].map((step) => (
                    <li key={step.title} className="border-b border-border py-4">
                      <p className="text-[1.0625rem] font-semibold text-foreground">{step.title}</p>
                      <p className="mt-1 text-[0.9375rem] leading-[1.6] text-muted-foreground">{step.text}</p>
                    </li>
                  ))}
                </ul>

                <div className="mb-10 space-y-3 text-[0.9375rem] leading-[1.65] text-muted-foreground">
                  <p>För dig på en ö: vi tar uppdrag i skärgården. Har ditt hus ingen bilväg: berätta var det ligger när du hör av dig, så går vi igenom hur en takkontroll kan ordnas.</p>
                  <p>{linkPhone("Läcker det: ring 070-154 36 39. Vi svarar inom 24 timmar.")}</p>
                </div>

                <div className="border-t-2 border-foreground">
                  {[
                    { icon: Phone, label: "070-154 36 39", href: "tel:+46701543639" },
                    { icon: Mail, label: "info@roslagstak.se", href: "mailto:info@roslagstak.se" },
                    { icon: MapPin, label: "Norrtälje" },
                    { icon: Clock, label: "Mån–Fre 07:00–20:00 | Lör–Sön 09:00–19:00" },
                  ].map((item) => (
                    <div key={item.label} className="flex min-h-14 items-center gap-3 border-b border-border py-1 text-foreground">
                      <item.icon className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                      {item.href ? (
                        <a href={item.href} className="inline-flex items-center text-[0.9375rem] font-semibold transition-colors hover:text-accent">
                          {item.label}
                        </a>
                      ) : (
                        <span className="text-[0.9375rem]">{item.label}</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <form
                className="h-fit space-y-5 border-t-2 border-accent bg-secondary p-6 md:p-8 lg:col-span-7"
                onSubmit={handleSubmit}
                aria-label="Boka kostnadsfri takkontroll"
              >
                <h2 className="text-[1.5rem] text-foreground">Boka kostnadsfri takkontroll</h2>

                {submitted && (
                  <div className="flex items-start gap-3 border-l-2 border-accent bg-background p-4">
                    <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                    <div>
                      <p className="text-[0.9375rem] font-semibold text-foreground">Tack för din förfrågan!</p>
                      <p className="mt-1 text-[0.875rem] text-muted-foreground">Vi svarar inom 24 timmar.</p>
                    </div>
                  </div>
                )}

                <div className="grid sm:grid-cols-2 gap-5">
                  <div>
                    <label htmlFor="name" className="mb-1.5 block text-[0.9375rem] font-semibold text-foreground">Namn</label>
                    <input id="name" type="text" required autoComplete="name" autoCapitalize="words" enterKeyHint="next" value={name} onChange={(e) => setName(e.target.value)} className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Ditt namn" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="mb-1.5 block text-[0.9375rem] font-semibold text-foreground">Telefon</label>
                    <input id="phone" type="tel" required autoComplete="tel" inputMode="tel" enterKeyHint="next" value={phone} onChange={(e) => setPhone(e.target.value)} className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="070-000 00 00" />
                  </div>
                </div>
                <div>
                  <label htmlFor="email" className="mb-1.5 block text-[0.9375rem] font-semibold text-foreground">E-post</label>
                  <input id="email" type="email" required autoComplete="email" enterKeyHint="next" value={email} onChange={(e) => setEmail(e.target.value)} className="min-h-12 w-full border border-input bg-background px-4 py-2.5 text-base focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="din@epost.se" />
                </div>
                <div>
                  <label htmlFor="message" className="mb-1.5 block text-[0.9375rem] font-semibold text-foreground">
                    Meddelande <span className="text-muted-foreground font-normal">(valfritt)</span>
                  </label>
                  <textarea id="message" rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full resize-none border border-input bg-background px-4 py-3 text-base focus:border-foreground focus:outline-none focus:ring-2 focus:ring-ring" placeholder="Beskriv kort ditt takprojekt eller vad du vill ha rådgivning om..." />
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
                      Skickar...
                    </>
                  ) : (
                    <>
                      Boka kostnadsfri takkontroll
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
                <p className="text-[0.8125rem] leading-[1.6] text-muted-foreground">
                  Vi svarar inom 24 timmar. Kostnadsfritt och utan förpliktelser.
                </p>
                <p className="text-[0.8125rem] leading-[1.6] text-muted-foreground">
                  Vi sparar dina uppgifter för att kunna kontakta dig om din förfrågan. Läs mer i vår{" "}
                  <a href="/cookies" className="text-accent underline decoration-1 underline-offset-4 hover:decoration-2">integritetsinformation</a>.
                </p>
                <Falla />
              </form>
            </div>
          </div>
        </section>

        {/* Bottom return-home CTA */}
        <section className="border-t border-border bg-background py-14 md:py-20">
          <div className="mx-auto flex max-w-7xl flex-col items-start gap-5 px-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-[1.25rem] text-foreground">
              Vill du läsa mer om våra tjänster först?
            </p>
            <Link
              to="/"
              aria-label="Gå tillbaka till hemsidan"
              className="inline-flex min-h-12 items-center gap-2 border-2 border-foreground px-5 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
            >
              <Home className="h-4 w-4" aria-hidden="true" />
              Tillbaka till hemsidan
            </Link>
          </div>
        </section>
      </main>
    </>
  );
};

export default ContactLanding;