import { BrowserRouter } from "react-router-dom";
import { HelmetProvider } from "react-helmet-async";
import { LazyMotion } from "framer-motion";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { Toaster } from "@/components/ui/toaster";
import DeferMount from "./components/DeferMount";
import AppRoutes from "./AppRoutes";

/** Animationsfunktionerna (layout, gester) hämtas i en egen chunk efter första målningen i stället för att ligga i huvudbunten. */
/* Hämtas när webbläsaren är ledig, så att de ~83 kB inte konkurrerar med sidans första rendering (TBT). */
const whenIdle = (fn: () => void) =>
  typeof window !== "undefined" && "requestIdleCallback" in window
    ? (window as Window & { requestIdleCallback: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback(fn, { timeout: 2500 })
    : setTimeout(fn, 800);
const loadMotionFeatures = () =>
  new Promise<typeof import("./lib/motion-features").default>((resolve) =>
    whenIdle(() => import("./lib/motion-features").then((mod) => resolve(mod.default))),
  );

const App = () => (
  <HelmetProvider>
    <LazyMotion features={loadMotionFeatures} strict>
        {/* Toasts syns först efter en användaråtgärd: de monteras när webbläsaren är ledig, inte i första renderingen. */}
        <DeferMount minHeight={0}>
          <Toaster />
          <Sonner />
        </DeferMount>
        {/* Fas 2.19: LocalBusiness, Organization, WebSite och WebPage skrivs i den statiska <head> av generate-static-heads.mjs (en källa, lib/schema-graph.ts + lib/schema.ts). */}
        <BrowserRouter>
          <AppRoutes />
        </BrowserRouter>
    </LazyMotion>
  </HelmetProvider>
);

export default App;
