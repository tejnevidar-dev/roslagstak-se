/**
 * Säljsidorna (src/data/saljsidor.ts): de åtta ägarsidorna byggda efter Innehålls utkast. Testet vaktar att texten följer regel 5 (belagda påståenden), att priserna kommer ur prices.ts,
 * att J1 och MATAKI-långformen står en gång, att React och serverns HTML läser samma data, och att mallavsnitten är avstängda där säljsidan har egna.
 */
import { describe, expect, it } from "vitest";
import { locations } from "@/data/locations";
import { ortPrep } from "@/data/ort-prep";
import { belopp, PRICE_FACTORS_TEXT, ROT_FORBEHALL } from "@/data/prices";
import { projectTexts } from "@/data/project-texts";
import { slimFor } from "@/data/location-slim";
import { LEAD_FORM_SUBTITLE } from "@/data/landing-text";
import { stripInlineMd } from "@/lib/inline-md";
import { SALJSIDA_FORMULAR_TITEL, SALJSIDA_GARANTI, SALJSIDA_SLUGS, saljsidaFor, type SaljBlock } from "@/data/saljsidor";
import { prerenderContent } from "../../scripts/prerender-content";

const SLUGS = ["norrtalje", "taby", "akersberga", "vallentuna", "danderyd", "vaxholm", "lidingo", "stockholm", "sollentuna", "nacka", "huddinge", "rimbo", "hallstavik"]; // kärnan (fas 2) och nivå 2 (fas 3)

const blockText = (b: SaljBlock): string[] => {
  switch (b.typ) {
    case "p": return [b.text];
    case "ol":
    case "ul": return b.rader;
    case "tabell": return [...b.rubriker, ...b.rader.flat()];
    case "kalla": return [`Källa: ${b.titel}${b.datum ? ` (${b.datum})` : ""}`];
  }
};
const allText = (slug: string): string => {
  const s = saljsidaFor(slug)!;
  return [...s.topp, s.kontakt, ...s.sektioner.flatMap((x) => [x.rubrik, ...x.block.flatMap(blockText)])].join("\n");
};

