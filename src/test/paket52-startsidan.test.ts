/**
 * Paket 52 (startsidan; byggs, släpps inte): huvudrubriken, 1.1, 1.2, 1.3, 2.1, 2.3, S3 (serverns HTML och React säger samma sak), Li3, Li4, Bi5 och slutradens svarstid.
 */
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { prerenderContent } from "../../scripts/prerender-content";
import { HOME_ABOUT_CAPTION, HOME_ABOUT_P1 } from "@/data/home-about";
import { HOME_AREA_INTRO, HOME_AREA_SEO_PARAGRAPHS, homeAreaIntroText } from "@/data/home-area";
import { HOME_GUIDES } from "@/data/home-guides";
import { HOME_HERO } from "@/data/home-sections";

const kalla = (f: string) => readFileSync(f, "utf8");

describe("paket 52: startsidan", () => {
  it("S3: serverns H1 och React-H1 är samma, 'Takläggare i Storstockholm och Roslagen — takbyte & takrenovering' (Vidar 2026-12-04: Storstockholm och Roslagen)", () => {
    expect(prerenderContent("/")!.h1).toBe("Takläggare i Storstockholm och Roslagen — takbyte & takrenovering");
    const h = kalla("src/components/Hero.tsx");
    expect(h).toContain("Takläggare i Storstockholm och Roslagen — takbyte & takrenovering");
    expect(h).not.toContain("i decennier framöver");
  });
  it("1.1: ingressen säger Storstockholm och Roslagen, utan plåtarbeten, taktvätt och hela (Vidar 2026-12-04: Storstockholm och Roslagen)", () => {
    const i = prerenderContent("/")!.intro;
    expect(i).toBe("RoslagsTak är en takfirma och takläggare i Storstockholm och Roslagen. Vi utför takbyte, takomläggning, takrenovering, takreparation och hängrännor. Vi lämnar 20 års utförandegaranti på det arbete vi utför.");
  });
  it("1.2 och 1.3: Storstockholm-stycket och 'innehåller allt'-stycket", () => {
    const t = prerenderContent("/")!.paragraphs.map((p) => (typeof p === "string" ? p : "")).join("\n");
    expect(t).toContain("Vi tar uppdrag i Storstockholm och Roslagen, från Täby, Danderyd och Sollentuna i norr till Nacka, Huddinge och Södertälje i söder. Du får ett fast pris i offerten och en kontaktperson genom hela processen.");
    expect(t).toContain("Vad som ingår står i offerten. Ett komplett takbyte omfattar normalt nytt underlag, ny läkt, nytt ytmaterial och nya plåtdetaljer, och byggställning ingår. Du får en kontaktperson hela vägen, från takkontroll till färdigt tak.");
    for (const borta of ["Sedan 2026", "innehåller allt", "Samma fasta priser", "hela Storstockholm"]) expect(t, borta).not.toContain(borta);
    // Vidar 2026-12-03 beslut 4: slutgenomgång är standard vid takbyten. Juristens garantisvar (FAQ) räknar garantin "från slutgenomgången";
    // i övriga stycken på startsidan står ordet fortfarande inte.
    const utanGarantisvar = t.split("\n").filter((p) => !p.includes("utförandegaranti på det arbete vi utför")).join("\n");
    expect(utanGarantisvar).not.toContain("slutgenomgång");
    expect(t).toContain("Vi svarar inom 24 timmar. Ring");
  });
  it("2.1: områdestexterna utan utförda jobb på orter där vi inte har gjort några, utan Finnhamn och utan 'hela'", () => {
    const t = HOME_AREA_SEO_PARAGRAPHS.join("\n") + homeAreaIntroText(7);
    for (const borta of ["takbyte på Blidö", "takrenovering på Ljusterö", "plåttak på Yxlan", "bandtäckning i Danderyd", "plåttak i Bromma", "alla typer av takarbeten", "Finnhamn", "hela Storstockholm", "plåtarbeten", "ö utan bro", "återkopplar"]) expect(t, borta).not.toContain(borta);
    // Förädling 2026-12-03: stycket omskrivet utan retorisk fråga; samma sökord (fetstil), samma länkar och samma tre utförda orter
    expect(HOME_AREA_SEO_PARAGRAPHS[0]).toBe("Vi är **takläggare i Storstockholm och Roslagen**: [takläggare i Stockholm](/taklaggare-stockholm), i Täby och på Lidingö, och i Roslagen från Vaxholm till Norrtälje. Vi har gjort kompletta takbyten på Blidö, på Singö och i Grisslehamn.");
    expect(HOME_AREA_SEO_PARAGRAPHS[HOME_AREA_SEO_PARAGRAPHS.length - 1]).toContain("Söker du [takbyte i Stockholm](/takbyte-stockholm), [takomläggning i Norrtälje](/takomlaggning-norrtalje), **takbyte i Roslagen** eller **takrenovering på Väddö** börjar vi med en takkontroll på plats.");
    // sats efter stoppet (grind 397): J1 högst en gång per sida, så andra meningen i ingressen är struken (långformen står i första områdesstycket)
    expect(homeAreaIntroText(7)).toBe("Vi utför takbyte, takomläggning och takrenovering och tar uppdrag i 7 områden i Storstockholm och Roslagen.");
  });
  it("2.3: hero-texten, om-oss-texten och sektionstexten", () => {
    expect(HOME_HERO.text).toContain("i bostadsrättsföreningar i Storstockholm och Roslagen.");
    expect(HOME_HERO.text).not.toMatch(/företag|hela (Roslagen|Storstockholm)|bas i Norrtälje/);
    expect(HOME_HERO.areas[0]).toBe("Stockholm");
    // Vidar 2026-12-03 punkt 13/14: AMA påstås inte generellt, verifierbar formulering i stället
    expect(HOME_ABOUT_P1).toContain("Vi lägger taken fackmässigt enligt tillverkarnas monteringsanvisningar, och du får ett fast pris i offerten.");
    expect(HOME_ABOUT_P1).not.toContain("AMA");
    expect(HOME_ABOUT_P1).not.toMatch(/alltid|plåtarbeten/);
    expect(kalla("src/data/home-sections.ts")).not.toContain("svenskt klimat");
    expect(HOME_HERO.ledord.map((l) => l.text).join("|")).toContain("Svar inom 24 timmar");
    expect(HOME_HERO.ledord.map((l) => l.text).join("|")).not.toMatch(/24 ?h\b/);
  });
  it("St1, St3, St5: guideblocket utan dekorbild och etikett, \"tar uppdrag i\", snabbvalen borta", () => {
    // Förädling 2026-12-03: 3D-bilden (dekor, inget riktigt jobb) och "Mest läst" är borttagna ur guideblocket
    expect(kalla("src/components/GuidesTeaser.tsx")).not.toMatch(/3D-visualisering|Mest läst/);
    const t = HOME_AREA_SEO_PARAGRAPHS.join("\n");
    expect(t).toContain("Längs kusten tar vi uppdrag i Spillersboda, Bergshamra och Svartnö");
    expect(t).toContain("Stockholm stad med Södermalm");
    expect(t).not.toMatch(/arbetar vi i/);
    expect(kalla("src/data/home-sections.ts")).not.toContain("Taktvätt, behandling");
  });
  it("Li3, Li4, Bi5 (förädling 2026-12-03): rubrikerna beskriver innehållet och bildtexten anger plats, tid och material", () => {
    expect(HOME_AREA_INTRO.heading).toBe("Områden vi arbetar i");
    expect(HOME_GUIDES.heading).toBe("Guider om tak");
    // Om-fotot är bytt till Grisslehamn (Blidö-fotot står redan bland referensjobben på startsidan).
    expect(HOME_ABOUT_CAPTION.text).toBe("Grisslehamn, september 2026. Svarta betongpannor från Benders.");
  });
});
