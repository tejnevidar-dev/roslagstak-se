/**
 * Post-build prerender of head tags AND the important page text.
 *
 * The app is a client-rendered SPA, so <link rel="canonical"> and
 * <meta name="robots"> from SEOHead (react-helmet-async) only exist after JS
 * runs. This script writes one static HTML file per route (dist/<path>/index.html)
 * with those tags already present in the initial HTML, so crawlers that do not
 * execute JS still get the correct canonical, robots and og:url.
 *
 * It also injects the route's H1, intro, body paragraphs and key internal links
 * into <div id="root"> (see scripts/prerender-content.ts). React clears #root
 * when it mounts, so the app then renders the same content — the prerendered
 * text is identical to what visitors see.
 *
 * Route list comes from public/sitemap.xml (single source of truth) plus the
 * noindex routes that are deliberately kept out of the sitemap.
 */
import { readFileSync, writeFileSync, mkdirSync, existsSync, rmSync, readdirSync, copyFileSync } from "fs";
import { resolve, dirname } from "path";
import { tmpdir } from "os";
import { build as esbuild } from "esbuild";
import postcss from "postcss";
import { pathToFileURL } from "url";

const SITE_URL = "https://roslagstak.se";
const dist = resolve("dist");
const templatePath = resolve(dist, "index.html");

if (!existsSync(templatePath)) {
  console.log("[static-heads] no dist/index.html — skipping");
  process.exit(0);
}

const template = readFileSync(templatePath, "utf8");
const sitemap = readFileSync(resolve("public/sitemap.xml"), "utf8");

/* Compile the TS content model to JS so this plain .mjs script can import it.
   esbuild ships with Vite, so no extra dependency is needed. */
const bundlePath = resolve(tmpdir(), `prerender-content-${process.pid}.mjs`);
await esbuild({
  entryPoints: [resolve("scripts/prerender-content.ts")],
  outfile: bundlePath,
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node18",
  alias: { "@": resolve("src") },
  logLevel: "silent",
});
const {
  prerenderContent,
  styckenMedLankar,
  noindexPageMeta,
  noindexPageBody,
  HERO_STYLES,
  thinComboPaths,
  avindexeradePaths,
  brfNoindexPaths,
  buildOrganizationNode,
  buildWebSiteNode,
  buildWebPageNode,
  buildBreadcrumbNode,
  buildLocalBusinessSchema,
  serviceSchemaFor,
  buildLocalBusinessLeanSchema,
  resolveMeta,
  fitTitle,
  fitDescription,
  withSuffix,
} = await import(pathToFileURL(bundlePath).href);

/* Cookie-bannerns text och localStorage-nyckel kompileras från samma källfiler som
   CookieBanner.tsx/consent.ts använder (#1ag, Lighthouse-fyndet: bannertexten var sidans LCP-
   element och syntes först efter JS). Enda källan, aldrig en handkopierad andra text. */
const consentBundlePath = resolve(tmpdir(), `consent-${process.pid}.mjs`);
await esbuild({
  entryPoints: [resolve("src/lib/cookie-banner-content.ts")],
  outfile: consentBundlePath,
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node18",
  logLevel: "silent",
});
const { cookieBannerContent } = await import(pathToFileURL(consentBundlePath).href);

const storageKeyBundlePath = resolve(tmpdir(), `consent-key-${process.pid}.mjs`);
await esbuild({
  entryPoints: [resolve("src/lib/consent.ts")],
  outfile: storageKeyBundlePath,
  bundle: true,
  format: "esm",
  platform: "node",
  target: "node18",
  logLevel: "silent",
});
const { STORAGE_KEY } = await import(pathToFileURL(storageKeyBundlePath).href);

const INDEX_ROBOTS =
  "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1";
const NOINDEX_ROBOTS = "noindex, nofollow";

const noindexRoutes = [
  "/admin", "/admin/login", "/admin/seo",
  "/boka-takkontroll",
  "/impressum",
  ...["taby", "norrtalje", "vallentuna", "akersberga", "danderyd", "sollentuna", "rimbo", "hallstavik", "tyreso", "salem"].map((s) => `/offert/${s}`),
];