describe("säljsidor: vilka sidor och vilken text", () => {
  it("tretton säljsidor (åtta ägarsidor och fem i nivå 2), och prepositionen och namnet stämmer med orten", () => {
    expect(SALJSIDA_SLUGS.sort()).toEqual([...SLUGS].sort());
    for (const slug of SLUGS) {
      const loc = locations.find((l) => l.slug === slug)!;
      const s = saljsidaFor(slug)!;
      expect(s.namn, slug).toBe(loc.name);
      expect(s.prep, slug).toBe(ortPrep(loc));
    }
    expect(saljsidaFor("edsbro")).toBeNull();
  });

  it("sektionerna kommer i byggordningens ordning (utan avsnitt 4), och husen kommer sist", () => {
    for (const slug of SLUGS) {
      const ids = saljsidaFor(slug)!.sektioner.map((s) => s.id);
      // E1 (seo-experiment-logg.md): på Norrtäljesidan kommer jobben först, övriga (bl.a. kontrollen Vallentuna) har byggordningen kvar
      const ordning = slug === "norrtalje"
        ? ["jobb", "tjanster", "sa-gar-det-till", "pris", "garanti", "hus-bygglov"]
        : ["tjanster", "sa-gar-det-till", "pris", "garanti", "jobb", "hus-bygglov"];
      expect(ids, slug).toEqual(ordning);
    }
  });

  it("E1: Grisslehamn och Singö står först i Norrtäljesidans jobbtabell, Blidö sist", () => {
    const tabell = saljsidaFor("norrtalje")!.sektioner[0].block[0];
    if (tabell.typ !== "tabell") throw new Error("tabell saknas");
    expect(tabell.rader.map((r) => r[0].match(/\(\/projekt\/([^)]+)\)/)![1])).toEqual(["takbyte-grisslehamn", "takbyte-singo", "takrenovering-blido"]);
  });

  it.each(SLUGS)("%s: inga förbjudna ord eller påståenden (regel 5)", (slug) => {
    const t = allText(slug);
    for (const forbjudet of [/tätskiktsgaranti/i, /upp till 30 år/i, /certifierad/i, /UC\b/, /kollektivavtal/i, /Org\.?\s?nr/i, /VT6/, /\b(Vidar|Tejne|Herman)\b/, /Omdömen från våra kunder/, /\bmånga\b/i, /regelbundet/i]) {
      expect(t, `${slug}: ${forbjudet}`).not.toMatch(forbjudet);
    }
    // Vidar 2026-12-04: MATAKI-produktgarantin borttagen, "30 års" står inte längre på säljsidorna
    expect(t.match(/30 års/g)?.length ?? 0, slug).toBe(0);
    expect(t).not.toMatch(/produktgaranti|MATAKI/);
    // inget omdömesavsnitt i säljdelen (grindsvar 411, F3): bandet längst ned är sidans enda omdömesställe, och inga citat eller stjärnor (P1-1)
    expect(saljsidaFor(slug)!.sektioner.some((s) => s.id === "omdomen")).toBe(false);
    expect(t).not.toMatch(/Läs våra omdömen/);
  });

  it.each(SLUGS)("%s: garantilydelsen står en gång och ordagrant, J1 högst en gång", (slug) => {
    const t = allText(slug);
    expect(t.split(SALJSIDA_GARANTI).length - 1).toBe(1);
    expect(SALJSIDA_GARANTI).toBe(
      "Vi lämnar 20 års garanti på det arbete vi utför.",
    );
    const j1 = (t.match(/kompletta takbyten på Blidö/g) ?? []).length;
    expect(j1, slug).toBe(slug === "norrtalje" ? 0 : 1);
    // inga andra orter än Blidö, Singö och Grisslehamn i jobbavsnittet
    const jobb = saljsidaFor(slug)!.sektioner.find((s) => s.id === "jobb")!.block.flatMap(blockText).join(" ");
    expect(jobb).not.toMatch(/Täby|Åkersberga|Vallentuna|Danderyd|Vaxholm|Lidingö|Stockholm/);
    // skärgårdsformen på Vaxholm och Lidingö, med Grisslehamn bara där den ligger på fastlandet (grindsvar 391)
    if (slug === "vaxholm" || slug === "lidingo") expect(jobb).not.toContain("Grisslehamn");
    if (["taby", "akersberga", "vallentuna", "danderyd", "stockholm", "sollentuna", "nacka", "huddinge", "rimbo", "hallstavik"].includes(slug)) expect(jobb).toContain("i Grisslehamn");
  });
});

describe("säljsidor: priser och ROT", () => {
  it.each(SLUGS)("%s: beloppen kommer ur prices.ts och juristens ROT-lydelse står i samma stycke som priset", (slug) => {
    const pris = saljsidaFor(slug)!.sektioner.find((s) => s.id === "pris")!;
    const forsta = (pris.block[0] as { text: string }).text;
    // lertegel = pannplåt i prislistan: texten slår ihop dem och måste därför få stå (betong och TP20 skiljer sig sedan 2026-12-04)
    expect(belopp("Lertegeltak")).toBe(belopp("Pannplåttak"));
    expect(forsta).toContain("betongpannor från 1 300 kr/m², TP20-plåt från 1 400 kr/m², lertegel och pannplåt från 1 500 kr/m², dubbelfalsat plåttak från 2 000 kr/m²");
    // hängrännorna i samma stycke som de andra priserna, före ROT-förbehållet (R2), som står i samma stycke
    expect(forsta).toContain(`dubbelfalsat plåttak från 2 000 kr/m². Hängrännor med stuprör, komplett: från 23 000 kr. ${ROT_FORBEHALL}`);
    expect(forsta.indexOf("Som riktpris")).toBe(0);
    expect(forsta.split(ROT_FORBEHALL).length - 1).toBe(1);
    const s = saljsidaFor(slug)!;
    const texter = pris.block.map((b) => (b as { text: string }).text);
    expect(texter[1]).toBe(PRICE_FACTORS_TEXT);
    expect(texter[2]).toBe("Alla riktpriser finns på [prissidan](/priser).");
    expect(texter[3]).toBe(`Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden för takbyte och takrenovering ${s.prep} ${s.namn}, högst 50 000 kr per person och år, om du äger bostaden och har utrymme kvar. Hur stort avdraget blir avgör Skatteverket.`);
  });
});

