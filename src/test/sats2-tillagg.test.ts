/**
 * Tillägg till sats 2/S3 (grind 406 och 408, Juristens besked om bygglovsguiden): C1–C4, CV1 (fågelvägen), "ofta" och "oftast" i sakbeskrivningar, och bygglovsguidens korta svar.
 */
import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { prerenderContent } from "../../scripts/prerender-content";
import { locations } from "@/data/locations";
import { distanceFromBaseKm } from "@/data/service-reach";

const alltext = (p: string): string => {
  const c = prerenderContent(p);
  if (!c) throw new Error(`ingen förrenderad sida för ${p}`);
  return [c.title, c.description, c.h1, c.intro, ...c.paragraphs.map((x) => (typeof x === "string" ? x : String((x as { h?: string }).h)))].join("\n");
};
const las = (f: string) => readFileSync(f, "utf8").replace(/\r\n/g, "\n");

describe("regel 5-rättelserna på de prioriterade sidorna (C1–C4)", () => {
  it("C1/C2 /offert: meningen om säljare är struken, svarsmeningen är S1", () => {
    const t = alltext("/offert");
    expect(t).not.toContain("Prata med en takläggare, inte en säljare.");
    expect(t).not.toContain("få besked snabbt");
    expect(t).toContain("Skicka ett meddelande. Vi svarar inom 24 timmar.");
    expect(t).toContain("Ring direkt");
  });
  it("C3 ortssidorna: 'många' är borta ur SCB-meningen", () => {
    const k = las("src/data/villa-areas.ts");
    expect(k).toContain("Urvalet bygger på områden med ägda småhus enligt SCB.");
    expect(k).not.toContain("med många ägda småhus");
  });
  it("C4 startsidan: 'Sanering via behörig saneringsfirma'", () => {
    expect(las("src/components/Services.tsx")).toContain('short: "Sanering via behörig saneringsfirma",');
    expect(alltext("/")).not.toContain("Sanering via behörig firma");
  });
});

describe("CV1: avståndet säger fågelvägen", () => {
  it("avståndsmallen i prerender (Edsbro; Täby är en säljsida) och alla tre varianterna i location-mall.ts", () => {
    expect(alltext("/taklaggare-edsbro")).toMatch(/Edsbro ligger cirka \d+ km fågelvägen från vår bas i Norrtälje/);
    const m = las("src/data/location-mall.ts");
    for (const v of ["ungefär ${km} km fågelvägen från ${ort}", "ungefär ${km} km fågelvägen från Norrtälje", "ungefär ${km} km fågelvägen till ${ort}"]) expect(m).toContain(v);
    expect(m).not.toMatch(/ungefär \$\{km\} km (från|till) /);
  });
  it("ingen ortssida säger 'N km från vår bas' eller 'ungefär N km från Norrtälje' utan 'fågelvägen' (utom orter under 5 km)", () => {
    const fel: string[] = [];
    for (const l of locations) {
      const c = prerenderContent(`/taklaggare-${l.slug}`);
      if (!c) continue;
      const t = alltext(`/taklaggare-${l.slug}`);
      if (/\d+ km (från vår bas|från Norrtälje|till [A-ZÅÄÖ])/.test(t) && !/fågelvägen/.test(t) && distanceFromBaseKm(l) >= 5) fel.push(l.slug);
    }
    expect(fel).toEqual([]);
  });
});

describe("'ofta' och 'oftast' i sakbeskrivningar (grind 408) och bygglovsguiden (Juristen)", () => {
  const blogg = las("src/data/blog-posts.ts");
  it("K1–K4 i bloggguiderna", () => {
    expect(blogg).toContain("Den ligger dold och byts inte för sig utan tillsammans med taket.");
    expect(blogg).toContain("Det är sådana tak man kan tänka på när man minns ett plåttak som smattrar.");
    expect(blogg).toContain("Varför plåttak kan användas som underlag: plåt är ett lätt material med jämn yta, och på bandtäckta och falsade tak kan fästena klämmas runt falsen");
    expect(blogg).toContain("står valet mellan betongpannor och lertegel.");
    for (const borta of ["byts oftast inte för sig", "Det är oftast sådana tak", "plåttak ofta används", "valet oftast mellan"]) expect(blogg).not.toContain(borta);
  });
  it("K6/K7 (takproblem) och K8 (papptak)", () => {
    expect(las("src/data/problems.ts")).toContain("svarta fläckar på pannorna kan vara alger och annan påväxt.");
    expect(alltext("/takproblem")).not.toContain("är oftast alger");
    expect(las("src/data/materials.ts")).toContain("på ett fast underlag, till exempel råspont, i våder");
  });
  it("K5: bygglovsguiden har Juristens korta svar och mening om vilka hus texten gäller, ordagrant, och säger inte 'oftast inte'", () => {
    const g = prerenderContent("/blogg/bygglov-byta-tak");
    expect(blogg).toContain("Kort svar: för en villa eller ett annat en- eller tvåbostadshus krävs normalt inget bygglov för att byta takmaterial. Undantag är byggnader som är särskilt kulturhistoriskt värdefulla och områden där detaljplanen kräver lov. Fråga kommunen om du är osäker.");
    expect(blogg).toContain("Texten gäller villor och andra en- och tvåbostadshus, och fritidshus. För radhus, kedjehus och flerbostadshus kan andra regler gälla.");
    expect(blogg).not.toContain("oftast inte, men det finns undantag");
    expect(blogg).not.toContain("alltså villor, radhus och fritidshus");
    if (g) expect(JSON.stringify(g)).not.toContain("oftast inte");
  });
});