const routes = [
  ...[...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)]
    .map((m) => m[1].replace(SITE_URL, "") || "/")
    .map((path) => ({ path, robots: INDEX_ROBOTS })),
  ...noindexRoutes.map((path) => ({ path, robots: NOINDEX_ROBOTS })),
  ...thinComboPaths.map((path) => ({ path, robots: "noindex, follow" })),
  ...avindexeradePaths.map((path) => ({ path, robots: "noindex, follow" })),
  // Gren 179: BRF-ortssidorna när flaggan i src/data/avindexerade-brf.ts står på true (annars tom lista)
  ...brfNoindexPaths.map((path) => ({ path, robots: "noindex, follow" })),
];

/* Sidkomponenterna laddas lazy. Utan hint hämtas deras chunk först när huvudscriptet körts
   (en extra tur och retur). modulepreload i den statiska HTML:en hämtar den parallellt. */
const assetFiles = existsSync(resolve(dist, "assets")) ? readdirSync(resolve(dist, "assets")) : [];
const LANDING_STATIC = ["/takreparation", "/takkontroll", "/rot-avdrag", "/akut-lackage", "/hangrannor", "/platslagare", "/takbyte-var-2027"];
const COMBO_RE = /^\/(takbyte|takrenovering|takomlaggning|bandtackning|platttak|betongpannor|tegeltak|takmalning|taktvatt)-/;
const chunkPrefixFor = (path) => {
  if (path.startsWith("/offert/")) return "AdLandingPage-";
  if (LANDING_STATIC.includes(path)) return "ServiceLandingPage-";
  if (path.startsWith("/blogg/")) return "BlogPost-";
  if (path.startsWith("/taklaggare-")) return "LocationPage-";
  if (COMBO_RE.test(path)) return "ServiceLocationPage-";
  if (/^\/projekt\/[a-z0-9-]+$/.test(path)) return "ProjectPage-";
  if (path === "/projekt") return "ProjectsPage-";
  if (/^\/material\/[a-z0-9-]+$/.test(path)) return "MaterialPage-";
  if (path === "/tjanster/taktvatt") return "Taktvatt-";
  if (/^\/tjanster\/[a-z0-9-]+$/.test(path)) return "ServiceDetail-";
  if (/^\/takproblem\/[a-z0-9-]+$/.test(path)) return "ProblemPage-";
  if (/^\/omraden\/[a-z0-9-]+$/.test(path)) return "RegionPage-";
  if (path === "/priser") return "Prices-";
  if (path === "/brf") return "BrfPage-"; // gren 230 (P1-8): BRF-sidornas komponent förladdas som övriga sidtyper
  if (/^\/brf\/[a-z0-9-]+$/.test(path)) return "BrfLocationPage-";
  return null;
};
// Hero-bildens 480w AVIF (den som faktiskt visas på mobil, där LCP mäts) som statisk preload på
// startsidan — Helmet-versionen i Index.tsx hinner inte köras innan webbläsarens preload-scanner
// redan passerat <head> (#1ag punkt 1-uppföljning, Marknadschefen 2026-10-01).
const heroPoster480 = assetFiles.find((f) => f.startsWith("hero-drone-poster-480") && f.endsWith(".avif"));

/* Sidchunkens statiska beroenden (t.ex. blog-posts-*.js på /blogg/*, locations-*.js på ortssidorna) hämtas annars först
   när sidchunken har laddats och tolkats: en vattenfall som på mobil lägger flera sekunder före sidans första rendering.
   Vi läser sidchunkens import-rader och förladdar de som inte redan är med i huvudbunten. */
