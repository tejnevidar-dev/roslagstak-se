import { Phone, ArrowRight } from "lucide-react";
import { useState, useEffect } from "react";
import { useLocation } from "react-router-dom";

const StickyMobileCTA = () => {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    /* Första avläsningen efter målning: window.innerHeight tvingar annars fram en full layout direkt efter att React har byggt sidan. */
    const raf = requestAnimationFrame(handleScroll);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", handleScroll);
    };
  }, []);

  /* Annonssidorna har egen fast knapprad. */
  if (pathname.startsWith("/offert/")) return null;

  return (
    <div
      role="region"
      aria-label="Ring eller boka takkontroll"
      className={`fixed bottom-0 left-0 right-0 z-50 md:hidden bg-background border-t border-border px-4 py-3 flex gap-3 transition-transform duration-300 ease-out ${
        visible ? "translate-y-0" : "translate-y-full"
      }`}
    >
      <a
        href="tel:0701543639"
        className="flex-1 flex items-center justify-center gap-2 min-h-[48px] border border-foreground/25 text-foreground text-[0.9375rem] font-semibold"
      >
        <Phone className="w-4 h-4" aria-hidden="true" />
        Ring oss
      </a>
      <a
        href={pathname === "/takkontroll" ? "#forfragan" : "/takkontroll"}
        className="flex-1 flex items-center justify-center gap-2 min-h-[48px] bg-cta text-cta-foreground text-[0.9375rem] font-semibold"
      >
        Boka takkontroll
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
};

export default StickyMobileCTA;