describe("säljsidor: jobben i Norrtälje kommun", () => {
  it("tabellens rader stämmer med project-texts.ts (period och yta) och länkar till projektsidorna", () => {
    const tabell = saljsidaFor("norrtalje")!.sektioner.find((s) => s.id === "jobb")!.block[0];
    if (tabell.typ !== "tabell") throw new Error("tabell saknas");
    expect(tabell.rader).toHaveLength(3);
    for (const rad of tabell.rader) {
      const slug = rad[0].match(/\((\/projekt\/[^)]+)\)/)![1].replace("/projekt/", "");
      const p = projectTexts.find((x) => x.slug === slug)!;
      expect(rad[0], slug).toContain(`[${p.title}]`);
      expect(rad[3], slug).toBe(p.period);
      expect(rad[4], slug).toBe(p.area);
    }
  });
});

describe("säljsidor: serverns HTML följer samma data", () => {
  it.each(SLUGS)("%s: ingress, formulär och alla avsnitt står i den statiska sidan i samma ordning", (slug) => {
    const s = saljsidaFor(slug)!;
    const sida = prerenderContent(`/taklaggare-${slug}`)!;
    expect(sida.intro).toBe(s.topp[0]);
    const p = sida.paragraphs;
    // formulärets rubrik och undertext, och telefonraden
    expect(p).toContain(SALJSIDA_FORMULAR_TITEL);
    expect(p).toContain(LEAD_FORM_SUBTITLE);
    expect(p).toContain(s.kontakt);
    let pos = p.indexOf(s.topp[1]);
    expect(pos, "andra stycket i toppen").toBeGreaterThanOrEqual(0);
    for (const sek of s.sektioner) {
      const i = p.indexOf(sek.rubrik, pos);
      expect(i, `${slug}: ${sek.rubrik}`).toBeGreaterThan(pos);
      expect(sida.headingAt[i], `${slug}: ${sek.rubrik}`).toBe(2);
      let j = i;
      for (const t of sek.block.flatMap(blockText).map(stripInlineMd)) {
        const k = p.indexOf(t, j);
        expect(k, `${slug}: ${t.slice(0, 50)}`).toBeGreaterThanOrEqual(j);
        j = k;
      }
      pos = i;
    }
  });

  it.each(SLUGS)("%s: mallavsnitten och sidans tidigare löpande text är borta ur den statiska sidan", (slug) => {
    const sida = prerenderContent(`/taklaggare-${slug}`)!;
    const loc = locations.find((l) => l.slug === slug)!;
    const text = sida.paragraphs.join("\n");
    expect(text).not.toContain(loc.longDescription.slice(0, 80));
    expect(text).not.toMatch(/så arbetar vi/);
    expect(slimFor(slug).utanPris).toBe(true);
    expect(slimFor(slug).utanTaktjanster).toBe(true);
  });

  it("en ort utan säljsida är oförändrad", () => {
    const sida = prerenderContent("/taklaggare-edsbro")!;
    expect(sida.paragraphs.join("\n")).toMatch(/så arbetar vi/);
    expect(sida.paragraphs).not.toContain(SALJSIDA_FORMULAR_TITEL);
  });
});