const MAIN_CHUNKS = /^(index|react-vendor|charts|motion-features)-/;
const depsOf = (file) => {
  try {
    const src = readFileSync(resolve(dist, "assets", file), "utf8");
    const found = new Set();
    for (const m of src.matchAll(/(?:from|import)\s*"\.\/([^"]+\.js)"/g)) if (!MAIN_CHUNKS.test(m[1])) found.add(m[1]);
    return [...found];
  } catch {
    return [];
  }
};
const preloadFor = (path) => {
  const prefix = chunkPrefixFor(path);
  const file = prefix && assetFiles.find((f) => f.startsWith(prefix) && f.endsWith(".js"));
  const hints = file
    ? [file, ...depsOf(file)].map((f) => `<link rel="modulepreload" crossorigin href="/assets/${f}" />`)
    : [];
  /* Gren 218 (revision C2): ortens och tjänst × ort-sidans egen datafil (orter/<slug>, combos/<nyckel>) hämtas annars först när sidkomponenten har körts
     (useOrt/useCombo väntar på den), en extra nätverksrunda med tom skärm. Filens namn är <stam>-<hash på 8 tecken>.js. Finns ingen fil för sidan (mallsidor) läggs ingen hint. */
  const dataStam = path.startsWith("/taklaggare-") ? path.slice("/taklaggare-".length) : COMBO_RE.test(path) ? path.slice(1) : null;
  const dataFil = dataStam && assetFiles.find((f) => f.startsWith(`${dataStam}-`) && f.endsWith(".js") && f.length === dataStam.length + 1 + 8 + 3);
  if (dataFil) hints.push(`<link rel="modulepreload" crossorigin href="/assets/${dataFil}" />`);
  /* Projektsidornas hero-bild (LCP): Reacts <picture> hinner inte börja hämta bilden förrän sidchunken har laddats och renderats
     (3+ s på mobil). Förladdningen i den statiska <head> startar hämtningen samtidigt som huvudscriptet. Samma srcset och sizes
     som ProjectPage.tsx, så att webbläsaren väljer samma fil. */
  const projMatch = path.match(/^\/projekt\/(?:takbyte-|takrenovering-)([a-z]+)$/);
  if (projMatch) {
    const variants = assetFiles
      .filter((f) => f.startsWith(`project-${projMatch[1]}-hero-`) && f.endsWith(".avif"))
      .map((f) => ({ f, w: Number(f.match(/hero-(\d+)-/)?.[1]) }))
      .filter((v) => v.w)
      .sort((a, b) => a.w - b.w);
    if (variants.length) {
      const srcset = variants.map((v) => `/assets/${v.f} ${v.w}w`).join(", ");
      hints.push(`<link rel="preload" as="image" type="image/avif" imagesrcset="${srcset}" imagesizes="(min-width: 1024px) 896px, 100vw" fetchpriority="high" />`);
    }
  }
  if (path === "/" && heroPoster480) {
    hints.push(`<link rel="preload" as="image" type="image/avif" href="/assets/${heroPoster480}" />`);
  }
  return hints;
};

const headFor = (path, robots) => {
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  return [
    ...preloadFor(path),
    `<link rel="canonical" href="${url}" />`,
    `<meta name="robots" content="${robots}" />`,
    `<meta property="og:url" content="${url}" />`,
  ].join("\n    ");
};

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

/* Statisk kopia av CookieBanner.tsx (#1ag): samma Tailwind-klasser, struktur och id:n som
   komponenten, byggd av samma cookieBannerContent-källa. Visas i #root innan React hunnit
   montera (och ersätter CookieBanner.tsx's egen rendering helt, se kommentaren i
   CookieBanner.tsx om varför det inte blinkar). Döljs direkt av CSS:en i <head> om besökaren
   redan har ett sparat val — se STATIC_COOKIE_HEAD nedan. Classerna är medvetet dubblerade
   (css-klasser kan inte delas mellan en .tsx-fil och en byggsträng), men texten kan aldrig
   glida isär eftersom den kommer från samma modul — scripts/check-cookie-banner-sync.mjs
   verifierar ändå att de centrala strängarna faktiskt hamnade i den byggda HTML:en. */
const staticCookieBannerHtml = `<div id="static-cookie-banner" role="dialog" aria-labelledby="cookie-title" aria-describedby="cookie-text" class="fixed inset-x-3 bottom-3 z-[60] rounded-2xl border border-border bg-card p-5 shadow-[0_24px_60px_-20px_rgba(12,35,64,0.45)] md:inset-x-auto md:bottom-5 md:left-5 md:max-w-md">
      <p id="cookie-title" class="font-display text-lg text-foreground">${esc(cookieBannerContent.title)}</p>
      <p id="cookie-text" class="mt-2 text-[14px] leading-relaxed text-muted-foreground">${esc(cookieBannerContent.text)} <a href="${esc(cookieBannerContent.linkHref)}" class="font-medium text-primary underline underline-offset-4">${esc(cookieBannerContent.linkLabel)}</a></p>
      <div class="mt-4 flex flex-col gap-3">
        <button type="button" disabled class="w-full rounded-full bg-primary px-4 py-3 text-[14px] font-semibold text-primary-foreground transition-colors hover:bg-primary/90">${esc(cookieBannerContent.acceptAll)}</button>
        <div class="grid grid-cols-2 gap-3">
          <button type="button" disabled class="rounded-full border-2 border-primary/25 px-4 py-3 text-[14px] font-semibold text-foreground transition-colors hover:bg-secondary">${esc(cookieBannerContent.necessaryOnly)}</button>
          <button type="button" disabled class="rounded-full border-2 border-primary/25 px-4 py-3 text-[14px] font-semibold text-foreground transition-colors hover:bg-secondary">${esc(cookieBannerContent.analyticsOnly)}</button>
        </div>
      </div>
    </div>`;

