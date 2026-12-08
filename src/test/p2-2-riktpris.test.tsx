/**
 * P2-2 (grindsvar 383, Juristens svar 2026-10-25 ändring 1-4): prisavsnitt per material på befintliga sidor och verktyget "Riktpris per material" på /priser.
 * Provar: ordet "från" (Vidar 2026-12-08) och beloppen kommer ur prices.ts, R2 i samma stycke som priset, inga fält om kundens tak, inga summor, inget förbjudet ord,
 * ingen lagring, ingen Person i schemat, och att den statiska HTML:en och React visar samma prisavsnitt. Inga inskick, inget mot live.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { fireEvent, render, screen, cleanup } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import RiktprisPerMaterial from "@/components/RiktprisPerMaterial";
import { MATERIAL_PRISAVSNITT } from "@/data/material-prices";
import {
  PRISAVSNITT_NASTA_STEG,
  RIKTPRIS_FRISKRIVNING,
  RIKTPRIS_LANKTEXT,
  RIKTPRIS_MATERIAL,
  RIKTPRIS_NAMN,
  RIKTPRIS_TEXT,
  RIKTPRIS_TILLVAL,
  TILLVAL_MENING,
  prisDelar,
  prisavsnittFor,
  riktprisRad,
  tillvalRad,
} from "@/data/riktpris";
import { priceData, PAPPTAK_RIKTPRIS, ROT_FORBEHALL, STALLNING_MENING, prisPost } from "@/data/prices";
import { prerenderContent } from "../../scripts/prerender-content";

const kalla = (f: string) => readFileSync(f, "utf8");
const FORBJUDET = /kalkylator|räkna ut|räkna med|beräkna|prisförslag|kostnadsförslag|totalpris|totalsumma|sammanlagt/i;
const ALLA_PRISER = [...priceData.flatMap((c) => c.items), PAPPTAK_RIKTPRIS].map((i) => i.priceRange);
const belopp = (t: string) => [...t.matchAll(/(\d[\d ]*\d|\d) kr/g)].map((m) => m[1]);
const tillatnaBelopp = new Set([...ALLA_PRISER.flatMap(belopp), ...belopp(ROT_FORBEHALL)]); // ROT-förbehållets egna belopp (50 000 kr)

describe("riktpris.ts: orden och beloppen kommer ur prices.ts", () => {
  it("varje materials rad har ordet från och beloppet som i priceRange, och Juristens meningar ordagrant", () => {
    for (const m of RIKTPRIS_MATERIAL) {
      const pr = prisPost(m.post).priceRange;
      const d = prisDelar(m.post);
      expect(pr.toLowerCase().startsWith(d.ord), m.slug).toBe(true);
      const rad = riktprisRad(m);
      expect(rad, m.slug).toBe(`Riktpris för ${m.namn}: ${d.ord} ${d.belopp} ${d.enhet} efter ROT-avdrag, inkl. moms. Det här är inget pris för ditt tak. Fast pris får du i offerten efter en kostnadsfri takkontroll.`);
      expect(rad, m.slug).toContain("Det här är inget pris för ditt tak.");
      expect(rad, m.slug).not.toContain("Priset förutsätter fullt ROT-avdrag.");
    }
    expect(riktprisRad(RIKTPRIS_MATERIAL.find((m) => m.slug === "dubbelfalsat")!)).toContain("från 2 000 kr/m²");
    expect(riktprisRad(RIKTPRIS_MATERIAL.find((m) => m.slug === "papptak")!)).toContain("från 800 kr/m²");
    expect(riktprisRad(RIKTPRIS_MATERIAL.find((m) => m.slug === "betongpannor")!)).toContain("från 1 300 kr/m²");
  });
  it("R2 (ROT-förbehållet) står exakt en gång i resultatrutan: i verktyget och i den statiska raden", () => {
    for (const m of RIKTPRIS_MATERIAL) {
      const stycke = `${riktprisRad(m)} ${RIKTPRIS_FRISKRIVNING}`;
      expect(stycke.split("förutsätter fullt ROT-avdrag").length - 1, m.slug).toBe(1);
      expect(stycke.split(ROT_FORBEHALL).length - 1, m.slug).toBe(1);
    }
  });
  it("tillvalen: en rad per tillval med sin egen enhet och sitt eget ord, hängrännor 'från'", () => {
    const rader = Object.fromEntries(RIKTPRIS_TILLVAL.map((t) => [t.slug, tillvalRad(t)]));
    expect(rader.raspont).toBe("Riktpris för råspontbyte: från 300 kr/m² efter ROT-avdrag, inkl. moms.");
    expect(rader.skorsten).toBe("Riktpris för skorstensinklädnad: från 7 000 kr efter ROT-avdrag, inkl. moms.");
    expect(rader.takstege).toBe("Riktpris för takstege och gångbrygga: från 8 000 kr efter ROT-avdrag, inkl. moms.");
    expect(rader.snoraskydd).toBe("Riktpris för snörasskydd: från 600 kr/löpmeter efter ROT-avdrag, inkl. moms.");
    expect(rader.hangrannor).toBe("Riktpris för hängrännor (komplett med stuprör): från 23 000 kr efter ROT-avdrag, inkl. moms.");
    expect(TILLVAL_MENING).toBe("Tillvalen visas var för sig. Vad de kostar för ditt tak står i offerten.");
  });
  it("alla belopp i verktygets och prisavsnittens texter finns i prices.ts (inga nya belopp)", () => {
    const texter = [
      ...RIKTPRIS_MATERIAL.map(riktprisRad),
      ...RIKTPRIS_TILLVAL.map(tillvalRad),
      RIKTPRIS_FRISKRIVNING,
      ...RIKTPRIS_MATERIAL.flatMap((m) => Object.values(prisavsnittFor(m.slug)).flat()),
    ];
    for (const t of texter) for (const b of belopp(t)) expect(tillatnaBelopp.has(b), `${b} i "${t.slice(0, 50)}"`).toBe(true);
  });
  it("inga summor och inget förbjudet ord i någon text, och inga påhittade siffror för kundens tak", () => {
    const texter = [RIKTPRIS_NAMN, RIKTPRIS_LANKTEXT, ...Object.values(RIKTPRIS_TEXT), ...RIKTPRIS_MATERIAL.map(riktprisRad), ...RIKTPRIS_TILLVAL.map(tillvalRad), TILLVAL_MENING, RIKTPRIS_FRISKRIVNING,
      ...Object.values(MATERIAL_PRISAVSNITT).flatMap((a) => [a.rubrik, ...a.stycken])];
    for (const t of texter) expect(t, t.slice(0, 40)).not.toMatch(FORBJUDET);
    for (const m of RIKTPRIS_MATERIAL) expect(belopp(riktprisRad(m)).length, m.slug).toBe(1);
    for (const t of RIKTPRIS_TILLVAL) expect(belopp(tillvalRad(t)).length, t.slug).toBe(1);
  });
});

describe("prisavsnitten", () => {
  it("R2 (ROT-förbehållet) och ställningsmeningen står i samma stycke som priset", () => {
    for (const m of RIKTPRIS_MATERIAL) {
      const a = prisavsnittFor(m.slug);
      expect(a.riktpris, m.slug).toContain(`${prisDelar(m.post).belopp} ${prisDelar(m.post).enhet}`);
      expect(a.riktpris, m.slug).toContain(ROT_FORBEHALL);
      expect(a.riktpris, m.slug).toContain(STALLNING_MENING);
      expect(a.beskrivning, m.slug).toBe(prisPost(m.post).description);
    }
  });
  it("rubrikerna är de i utkastet, och materialsidorna har avsnittet med nästa steg", () => {
    expect(RIKTPRIS_MATERIAL.map((m) => m.rubrik)).toEqual(["Vad kostar betongpannor?", "Vad kostar lertegel?", "Vad kostar TP20-plåt?", "Vad kostar pannplåt?", "Vad kostar dubbelfalsad plåt (bandtäckning)?", "Vad kostar papptak?"]);
    for (const [slug, a] of Object.entries(MATERIAL_PRISAVSNITT)) {
      expect(a.stycken, slug).toContain(PRISAVSNITT_NASTA_STEG);
      expect(a.stycken[a.stycken.length - 1], slug).toContain(`[${RIKTPRIS_LANKTEXT}](/priser#riktpris)`);
    }
  });
  it("statisk HTML: de fyra materialsidorna, lertegel på /tjanster/tegeltak och dubbelfalsat på /tjanster/platarbeten har sitt prisavsnitt med riktpris-stycket", () => {
    const platser: [string, string][] = [["/material/betongpannor", "betongpannor"], ["/material/tp20-plattak", "tp20"], ["/material/pannplat", "pannplat"], ["/material/papptak", "papptak"], ["/tjanster/tegeltak", "lertegel"], ["/tjanster/platarbeten", "dubbelfalsat"]];
    for (const [path, mat] of platser) {
      const sida = prerenderContent(path);
      expect(sida, path).not.toBeNull();
      const a = prisavsnittFor(mat);
      const p = sida!.paragraphs;
      expect(p, path).toContain(a.rubrik);
      expect(p, path).toContain(a.riktpris);
      expect(p, path).toContain(a.paverkar);
      expect(p, path).toContain(PRISAVSNITT_NASTA_STEG);
      expect(sida!.links.some((l) => l.href === "/priser"), path).toBe(true);
      expect(sida!.links.some((l) => l.href === "/priser#riktpris" || l.href === "/priser"), path).toBe(true);
    }
  });
  it("/priser (statisk HTML): rubriken, alla sex materialen, alla tillval, Juristens meningar och länkar till materialens avsnitt", () => {
    const sida = prerenderContent("/priser")!;
    expect(sida.paragraphs).toContain(RIKTPRIS_NAMN);
    for (const m of RIKTPRIS_MATERIAL) expect(sida.paragraphs, m.slug).toContain(`${riktprisRad(m)} ${RIKTPRIS_FRISKRIVNING}`);
    for (const t of RIKTPRIS_TILLVAL) expect(sida.paragraphs, t.slug).toContain(tillvalRad(t));
    expect(sida.paragraphs.some((p) => p.startsWith(TILLVAL_MENING))).toBe(true);
    expect(sida.links.map((l) => l.href)).toEqual(expect.arrayContaining(["/material/betongpannor", "/tjanster/tegeltak", "/material/tp20-plattak", "/material/pannplat", "/tjanster/platarbeten", "/material/papptak"]));
  });
});

describe("verktyget (React)", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.sessionStorage.clear();
  });
  afterEach(() => cleanup());
  const visa = () => render(<MemoryRouter><RiktprisPerMaterial /></MemoryRouter>);

  it("öppnar med betongpannor valt och visar bara det materialets rad, med friskrivningen i samma stycke", () => {
    visa();
    expect(screen.getByRole("heading", { name: RIKTPRIS_NAMN })).toBeTruthy();
    const status = screen.getByRole("status");
    expect(status.textContent).toContain(riktprisRad(RIKTPRIS_MATERIAL[0]));
    expect(status.textContent).toContain(RIKTPRIS_FRISKRIVNING);
    expect(status.textContent).not.toContain("dubbelfalsad");
  });
  it("ett annat val byter rad och ord (dubbelfalsat: från), utan summa", () => {
    visa();
    fireEvent.click(screen.getByLabelText("dubbelfalsad plåt (bandtäckning)"));
    const status = screen.getByRole("status").textContent!;
    expect(status).toContain("Riktpris för dubbelfalsad plåt (bandtäckning): från 2 000 kr/m²");
    expect(status).not.toContain("1 300");
    expect(belopp(status.replace(RIKTPRIS_FRISKRIVNING, "")).length).toBe(1);
  });
  it("tillval: en rad per valt tillval med egen enhet, ingen rad förrän något väljs, aldrig en summa, och meningen under tillvalen står alltid", () => {
    const { container } = visa();
    expect(container.querySelectorAll("li").length).toBe(0);
    expect(container.textContent).toContain(TILLVAL_MENING);
    fireEvent.click(screen.getByLabelText("snörasskydd"));
    fireEvent.click(screen.getByLabelText("takstege och gångbrygga"));
    const rader = [...container.querySelectorAll("li")].map((li) => li.textContent);
    expect(rader).toEqual([tillvalRad(RIKTPRIS_TILLVAL[2]), tillvalRad(RIKTPRIS_TILLVAL[3])]);
    expect(container.textContent).not.toMatch(/total|summa|sammanlagt|tillsammans/i);
    fireEvent.click(screen.getByLabelText("snörasskydd"));
    expect(container.querySelectorAll("li").length).toBe(1);
  });
  it("inga fält om kundens tak: bara radioknappar för material och kryssrutor för tillval, inget textfält, ingen siffra, ingen adress", () => {
    const { container } = visa();
    const typer = [...container.querySelectorAll("input")].map((i) => i.getAttribute("type"));
    expect(new Set(typer)).toEqual(new Set(["radio", "checkbox"]));
    expect(typer.filter((t) => t === "radio").length).toBe(RIKTPRIS_MATERIAL.length);
    expect(typer.filter((t) => t === "checkbox").length).toBe(RIKTPRIS_TILLVAL.length);
    expect(container.querySelector("textarea, select, input[type=text], input[type=number], input[type=tel], input[type=email]")).toBeNull();
    expect(container.textContent).not.toMatch(FORBJUDET);
  });
  it("valet hålls bara i sidans minne: ingen skrivning till localStorage, sessionStorage eller kaka", () => {
    const set = vi.spyOn(Storage.prototype, "setItem");
    const kaka = vi.spyOn(document, "cookie", "set");
    visa();
    fireEvent.click(screen.getByLabelText("lertegel"));
    fireEvent.click(screen.getByLabelText("råspontbyte"));
    expect(set).not.toHaveBeenCalled();
    expect(kaka).not.toHaveBeenCalled();
    expect(window.localStorage.length + window.sessionStorage.length).toBe(0);
    set.mockRestore();
    kaka.mockRestore();
  });
  it("källan: ingen lagring, inga formulär, ingen Supabase, och statistiken går bara via trackEvent (som kräver godkänd statistik)", () => {
    const k = kalla("src/components/RiktprisPerMaterial.tsx");
    expect(k).not.toMatch(/localStorage|sessionStorage|document\.cookie|indexedDB|supabase|skickaForfragan|trackLead|<form/i);
    expect(k).toMatch(/trackEvent\("riktpris_valt", \{ material: slug \}\)/);
    expect(k).not.toMatch(FORBJUDET);
    expect(kalla("src/lib/analytics.ts")).toMatch(/if \(!hasAnalyticsConsent\(\)\) return;/);
  });
});

describe("regler för hela P2-2", () => {
  it("ingen Person i schemat eller som författare i de filer P2-2 rör", () => {
    for (const f of ["src/data/riktpris.ts", "src/data/material-prices.ts", "src/components/RiktprisPerMaterial.tsx", "src/pages/MaterialPage.tsx", "src/pages/Prices.tsx"]) expect(kalla(f), f).not.toMatch(/"Person"|@type.{0,10}Person|\bauthor\b/i);
  });
  it("inga bolagsuppgifter (VT6, org.nr, taxID, legalName) i de nya filerna", () => {
    for (const f of ["src/data/riktpris.ts", "src/data/material-prices.ts", "src/components/RiktprisPerMaterial.tsx"]) expect(kalla(f), f).not.toMatch(/VT6|org\.?\s?nr|taxID|legalName/i);
  });
  it("/priser har inget schema för verktyget (ingen offer-, price- eller summanod): bara FAQ-schemat som förut", () => {
    const sida = prerenderContent("/priser")!;
    expect(JSON.stringify(sida.jsonLd)).not.toMatch(/Offer|price|priceSpecification|Person/);
  });
});
