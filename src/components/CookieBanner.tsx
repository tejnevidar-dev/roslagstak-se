import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ConsentChoice, OPEN_CONSENT_EVENT, readConsent, saveConsent } from "@/lib/consent";
import { cookieBannerContent as c } from "@/lib/cookie-banner-content";

/** Samtyckesruta: tre val. Statistik och marknadsföring är avstängt tills besökaren godkänner.
 *  Läser samtycket synkront vid första render (inte i en useEffect) så att rutan inte blinkar
 *  till när React tar över från den statiska kopian (se generate-static-heads.mjs). */
const CookieBanner = () => {
  // F13 etapp 1: vid hydrering måste första ritningen vara lika serverns (rutan öppen); samtycket läses direkt efter hydreringen
  const hydrerar = typeof window !== "undefined" && (window as unknown as { __SSR_HYDRATE?: boolean }).__SSR_HYDRATE === true;
  const [open, setOpen] = useState(() => (hydrerar ? true : readConsent() === null));
  useEffect(() => {
    if (hydrerar) setOpen(readConsent() === null);
  }, [hydrerar]);

  useEffect(() => {
    const reopen = () => setOpen(true);
    window.addEventListener(OPEN_CONSENT_EVENT, reopen);
    return () => window.removeEventListener(OPEN_CONSENT_EVENT, reopen);
  }, []);

  if (!open) return null;

  const choose = (choice: ConsentChoice) => {
    saveConsent(choice);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-labelledby="cookie-title"
      aria-describedby="cookie-text"
      className="fixed inset-x-3 bottom-3 z-[60] border border-border border-t-2 border-t-accent bg-background p-5 md:inset-x-auto md:bottom-5 md:left-5 md:max-w-md"
    >
      <p id="cookie-title" className="font-display text-lg text-foreground">
        {c.title}
      </p>
      <p id="cookie-text" className="mt-2 text-[14px] leading-relaxed text-muted-foreground">
        {c.text}{" "}
        <Link to={c.linkHref} className="font-medium text-accent underline decoration-1 underline-offset-4 hover:decoration-2">
          {c.linkLabel}
        </Link>
      </p>
      <div className="mt-4 flex flex-col gap-3">
        <button
          type="button"
          onClick={() => choose({ analytics: true, marketing: true })}
          className="min-h-12 w-full bg-primary px-4 py-3 text-[0.9375rem] font-semibold text-primary-foreground transition-colors hover:bg-ink"
        >
          {c.acceptAll}
        </button>
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => choose({ analytics: false, marketing: false })}
            className="min-h-12 border-2 border-foreground px-4 py-3 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            {c.necessaryOnly}
          </button>
          <button
            type="button"
            onClick={() => choose({ analytics: true, marketing: false })}
            className="min-h-12 border-2 border-foreground px-4 py-3 text-[0.9375rem] font-semibold text-foreground transition-colors hover:border-accent hover:text-accent"
          >
            {c.analyticsOnly}
          </button>
        </div>
      </div>
    </div>
  );
};

export default CookieBanner;