/* CSS döljer den statiska kopian direkt (innan första paint) om ett sparat val redan finns, så
   att den aldrig syns i onödan eller krockar visuellt med CookieBanner.tsx när React monterar.
   Scriptet läser EXAKT samma localStorage-nyckel som consent.ts (STORAGE_KEY, importerad ovan). */
const STATIC_COOKIE_HEAD = `<style>html[data-consent="set"] #static-cookie-banner{display:none}</style>
    <script>(function(){try{if(window.localStorage.getItem(${JSON.stringify(STORAGE_KEY)})){document.documentElement.setAttribute("data-consent","set");}}catch(e){}})();</script>`;

/** JSON-LD-script (fas 2.19). "<" escapas så att texten aldrig kan stänga script-taggen. */
const ldScript = (node) =>
  `<script type="application/ld+json">${JSON.stringify(node).replace(/</g, "\\u003c")}</script>`;

/** Static markup for the route's important text, injected inside #root. */
const bodyFor = (path) => {
  const page = prerenderContent(path);
  if (!page) return "";
  const seen = new Set();
  const links = page.links.filter((l) => {
    if (seen.has(l.href)) return false;
    seen.add(l.href);
    return true;
  });
  const extraJsonLd = (page.jsonLd ?? [])
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`)
    .join("\n      ");
  const crumbs = page.breadcrumbs ?? [];
  const breadcrumbSchema = crumbs.length ? ldScript(buildBreadcrumbNode(crumbs)) : "";
  const breadcrumbNav = crumbs.length
    ? `<nav aria-label="Brödsmulor" style="font-size:0.875rem;color:#6b7280">${crumbs
        .map((c, i) => {
          const label = esc(c.visibleName ?? c.name);
          const isLast = i === crumbs.length - 1;
          return `${i > 0 ? " › " : ""}${isLast ? `<span>${label}</span>` : `<a href="${esc(c.path)}">${label}</a>`}`;
        })
        .join("")}</nav>`
    : "";
  const hero = page.hero ? HERO_STYLES[page.hero] : null;
  // Länkar i löpande text (page.inlineLinks): första stycket som innehåller länktexten får <a>, texten är oförändrad (styckenMedLankar, provad i paket79-testet).
  const styckeHtml = styckenMedLankar(page.paragraphs, page.inlineLinks, esc);
  return `<div id="prerendered-content" style="${hero ? "max-width:1280px;padding:96px 24px 48px" : "max-width:820px;padding:48px 20px"};margin:0 auto;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1f2937;line-height:1.65">
      ${breadcrumbSchema}
      ${extraJsonLd}
      ${breadcrumbNav}
      <p style="font-weight:600;color:#1a365d">RoslagsTak — takläggare i Roslagen · <a href="tel:+46701543639" style="color:inherit">070-154 36 39</a></p>
      <h1 style="${hero ? hero.h1 : "font-size:2rem;color:#1a365d;line-height:1.25"}">${esc(page.h1)}</h1>
      <p style="${hero ? hero.intro : "font-size:1.05rem"}">${esc(page.intro)}</p>
      ${page.paragraphs
        .map((p, i) => {
          const level = page.headingAt?.[i];
          // Rubriker (G1): samma h2/h3 som React-sidan. Avslutande kolon/punkt hör till meningsgrinden, inte rubriken.
          const img = page.images?.[i];
          const figure = img ? `<img src="${esc(img.src)}" alt="${esc(img.alt)}" width="${img.width}" height="${img.height}" ${img.eager ? 'fetchpriority="high"' : 'loading="lazy" fetchpriority="low"'} decoding="async" style="max-width:100%;height:auto" />` : "";
          return `${figure}${level ? `<h${level} style="color:#1a365d;line-height:1.3">${esc(p.replace(/[.:]$/, ""))}</h${level}>` : `<p>${styckeHtml[i]}</p>`}`;
        })
        .join("\n      ")}
      <nav aria-label="Sidlänkar"><ul>${links
        .map((l) => `<li><a href="${esc(l.href)}">${esc(l.label)}</a></li>`)
        .join("")}</ul></nav>
    </div>`;
};

/** Annonssidorna (noindex): bara rubrik och ingress, samma text som React visar (se noindexPageBody). */
const noindexBodyFor = (path) => {
  const page = noindexPageBody(path);
  if (!page) return "";
  const hero = HERO_STYLES[page.hero];
  return `<div id="prerendered-content" style="max-width:1280px;margin:0 auto;padding:96px 24px 48px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1f2937;line-height:1.65">
      <h1 style="${hero.h1}">${esc(page.h1)}</h1>
      <p style="${hero.intro}">${esc(page.intro)}</p>
      ${(page.paragraphs ?? [])
        .map((p, i) => {
          const level = page.headingAt?.[i];
          return level ? `<h${level} style="color:#1a365d;line-height:1.3">${esc(p.replace(/[.:]$/, ""))}</h${level}>` : `<p>${esc(p)}</p>`;
        })
        .join("\n      ")}
    </div>`;
};

// Strip the sitewide hreflang/canonical placeholders so no route ships two.
let stripped = template.replace(
  /\s*<link rel="alternate" hreflang="(?:sv|x-default)" href="[^"]*" \/>/g,
  "",
);
/* Fas 2.19: Organization, WebSite och WebPage ligger inte längre i index.html (där blev startsidans
   WebPage-nod kvar på VARJE sida). De byggs i stället här från lib/schema-graph.ts, med en egen
   WebPage per route. LocalBusiness (RoofingContractor) byggs ur lib/schema.ts i stället för den handkopia som låg i skalet. */
const GRAPH_TYPES = new Set(["Organization", "WebSite", "WebPage", "RoofingContractor"]);
stripped = stripped.replace(
  /[ \t]*<script type="application\/ld\+json">([\s\S]*?)<\/script>[ \t]*\r?\n?/g,
  (block, json) => {
    try {
      return GRAPH_TYPES.has(JSON.parse(json)["@type"]) ? "" : block;
    } catch {
      return block;
    }
  },
);

/* Prestanda: Vite lägger sin <script type="module"> och CSS-länk sist i <head>, efter flera KB
   metadata och JSON-LD-scheman. Webbläsarens preload-scanner måste tolka allt det först innan den
   hittar den renderingskritiska koden. Vi lägger därför tidiga preload-hintar för samma CSS- och
   JS-fil högst upp i <head> (rätt efter charset), så att hämtningen börjar direkt, utan att flytta
   eller ta bort själva Vite-taggarna längre ner. */
/* Bara Vites eget stilblad (/assets/...css): en extern typsnittslänk före det får inte väljas. */
const mainCss = stripped.match(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"/)?.[1];
const mainJs = stripped.match(/<script type="module"[^>]*src="([^"]+)"/)?.[1];
/* crossorigin måste matcha exakt det Vite-taggen längre ner har (annars räknar webbläsaren
   preload och den riktiga hämtningen som två olika förfrågningar och laddar filen två gånger). */
const earlyHints = [
  mainCss ? `<link rel="preload" as="style" crossorigin href="${mainCss}" />` : "",
  mainJs ? `<link rel="preload" as="script" crossorigin href="${mainJs}" />` : "",
]
  .filter(Boolean)
  .join("\n    ");
if (earlyHints) {
  stripped = stripped.replace(
    '<meta charset="UTF-8" />',
    `<meta charset="UTF-8" />\n    ${earlyHints}`,
  );
}
/* Kritisk CSS (paket 62): det fulla stilbladet (ca 100 kB) blockerar första målningen. Per sida läggs i stället de regler som sidans statiska HTML behöver inline
   (bas, variabler, typsnitt och de klasser kakrutan och texten använder), och hela stilbladet laddas utan att blockera (media=print, byts till all vid load).
   Reglerna väljs ur det byggda stilbladet: en regel tas med om någon av dess selektorer saknar klasser eller bara använder klasser som står i sidans HTML.
   React väntar på det fulla stilbladet innan första ritningen (src/main.tsx), så besökaren ser aldrig ostylad React-text. */
const cssFil = mainCss ? resolve(dist, "." + mainCss) : null;
const cssRot = cssFil && existsSync(cssFil) ? postcss.parse(readFileSync(cssFil, "utf8")) : null;
const klassIselektor = (sel) => [...sel.matchAll(/\.((?:\\.|[A-Za-z0-9_-])+)/g)].map((m) => m[1].replace(/\\(.)/g, "$1"));
const valjRegler = (noder, klasser) => {
  const ut = [];
  for (const n of noder) {
    if (n.type === "rule") {
      const behovs = n.selectors.some((s) => klassIselektor(s).every((k) => klasser.has(k)));
      if (behovs) ut.push(n.toString());
    } else if (n.type === "atrule" && n.name === "font-face") ut.push(n.toString());
    else if (n.type === "atrule" && (n.name === "media" || n.name === "supports") && n.nodes) {
      const inre = valjRegler(n.nodes, klasser);
      if (inre.length) ut.push(`@${n.name} ${n.params}{${inre.join("")}}`);
    }
  }
  return ut;
};
const kritiskCss = (html) => {
  if (!cssRot || !mainCss) return html;
  const kropp = html.slice(html.indexOf('<div id="root">'));
  const klasser = new Set([...kropp.matchAll(/class="([^"]*)"/g)].flatMap((m) => m[1].split(/\s+/).filter(Boolean)));
  const regler = valjRegler(cssRot.nodes, klasser).join("");
  const lank = html.match(/<link rel="stylesheet"([^>]*?)href="(\/assets\/[^"]+\.css)"([^>]*)\/?>/);
  if (!lank || lank[2] !== mainCss) return html;
  const lat = `<style data-kritisk-css>${regler}</style>
    <link rel="stylesheet"${lank[1]}href="${mainCss}"${lank[3]} media="print" onload="this.media='all'" data-css-lazy />
    <noscript><link rel="stylesheet"${lank[1]}href="${mainCss}"${lank[3]} /></noscript>`;
  return html.replace(lank[0], () => lat);
};
// Samtyckeskontrollen för cookie-bannern (#1ag) måste köras på VARJE sida, så den läggs i den
// delade mallen innan loopen, inte per route.
stripped = stripped.replace("<meta charset=\"UTF-8\" />", `<meta charset="UTF-8" />\n    ${STATIC_COOKIE_HEAD}`);

let written = 0;
let prerendered = 0;
for (const { path, robots } of routes) {
  const url = path === "/" ? `${SITE_URL}/` : `${SITE_URL}${path}`;
  let html = stripped.replace(
    "</head>",
    `  ${headFor(path, robots)}
    <link rel="alternate" hreflang="sv" href="${url}" />
    <link rel="alternate" hreflang="x-default" href="${url}" />
  </head>`,
  );

  /* Unique <title> and meta description per route, already in the static HTML.
     The SPA template ships the homepage title on every route — crawlers that
     do not execute JS would otherwise see 1 300+ identical titles. Mirrors
     SEOHead's rule of appending " | RoslagsTak" to short titles. */
  const page = robots === NOINDEX_ROBOTS ? null : prerenderContent(path);
  /* Noindex-sidor utan prerenderad text (annonssidorna) får ändå egen titel och beskrivning i den statiska HTML:en. */
  const headMeta = page ?? (robots === NOINDEX_ROBOTS ? noindexPageMeta(path) : null);
  /* SEO Command Center (S0): överstyrning av titel/beskrivning via SAMMA funktion som SEOHead (resolveMeta, samma
     beskärning och suffix). Utan överstyrning gäller exakt koden nedan som förut. */
  const ov = page ? resolveMeta(path, { title: page.title ?? "", description: page.description ?? "" }) : null;
  const overriddenTitle = ov?.titleOverridden ? withSuffix(fitTitle(ov.title)) : null;
  const overriddenDescription = ov?.descriptionOverridden ? fitDescription(ov.description) : null;
  if (overriddenTitle || headMeta?.title) {
    const fullTitle =
      overriddenTitle ??
      (headMeta.title.length > 47 || headMeta.title.includes("RoslagsTak")
        ? headMeta.title
        : `${headMeta.title} | RoslagsTak`);
    html = html.replace(/<title>[^<]*<\/title>/, `<title>${esc(fullTitle)}</title>`);
    html = html.replace(
      /<meta property="og:title" content="[^"]*" \/>/,
      `<meta property="og:title" content="${esc(fullTitle)}" />`,
    );
    html = html.replace(
      /<meta name="twitter:title" content="[^"]*" \/>/,
      `<meta name="twitter:title" content="${esc(fullTitle)}" />`,
    );
  }
  const finalDescription = overriddenDescription ?? headMeta?.description;
  if (finalDescription) {
    html = html.replace(
      /<meta name="description" content="[^"]*" \/>/,
      `<meta name="description" content="${esc(finalDescription)}" />`,
    );
    html = html.replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      `<meta property="og:description" content="${esc(finalDescription)}" />`,
    );
    html = html.replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      `<meta name="twitter:description" content="${esc(finalDescription)}" />`,
    );
  }
  if (page?.ogImage) {
    /* Sidspecifik delningsbild (projektfoto/materialbild) i stället för den sitewide
       og-image.jpg (SEO-audit P2, 2026-09-29). Bredd/höjd tas bort eftersom dessa foton inte är
       1200×630 — samma regel som SEOHead.tsx tillämpar klientsidan. */
    const imageUrl = `${SITE_URL}${page.ogImage}`;
    const imageAlt = esc(page.ogImageAlt ?? page.title ?? "");
    html = html
      .replace(/<meta property="og:image" content="[^"]*" \/>/, `<meta property="og:image" content="${imageUrl}" />`)
      .replace(/\s*<meta property="og:image:width" content="[^"]*" \/>/, "")
      .replace(/\s*<meta property="og:image:height" content="[^"]*" \/>/, "")
      .replace(/<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${imageAlt}" />`)
      .replace(/<meta name="twitter:image" content="[^"]*" \/>/, `<meta name="twitter:image" content="${imageUrl}" />`);
  }

  const unesc = (v) =>
    v.replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&amp;/g, "&");
  // Full LocalBusiness (orter, tjänstekatalog) bara på startsidan och kontaktsidan, lean på övriga (HTML-storlek).
  const localBusiness = path === "/" || path === "/kontakt" ? buildLocalBusinessSchema() : buildLocalBusinessLeanSchema();
  const graphNodes = [localBusiness, buildOrganizationNode(), buildWebSiteNode()];
  if (page) {
    const titleText = html.match(/<title>([^<]*)<\/title>/)?.[1];
    const descText = html.match(/<meta name="description" content="([^"]*)" \/>/)?.[1];
    graphNodes.push(
      buildWebPageNode({
        path,
        name: unesc(titleText ?? page.h1),
        description: descText ? unesc(descText) : undefined,
        image: page.ogImage,
        hasBreadcrumb: (page.breadcrumbs ?? []).length > 0,
      }),
    );
  }
  // Gren 168 (H3): Service-nod per ort- och tjänst × ort-sida (indexerbara), samma byggare som React-sidorna.
  if (page && robots !== NOINDEX_ROBOTS) {
    const svc = serviceSchemaFor(path);
    if (svc) graphNodes.push(svc);
  }
  html = html.replace("</head>", `  ${graphNodes.map(ldScript).join("\n    ")}\n  </head>`);

  const body = robots === NOINDEX_ROBOTS ? noindexBodyFor(path) : bodyFor(path);
  if (body) prerendered++;
  // Cookie-bannern (#1ag) hamnar på ALLA sidor, inklusive noindex — React ersätter hela #root
  // vid montering, så den statiska kopian stannar aldrig kvar bredvid den riktiga.
  html = html.replace('<div id="root"></div>', `<div id="root">${staticCookieBannerHtml}${body}</div>`);
  html = kritiskCss(html);
  const out = path === "/" ? templatePath : resolve(dist, `.${path}.html`);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, html);
  written++;
}

