/**
 * Fas 3, punkt 3 (Innehålls guider-fas3-2026-11-03.md, grind 415): guidernas korta svar. Fyra guider har ett nytt "Kort svar." först (före ingressen), och /blogg/kostnad-takbyte-2026 har hela R2 i första stycket.
 * Priserna kommer ur prices.ts och R2 ur ROT_FORBEHALL (grind 398), inte hårdkodat. Serverns HTML har samma första stycke.
 */
import { describe, expect, it } from "vitest";
import { blogPosts } from "@/data/blog-posts";
import { ROT_FORBEHALL, beloppLopande } from "@/data/prices";
import { stripInlineMd } from "@/lib/inline-md";
import { prerenderContent } from "../../scripts/prerender-content";

const post = (slug: string) => blogPosts.find((p) => p.slug === slug)!;
const KORT = ["betongpannor-eller-lertegel", "rot-avdrag-takbyte", "hur-lange-haller-tak", "tecken-byta-tak"];

describe("guidernas korta svar", () => {
  it.each(KORT)("%s: 'Kort svar.' är första stycket, före ingressen", (slug) => {
    expect(post(slug).content[0].startsWith("**Kort svar.** ")).toBe(true);
    expect(post(slug).content.filter((c) => c.startsWith("**Kort svar.**")).length).toBe(1);
  });

  it.each(KORT)("%s: inga förbjudna ord i det korta svaret", (slug) => {
    expect(post(slug).content[0]).not.toMatch(/\b(alltid|många|ofta|oftast|certifierad|behörig|tätskiktsgaranti)\b/i);
  });

  it("betongpannor-eller-lertegel: priserna ur prices.ts och R2 ordagrant, en gång, i samma stycke", () => {
    const k = post("betongpannor-eller-lertegel").content[0];
    expect(k).toContain(`betongpannor ${beloppLopande("Betongpannetak")}, lertegel ${beloppLopande("Lertegeltak")}.`);
    expect(k).toContain("betongpannor från 1 200 kr/m², lertegel från 1 300 kr/m².");
    expect(k.split(ROT_FORBEHALL).length - 1).toBe(1);
  });

  it("rot-avdrag-takbyte: Juristens lydelse, villkoren som R2 och inga framräknade belopp", () => {
    const k = post("rot-avdrag-takbyte").content[0];
    expect(k).toContain("Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden för takbyte och takrenovering, och avdraget dras direkt på fakturan. Hur stort avdraget blir avgör Skatteverket.");
    expect(k.split(ROT_FORBEHALL).length - 1).toBe(1);
    expect(k).not.toContain("om du äger bostaden och har utrymme kvar");
  });

  it("hur-lange-haller-tak: version 398", () => {
    expect(post("hur-lange-haller-tak").content[0]).toBe("**Kort svar.** Två tak som lades samma år kan vara i helt olika skick. Hur just ditt tak mår går bara att se på taket. Det gör en takkontroll.");
  });

  it("kostnad-takbyte-2026: hela R2 i första stycket (grind 398), och 'Priset förutsätter fullt ROT-avdrag.' är borta därifrån", () => {
    const f = post("kostnad-takbyte-2026").content[0];
    expect(f.startsWith("Det korta svaret: från 1 200 kr per kvadratmeter efter ROT-avdrag, inkl. moms, för betongpannor och TP20-plåt. ")).toBe(true);
    expect(f.split(ROT_FORBEHALL).length - 1).toBe(1);
    expect(f).not.toContain("Priset förutsätter fullt ROT-avdrag.");
    expect(f).toContain(" Det längre svaret: ");
  });

  it.each([...KORT, "kostnad-takbyte-2026"])("%s: serverns HTML har samma första stycke", (slug) => {
    const sida = prerenderContent(`/blogg/${slug}`)!;
    const forsta = stripInlineMd(post(slug).content[0]);
    expect([sida.intro, ...sida.paragraphs]).toContain(forsta);
  });
});
