import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router-dom";
import { describe, expect, it, vi } from "vitest";

/**
 * Paritet för startsidans hero och tjänstelista (R4): samma text i React-komponenterna (Hero, Services) och i den förrenderade, statiska HTML:en (scripts/prerender-content.ts). Texten kommer ur
 * src/data/home-sections.ts och services-arrayen i Services.tsx. Testet kontrollerar att varje sträng finns i bådadera,
 * och att rubrikerna har samma nivå och ordning som på sidan. (Förädling 2026-12-03: TrustBar och QuickAccess är borttagna.)
 */
vi.mock("@/components/GoogleReviews", () => ({ default: () => null }));

import Hero from "@/components/Hero";
import Services, { services } from "@/components/Services";
import { HOME_HERO, HOME_SERVICES_INTRO, homeHeroAreasText } from "@/data/home-sections";
import { HOME_REFERENS } from "@/data/home-referens";
import { prerenderContent } from "../../scripts/prerender-content";

const norm = (t: string) => t.replace(/\s+/g, " ").trim();
const renderText = (el: ReturnType<typeof createElement>): string => {
  const html = renderToStaticMarkup(createElement(MemoryRouter, null, el));
  const doc = new DOMParser().parseFromString(`<body>${html}</body>`, "text/html");
  doc.querySelectorAll("script, style, noscript").forEach((n) => n.remove());
  const out: string[] = [];
  const walk = (node: Node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const t = norm(node.textContent ?? "");
      if (t) out.push(t);
    } else node.childNodes.forEach(walk);
  };
  walk(doc.body);
  return out.join(" \n ");
};

const page = prerenderContent("/")!;
const staticParas = page.paragraphs.map(norm);

describe("startsidans sektioner: statisk HTML = React", () => {
  const sektioner: { namn: string; react: () => string; strangar: string[] }[] = [
    {
      namn: "Hero",
      react: () => renderText(createElement(Hero)),
      strangar: [HOME_HERO.text, HOME_HERO.ledordRubrik, ...HOME_HERO.ledord.flatMap((l) => [l.ord, l.text]), `${homeHeroAreasText()} ${HOME_HERO.areasLink}`],
    },
    {
      namn: "Services",
      react: () => renderText(createElement(Services)),
      strangar: [
        HOME_SERVICES_INTRO.heading,
        HOME_SERVICES_INTRO.text,
        ...services.filter((s) => !s.hideOnHome).flatMap((s) => [s.title, s.homeText ?? s.description]),
      ],
    },
  ];

  for (const s of sektioner) {
    it(`${s.namn}: varje sträng finns i React och i statisk HTML`, () => {
      const reactText = norm(s.react().replace(/ \n /g, " "));
      const reactFlat = s.react();
      const saknasReact = s.strangar.filter((t) => !reactText.includes(norm(t)) && !reactFlat.includes(norm(t)));
      expect(saknasReact, `${s.namn}: text som saknas i React-komponenten`).toEqual([]);
      const saknasStatiskt = s.strangar.filter((t) => !staticParas.includes(norm(t)));
      expect(saknasStatiskt, `${s.namn}: text som saknas i den statiska HTML:en`).toEqual([]);
    });
  }

  it("rubrikerna i den statiska HTML:en har samma nivå som på sidan", () => {
    const h = (text: string) => {
      const i = staticParas.indexOf(norm(text));
      return i >= 0 ? page.headingAt?.[i] : undefined;
    };
    expect(h(HOME_SERVICES_INTRO.heading)).toBe(2);
    for (const s of services.filter((x) => !x.hideOnHome)) expect(h(s.title), s.title).toBe(3);
  });

  it("sektionerna ligger i samma ordning som på sidan: hero, referensjobb, tjänster", () => {
    const pos = (t: string) => staticParas.indexOf(norm(t));
    const ordning = [HOME_HERO.text, HOME_HERO.ledord[0].text, HOME_REFERENS.heading, HOME_SERVICES_INTRO.heading].map(pos);
    expect(ordning.every((p) => p >= 0)).toBe(true);
    expect([...ordning].sort((a, b) => a - b)).toEqual(ordning);
  });
});