/* Alias-/dubblett-URL:er (/taktvatt, /tjanster/takvard, /boka, /radgivning, /konsultation) är sedan P0-3 riktiga 301 i public/_redirects, inte HTML-filer med meta refresh. */
/* 404.html (2026-10-01, mjuk 404): utan den här filen behandlar Cloudflare Pages sajten som en
   SPA och svarar 200 med startsidans HTML (titel + index,follow) på VARJE okänd adress. Med
   404.html i roten svarar Pages i stället med statuskod 404 och den här filen. Varje riktig
   route har en egen statisk fil (se loopen ovan + alias), så inga riktiga sidor påverkas.
   Filen är fortfarande SPA-skalet: React startar och visar NotFound-sidan (eller, som skyddsnät,
   rätt sida om en route skulle sakna statisk fil). */
{
  let html = stripped
    .replace(/<title>[^<]*<\/title>/, "<title>Sidan finns inte | RoslagsTak</title>")
    .replace(/<meta name="robots" content="[^"]*" \/>/, '<meta name="robots" content="noindex, follow" />')
    .replace(/\s*<link rel="canonical" href="[^"]*" \/>/g, "")
    .replace(
      /<meta name="description" content="[^"]*" \/>/,
      '<meta name="description" content="Sidan du letar efter finns inte. Gå till startsidan eller boka en kostnadsfri takkontroll." />',
    )
    /* Egna sociala taggar: 404-sidan ska inte ärva startsidans og-/twitter-titel och beskrivning från index.html (Z1), och inte peka ut startsidan som sin adress. */
    .replace(/<meta property="og:title" content="[^"]*" \/>/, '<meta property="og:title" content="Sidan finns inte | RoslagsTak" />')
    .replace(
      /<meta property="og:description" content="[^"]*" \/>/,
      '<meta property="og:description" content="Sidan du letar efter finns inte. Gå till startsidan eller boka en kostnadsfri takkontroll." />',
    )
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, '<meta name="twitter:title" content="Sidan finns inte | RoslagsTak" />')
    .replace(
      /<meta name="twitter:description" content="[^"]*" \/>/,
      '<meta name="twitter:description" content="Sidan du letar efter finns inte. Gå till startsidan eller boka en kostnadsfri takkontroll." />',
    )
    .replace(/\s*<meta property="og:url" content="[^"]*" \/>/, "");
  if (!/name="robots" content="noindex, follow"/.test(html)) {
    html = html.replace("</head>", '  <meta name="robots" content="noindex, follow" />\n  </head>');
  }
  html = html.replace(
    '<div id="root"></div>',
    `<div id="root">${staticCookieBannerHtml}<div id="prerendered-content" style="max-width:820px;margin:0 auto;padding:48px 20px;font-family:system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1f2937;line-height:1.65">
      <p style="font-weight:600;color:#1a365d">RoslagsTak — takläggare i Roslagen · <a href="tel:+46701543639" style="color:inherit">070-154 36 39</a></p>
      <h1 style="font-size:2rem;color:#1a365d;line-height:1.25">Sidan finns inte</h1>
      <p>Adressen du följde finns inte på roslagstak.se.</p>
      <nav aria-label="Sidlänkar"><ul><li><a href="/">Till startsidan</a></li><li><a href="/takkontroll">Kostnadsfri takkontroll</a></li><li><a href="/omraden">Områden</a></li><li><a href="/kontakt">Kontakt</a></li></ul></nav>
    </div></div>`,
  );
  writeFileSync(resolve(dist, "404.html"), kritiskCss(html));
}

/* P0-3 (seo-audit/06): aliasen skrivs inte längre som HTML-filer med meta refresh och noindex. De är riktiga 301 i public/_redirects
   (register med datum och skäl: REDIRECT_REGISTRY i src/lib/canonical.ts, prov: src/test/ompekning.test.ts). */
const aliases = 0;

/* Ändringsloggen för SEO Command Center publiceras som /seo-overrides-logg.json (samma innehåll som
   src/data/overrides/_logg.json) så att CRM kan läsa manuella titel- och metaändringar själv. Filen är noindex
   (public/_headers) och står inte i sitemapen. */
copyFileSync(resolve("src/data/overrides/_logg.json"), resolve(dist, "seo-overrides-logg.json"));

rmSync(bundlePath, { force: true });
console.log(
  `[static-heads] wrote ${written} prerendered files (${prerendered} with page text, ${aliases} alias-redirects)`,
);
