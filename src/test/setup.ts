import "@testing-library/jest-dom";

// gren 199 (F13 etapp 0): prov med // @vitest-environment node har ingen window
if (typeof window !== "undefined") Object.defineProperty(window, "matchMedia", {
  writable: true,
  value: (query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
    dispatchEvent: () => {},
  }),
});

// Node 25+ har egna localStorage/sessionStorage på globalThis. Utan --localstorage-file ger de undefined och skymmer
// jsdoms lagring, så 31 lagringsprov föll (2026-12-08). Lägg tillbaka jsdoms Storage som egen, konfigurerbar egenskap.
if (typeof window !== "undefined") {
  const jsdomFonster = (globalThis as { jsdom?: { window: Window } }).jsdom?.window;
  for (const namn of ["localStorage", "sessionStorage"] as const) {
    let lagring: Storage | undefined;
    try {
      lagring = window[namn];
    } catch {
      lagring = undefined;
    }
    if (lagring) continue;
    const ersattare = jsdomFonster?.[namn];
    if (ersattare) Object.defineProperty(window, namn, { configurable: true, enumerable: true, get: () => ersattare });
  }
}