describe("säljsidor: rättelserna i grindsvar 411", () => {
  it.each(SLUGS)("%s (F1): frågorna om pris, garanti, ROT och bokning är borta ur listan och ur FAQPage, så garantin, R2 och ROT-lydelsen står en gång", (slug) => {
    const sida = prerenderContent(`/taklaggare-${slug}`)!;
    const fragor = (sida.jsonLd as { mainEntity?: { name: string }[] }[]).flatMap((n) => n.mainEntity ?? []).map((q) => q.name);
    expect(fragor.length).toBeGreaterThan(0);
    expect(fragor.some((q) => /Vad kostar ett takbyte|Erbjuder ni garanti|ROT-avdrag för takbyte|Hur bokar jag en kostnadsfri takkontroll/.test(q)), slug).toBe(false);
    const text = [sida.intro, ...sida.paragraphs].join("\n");
    expect(text.split("Vi lämnar 20 års garanti på det arbete vi utför.").length - 1, "G1").toBe(1);
    expect(text.split(ROT_FORBEHALL).length - 1, "R2").toBe(1);
    expect(text.split("om du äger bostaden och har utrymme kvar. Hur stort avdraget blir avgör Skatteverket.").length - 1, "ROT").toBe(1);
  });

  it("F2: /takomlaggning-<ort> länkas inte från Täby, Åkersberga, Vallentuna, Danderyd och Lidingö (p16), men /takbyte-<ort> länkas", () => {
    for (const slug of ["taby", "akersberga", "vallentuna", "danderyd", "lidingo", "sollentuna", "nacka", "huddinge", "rimbo", "hallstavik"]) {
      const href = prerenderContent(`/taklaggare-${slug}`)!.links.map((l) => l.href);
      expect(href, slug).not.toContain(`/takomlaggning-${slug}`);
      expect(href, slug).toContain(`/takbyte-${slug}`);
    }
  });

  it("F3: inget omdömesavsnitt i säljdelen, men bandet Omdömen på Google längst ned står kvar", () => {
    for (const slug of SLUGS) {
      const p = prerenderContent(`/taklaggare-${slug}`)!.paragraphs;
      expect(p, slug).not.toContain("Läs våra omdömen på Google");
      expect(p, slug).toContain("Omdömen på Google");
    }
  });
});

describe("säljsidor: länkraden Orter i <kommun> och länkblockets ingress", () => {
  it("Norrtälje, Täby, Sollentuna och Nacka har länkraden, med bara ortsnamn, i serverns HTML (text och länkar) och de andra nio har ingen", () => {
    for (const slug of SLUGS) {
      const s = saljsidaFor(slug)!;
      const sida = prerenderContent(`/taklaggare-${slug}`)!;
      if (!["norrtalje", "taby", "sollentuna", "nacka"].includes(slug)) { expect(s.lankrad, slug).toBeNull(); continue; }
      const rad = s.lankrad!;
      expect(rad.rubrik).toBe(`Orter i ${s.namn} kommun`);
      expect(sida.paragraphs, slug).toContain(`${rad.rubrik}: ${rad.lankar.map((l) => l.label).join(", ")}.`);
      const href = sida.links.map((l) => l.href);
      for (const l of rad.lankar) expect(href, `${slug}: ${l.href}`).toContain(l.href);
    }
    const norr = saljsidaFor("norrtalje")!.lankrad!.lankar.map((l) => l.href);
    for (const h of ["/taklaggare-rimbo", "/taklaggare-radmanso", "/taklaggare-hallstavik"]) expect(norr).toContain(h);
    expect(saljsidaFor("taby")!.lankrad!.lankar.map((l) => l.href)).toEqual(["/taklaggare-taby-kyrkby"]);
  });

  it("N1: LocationPage räknar inte upp takomläggning i länkblockets ingress på p16-orterna", async () => {
    const { readFileSync } = await import("node:fs");
    const k = readFileSync("src/pages/LocationPage.tsx", "utf8");
    expect(k).toContain(`SALJSIDA_UTAN_TAKOMLAGGNINGSLANK.includes(location.slug) && c.serviceSlug === "takomlaggning"`);
  });
});
