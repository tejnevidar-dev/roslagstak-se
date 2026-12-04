/**
 * Kontroll mot live efter morgonens släpp (slapp-2026-10-07.md): ja eller nej per punkt, resultatet skrivs i en fil.
 * Läser bara. Skickar inget formulär (formulär fylls aldrig i och ingen skicka-knapp trycks).
 * Körning: CHROME_PATH=... bun scripts/kontroll-efter-slapp.mjs [--base=https://roslagstak.se] [--ut=<fil>]
 */
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "playwright-core";

const args = process.argv.slice(2);
const arg = (n, d) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3) ?? d;
const base = arg("base", "https://roslagstak.se");
const ut = arg("ut", `../ledning/marknad/kontroll-efter-slapp-${new Date().toISOString().slice(0, 10)}.md`);

// De 26 ortssidor som hade ** i sina extra avsnitt före rättningen (bugg-fet-i-extrasektioner)
const FET_SIDOR = ["norrtalje", "vaxholm", "akersberga", "vallentuna", "taby", "ella-gard", "stockholm", "solna", "sundbyberg", "danderyd", "sollentuna", "lidingo", "nacka", "varmdo", "tyreso", "haninge", "ekero", "jarfalla", "huddinge", "sigtuna", "upplands-vasby", "nynashamn", "botkyrka", "salem", "sodertalje", "upplands-bro"].map((s) => `/taklaggare-${s}`);
// En sida per sidtyp med FAQ i statisk HTML
const FAQ_SIDOR = ["/", "/taklaggare-taby", "/taklaggare-grisslehamn", "/takrenovering-taby", "/betongpannor-taby", "/tjanster/tegeltak", "/tjanster/platarbeten", "/tjanster/eternit-asbest", "/taktyper", "/offert", "/hur-det-gar-till", "/brf", "/brf/norrtalje", "/rot-avdrag", "/priser", "/takkontroll", "/material/betongpannor"];
// Täby är en säljsida (src/data/saljsidor.ts) och har inte mallens tjänstelista; kontrollen gäller de ortssidor som har den
const TJANSTELISTA_SIDOR = ["/taklaggare-edsbro", "/taklaggare-grisslehamn", "/taklaggare-solna"];

const resultat = []; // { punkt, ok, detalj }
const punkt = (namn, ok, detalj = "") => { resultat.push({ namn, ok, detalj }); console.log(`${ok ? "JA " : "NEJ"}  ${namn}${detalj ? " — " + detalj : ""}`); };

const norm = (s) => (s || "").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, "'").replace(/<[^>]+>/g, " ").replace(/[\s ]+/g, " ").trim().toLowerCase();
const hamta = async (path) => { const r = await fetch(base + path, { redirect: "follow" }); return { status: r.status, html: await r.text() }; };
const synligStatisk = (html) => norm(html.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " "));
const faqNoder = (html) => {
  const qa = [];
  for (const m of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { const j = JSON.parse(m[1]); for (const o of Array.isArray(j) ? j : (j["@graph"] ?? [j])) if (o["@type"] === "FAQPage") for (const q of o.mainEntity ?? []) qa.push({ q: q.name, a: q.acceptedAnswer?.text ?? "" }); } catch {}
  }
  return qa;
};

const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, headless: true });
const nyKontext = () => browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, locale: "sv-SE" }).then(async (c) => { await c.addInitScript(() => { try { localStorage.setItem("rt_consent_v1", JSON.stringify({ analytics: false, marketing: false })); } catch {} }); return c; });
const renderad = async (ctx, path, vantaMs = 3500) => {
  const p = await ctx.newPage();
  await p.goto(base + path, { waitUntil: "load" });
  await p.waitForTimeout(vantaMs);
  const h = await p.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < h; y += 700) { await p.evaluate((v) => window.scrollTo(0, v), y); await p.waitForTimeout(100); }
  await p.waitForTimeout(500);
  return p;
};

const ctx = await nyKontext();

// 1. Knapparna "Boka (kostnadsfri) takkontroll" leder till /takkontroll
for (const path of ["/", "/blogg/mala-plattak-guide-pris", "/taktyper", "/taklaggare-taby", "/projekt/takbyte-singo", "/recensioner"]) {
  const p = await renderad(ctx, path);
  const lank = await p.evaluate(() => [...document.querySelectorAll("a")].filter((a) => /^\s*Boka (kostnadsfri )?takkontroll/i.test(a.textContent || "") && !a.closest("header,nav,footer")).map((a) => a.getAttribute("href")));
  const fel = lank.filter((h) => h !== "/takkontroll" && h !== "#forfragan");
  punkt(`Knapparna "Boka takkontroll" leder till /takkontroll: ${path}`, lank.length > 0 && fel.length === 0, `${lank.length} länkar${fel.length ? ", fel mål: " + [...new Set(fel)].join(", ") : ""}`);
  if (path === "/") {
    const sticky = await p.evaluate(() => [...document.querySelectorAll("div.fixed a")].filter((a) => /Boka takkontroll/.test(a.textContent || "")).map((a) => a.getAttribute("href")));
    punkt("Klisterraden på mobil: 'Boka takkontroll' leder till /takkontroll", sticky.length > 0 && sticky.every((h) => h === "/takkontroll"), sticky.join(", ") || "hittades inte");
  }
  await p.close();
}

// 2. Inga ** på ortssidorna (renderad sida och statisk HTML)
{
  const feta = [];
  for (const path of FET_SIDOR) {
    const { html } = await hamta(path);
    if (/\*\*\S/.test(synligStatisk(html).replace(/\*\*/g, "**"))) feta.push(path + " (statisk)");
  }
  const sidor = ["/taklaggare-taby", "/taklaggare-norrtalje", "/taklaggare-solna", "/taklaggare-nacka", "/taklaggare-sodertalje"];
  for (const path of sidor) {
    const p = await renderad(ctx, path);
    const finns = await p.evaluate(() => /\*\*\S/.test(document.body.innerText));
    if (finns) feta.push(path + " (renderad)");
    await p.close();
  }
  punkt(`Inga ** på ortssidorna (${FET_SIDOR.length} statiska, ${sidor.length} renderade)`, feta.length === 0, feta.join(", "));
}

// 3. Tjänstelistan utan Velux, takinspektion, underhåll och eternit
for (const path of TJANSTELISTA_SIDOR) {
  const p = await renderad(ctx, path);
  const text = await p.evaluate(() => document.body.innerText);
  const dalig = [];
  if (/Velux/i.test(text)) dalig.push("Velux");
  if (/Kostnadsfri takinspektion/i.test(text)) dalig.push("Kostnadsfri takinspektion");
  if (/Takrenovering och underhåll/i.test(text)) dalig.push("Takrenovering och underhåll");
  if (/Byta eternittak, med sanering/i.test(text)) dalig.push("raden om eternit");
  const ny = /Betongpannor, lertegel, TP20, pannplåt och dubbelfalsat plåttak/.test(text) && /Kostnadsfri takkontroll/.test(text);
  punkt(`Tjänstelistan på ${path}: ny lista, utan Velux/takinspektion/underhåll/eternit`, dalig.length === 0 && ny, dalig.length ? "kvar: " + dalig.join(", ") : ny ? "" : "nya listan hittades inte");
  await p.close();
}
// Paket 72: den starkare Norrtälje-sidan har ingen mallistan "Våra taktjänster" (sidans egen text säger det): kvar får inte Velux, takinspektion, underhåll eller eternit finnas, och inte heller den gamla listan.
{
  const p = await renderad(ctx, "/taklaggare-norrtalje");
  const text = await p.evaluate(() => document.body.innerText);
  const dalig = [];
  if (/Velux/i.test(text)) dalig.push("Velux");
  if (/Kostnadsfri takinspektion/i.test(text)) dalig.push("Kostnadsfri takinspektion");
  if (/Takrenovering och underhåll/i.test(text)) dalig.push("Takrenovering och underhåll");
  if (/Byta eternittak, med sanering/i.test(text)) dalig.push("raden om eternit");
  if (/Betongpannor, lertegel, TP20, pannplåt och dubbelfalsat plåttak/.test(text)) dalig.push("den gamla tjänstelistan");
  punkt("Tjänstelistan på /taklaggare-norrtalje: ingen mallista (paket 72), inget Velux/takinspektion/underhåll/eternit", dalig.length === 0 && /Det här gör vi i Norrtälje/.test(text), dalig.length ? "kvar: " + dalig.join(", ") : "sidans egen text saknas");
  await p.close();
}

// 4. Löftena om två minuter borta på /offert (renderad, båda flikarna, och statisk HTML)
{
  const p = await renderad(ctx, "/offert");
  let text = await p.evaluate(() => document.body.innerText);
  await p.getByRole("button", { name: /Kostnadsfri takkontroll/ }).click();
  await p.waitForTimeout(500);
  text += "\n" + (await p.evaluate(() => document.body.innerText));
  const { html } = await hamta("/offert");
  const alla = text + " " + synligStatisk(html);
  const dalig = [[/inom\s+2\s+min/i, "inom 2 minuter"], [/kostnadsförslag\s+(direkt\s+)?på\s+(mail|e-post)/i, "kostnadsförslag på mail"], [/prisförslag\s+direkt/i, "prisförslag direkt"]].filter(([re]) => re.test(alla)).map(([, n]) => n);
  punkt("Löftena om två minuter, kostnadsförslag på mail och prisförslag direkt borta på /offert", dalig.length === 0, dalig.join(", "));
  punkt("/offert: 'Vi svarar inom 24 timmar' finns", /Vi svarar inom 24 timmar/.test(text));
  await p.close();
}

// 5. FAQ-text och FAQPage i statisk HTML, en sida per sidtyp
for (const path of FAQ_SIDOR) {
  const { status, html } = await hamta(path);
  const qa = faqNoder(html);
  const text = synligStatisk(html);
  const saknas = qa.filter(({ q, a }) => { const n = norm(a); return !text.includes(norm(q)) || !(text.includes(n) || (text.includes(n.slice(0, 60)) && text.includes(n.slice(-40)))); });
  punkt(`FAQ i statisk HTML (text och FAQPage): ${path}`, status === 200 && qa.length >= 2 && saknas.length === 0, status !== 200 ? `status ${status}` : qa.length < 2 ? `FAQPage med ${qa.length} frågor` : saknas.length ? `${saknas.length} av ${qa.length} frågor/svar saknas i texten` : `${qa.length} frågor`);
}
{
  const { html } = await hamta("/rot-avdrag");
  punkt("/rot-avdrag: inget rått markdown-länkfel i statisk HTML", !/\]\(\//.test(html.replace(/<script[\s\S]*?<\/script>/g, "")));
}
for (const path of ["/brf/norrtalje", "/brf"]) {
  const { html } = await hamta(path);
  punkt(`BRF ${path}: inget 'skriftlig garanti' eller 'garantin står skriftligt'`, !/skriftlig garanti|garantin står skriftligt/i.test(synligStatisk(html)));
}

// 6. Ankaret landar vid formuläret (klick på länk till /takkontroll från en sida utan eget formulär)
for (const path of ["/taklaggare-taby", "/projekt/takbyte-singo", "/blogg/mala-plattak-guide-pris"]) {
  const p = await renderad(ctx, path);
  const l = p.locator('a[href="/takkontroll"]').first();
  try {
    await l.scrollIntoViewIfNeeded();
    await l.click({ timeout: 4000 });
    await p.waitForTimeout(2800);
    const r = await p.evaluate(() => ({ url: location.pathname + location.hash, topp: Math.round(document.querySelector("#forfragan")?.getBoundingClientRect().top ?? 9999) }));
    punkt(`Ankaret landar vid formuläret: från ${path}`, r.url === "/takkontroll#forfragan" && r.topp >= 0 && r.topp <= 250, `${r.url}, formulärets topp ${r.topp} px`);
  } catch (e) {
    punkt(`Ankaret landar vid formuläret: från ${path}`, false, String(e).slice(0, 100));
  }
  await p.close();
}

// 7. Den statiska länklistan (utan JavaScript): "Boka kostnadsfri takkontroll" leder till /takkontroll, inte /kontakt
for (const path of ["/", "/taklaggare-taby", "/takrenovering-taby", "/tjanster/tegeltak", "/blogg/mala-plattak-guide-pris", "/brf"]) {
  const { html } = await hamta(path);
  const mal = [...html.replace(/<script[\s\S]*?<\/script>/g, "").matchAll(/<a [^>]*href="([^"]+)"[^>]*>\s*Boka kostnadsfri takkontroll\s*<\/a>/g)].map((m) => m[1]);
  const fel = mal.filter((h) => h !== "/takkontroll");
  punkt(`Statiska länklistan: 'Boka kostnadsfri takkontroll' leder till /takkontroll: ${path}`, mal.length > 0 && fel.length === 0, `${mal.length} länkar${fel.length ? ", fel mål: " + [...new Set(fel)].join(", ") : ""}`);
}
{
  const { html } = await hamta("/taklaggare-taby");
  punkt("Statiska länklistan har länken 'Kontakt' till /kontakt", /<a href="\/kontakt">Kontakt<\/a>/.test(html));
}

// 8. Ingen rå markdown ([text](länk) eller **fet**) i statisk HTML eller FAQPage-schema (W1: "[prissidan](/priser)" på ortssidorna)
for (const path of ["/taklaggare-taby", "/taklaggare-norrtalje", "/taklaggare-upplands-bro", "/taklaggare-grisslehamn", "/", "/priser", "/tjanster/taktvatt", "/material/betongpannor", "/taktyper"]) {
  const { html } = await hamta(path);
  const ld = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map((m) => m[1]).join(" ");
  const rå = [synligStatisk(html), ld].some((x) => /\[[^\]\n]{1,200}\]\((?:\/|https?:|#)[^)\s]*\)|\*\*[^*\n]{1,200}\*\*/.test(x));
  punkt(`Ingen rå markdown i statisk HTML eller schema: ${path}`, !rå);
}
// Säljsidorna (Täby, Norrtälje m.fl.) har inte frågan om pris: den är bortplockad (location-slim.ts, utelamnaFragor) och priset står i avsnittet Pris
for (const path of ["/taklaggare-edsbro", "/taklaggare-upplands-bro"]) {
  const { html } = await hamta(path);
  punkt(`FAQ-svaret om riktpriser är ren text med länk till /priser: ${path}`, /riktpriser per material finns på prissidan\./.test(synligStatisk(html)) && /<a href="\/priser"/.test(html));
}

// 9. Startsidans titel och beskrivning (förslag B): statisk HTML och efter att React har kört, och ingen annan sida ärver den
{
  const TITEL = "Takläggare Stockholm och Roslagen – takbyte, fast pris";
  const BESKR = "Takfirma i Storstockholm och Roslagen. Takbyte, takomläggning och takrenovering med kostnadsfri takkontroll, fast pris och 10 års utförandegaranti.";
  const { html } = await hamta("/");
  punkt("Startsidan: titeln i statisk HTML är den nya", html.includes(`<title>${TITEL}</title>`));
  punkt("Startsidan: beskrivningen i statisk HTML är den nya", html.includes(`<meta name="description" content="${BESKR}"`));
  const p = await renderad(ctx, "/");
  const r = await p.evaluate(() => ({ titel: document.title, beskr: document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "" }));
  punkt("Startsidan: titeln efter att React har kört är den nya", r.titel === TITEL, r.titel);
  punkt("Startsidan: beskrivningen efter att React har kört är den nya", r.beskr === BESKR, r.beskr.slice(0, 80));
  /* og- och twitter-taggarna: ALLA taggar med samma namn ska ha den godkända lydelsen, i statisk HTML och efter att React har kört (även efter 6 sekunder) */
  const sociala = [["property", "og:title", TITEL], ["property", "og:description", BESKR], ["name", "twitter:title", TITEL], ["name", "twitter:description", BESKR]];
  const statiska = (h, attr, namn) => [...h.matchAll(new RegExp(`<meta ${attr}="${namn}" content="([^"]*)"`, "g"))].map((m) => m[1]);
  for (const [attr, namn, vantat] of sociala) {
    const s = statiska(html, attr, namn);
    punkt(`Startsidan: ${namn} i statisk HTML är den godkända lydelsen`, s.length > 0 && s.every((v) => v === vantat), `${s.length} tagg(ar)`);
  }
  await p.waitForTimeout(6000);
  for (const [attr, namn, vantat] of sociala) {
    const v = await p.evaluate(([a, n]) => [...document.querySelectorAll(`meta[${a}="${n}"]`)].map((m) => m.getAttribute("content")), [attr, namn]);
    punkt(`Startsidan: ${namn} efter React och 6 sekunder är den godkända lydelsen i alla taggar`, v.length > 0 && v.every((x) => x === vantat), `${v.length} tagg(ar)${v.some((x) => x !== vantat) ? ", avviker: " + v.filter((x) => x !== vantat)[0]?.slice(0, 60) : ""}`);
  }
  await p.close();
  for (const path of ["/taklaggare-taby", "/priser", "/offert", "/takkontroll", "/hur-det-gar-till", "/omraden/nordvastra-stockholm"]) {
    const { html: h } = await hamta(path);
    punkt(`Annan sida ärver inte startsidans titel: ${path}`, !h.includes(`<title>${TITEL}</title>`));
  }
}

// 10. Inga fyllda stjärnikoner (lucide-star med fill-) i den renderade sidan
for (const path of ["/", "/taklaggare-taby", "/takrenovering-taby", "/offert", "/hur-det-gar-till", "/recensioner"]) {
  const p = await renderad(ctx, path);
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 50)); } });
  await p.waitForTimeout(500);
  const n = await p.evaluate(() => [...document.querySelectorAll("svg.lucide-star")].filter((s) => /fill-/.test(s.getAttribute("class") || "")).length);
  punkt(`0 fyllda stjärnor (lucide-star med fill-): ${path}`, n === 0, `${n} st`);
  await p.close();
}

// 11. 404-sidan har egna og- och twitter-taggar och ärver inte startsidans (Z1)
{
  const { html } = await hamta("/404.html");
  const tagg = (attr, namn) => [...html.matchAll(new RegExp(`<meta ${attr}="${namn}" content="([^"]*)"`, "g"))].map((m) => m[1]);
  for (const [attr, namn, vantat] of [["property", "og:title", "Sidan finns inte | RoslagsTak"], ["name", "twitter:title", "Sidan finns inte | RoslagsTak"]]) {
    const v = tagg(attr, namn);
    punkt(`404-sidan: ${namn} är egen`, v.length === 1 && v[0] === vantat, v.join(" / ").slice(0, 70));
  }
  for (const [attr, namn] of [["property", "og:description"], ["name", "twitter:description"]]) {
    const v = tagg(attr, namn);
    punkt(`404-sidan: ${namn} ärver inte startsidans`, v.length === 1 && !/takbyte och takomläggning i roslagen/i.test(v[0]), v.join(" / ").slice(0, 70));
  }
  punkt("404-sidan: ingen og:url som pekar på startsidan", !/property="og:url" content="https:\/\/roslagstak\.se\/"/.test(html));
}

// 13. AA3: ortssidornas avsnitt "Varför välja RoslagsTak …" och "Om <ort> …" finns i statisk HTML och är lika efter React
for (const [path, rubrik] of [["/taklaggare-edsbro", "Takläggare i Edsbro: så arbetar vi"], ["/taklaggare-grisslehamn", "Takläggare i Grisslehamn: så arbetar vi"]]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  punkt(`Statisk HTML har avsnittet "${rubrik}": ${path}`, stat.includes(rubrik.toLowerCase()) && stat.includes("vi arbetar enligt ama."));
  const p = await renderad(ctx, path);
  // Paket 37 (7a): sidorna i Roslagens regioner har rubriken "Om <ort>" (tidigare "Om <ort> och takläggning i <region>")
  const ort = rubrik.replace("Takläggare i ", "").replace(": så arbetar vi", "");
  const r = await p.evaluate((o) => [...document.querySelectorAll("h3")].map((h) => h.textContent.trim()).filter((t) => t.endsWith(": så arbetar vi") || t === `Om ${o}`), ort);
  const forvantat = 2;
  punkt(`Renderad sida har samma ${forvantat === 1 ? "rubrik" : "två rubriker"} som den statiska: ${path}`, r.length === forvantat && r.every((t) => stat.includes(t.toLowerCase())), r.join(" | ").slice(0, 100));
  await p.close();
}

// 13b. Säljsidorna (saljsidor.ts): de åtta ägarsidorna har samma avsnitt i statisk HTML och efter React, formuläret nära toppen, garantilydelsen (10 års utförandegaranti) en gång och inget från mallen
for (const path of ["/taklaggare-norrtalje", "/taklaggare-taby", "/taklaggare-akersberga", "/taklaggare-vallentuna", "/taklaggare-danderyd", "/taklaggare-vaxholm", "/taklaggare-lidingo", "/taklaggare-stockholm"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const AVSNITT = ["det här gör vi", "så går det till", "pris", "garanti", path === "/taklaggare-norrtalje" ? "tre tak vi har bytt" : "jobb vi har gjort", "husen"]; // Norrtälje har jobbtabellen under egen rubrik
  const p = await renderad(ctx, path);
  const r = await p.evaluate(() => ({
    h2: [...document.querySelectorAll("main h2")].map((h) => h.textContent.trim().toLowerCase()),
    formularFore: (() => { const f = document.querySelector("form[aria-label]"); const h = document.querySelector("main h2:not(form h2)"); return !!f && !!h && (f.compareDocumentPosition(h) & Node.DOCUMENT_POSITION_FOLLOWING) !== 0; })(),
    text: document.body.innerText,
  }));
  const saknas = AVSNITT.filter((a) => !r.h2.some((h) => h.startsWith(a)) || !stat.includes(a));
  const mataki = (r.text.match(/Vi lämnar 10 års utförandegaranti på det arbete vi utför\./g) ?? []).length;
  const mall = /så arbetar vi|Våra taktjänster i|Vad kostar takbyte i/.test(r.text);
  punkt(`Säljsida: avsnitten i statisk HTML och efter React, formuläret före avsnitten, garantilydelsen en gång, ingen mall: ${path}`, saknas.length === 0 && r.formularFore && mataki === 1 && !mall, `saknas: ${saknas.join(", ") || "-"}; formulär först: ${r.formularFore}; garanti ${mataki}×; mall: ${mall}`);
  await p.close();
}

// 12. Y3: meningen om riktpriser med länkar till ägarsidornas prisavsnitt finns i statisk HTML i de 15 guiderna
{
  const GUIDER = ["basta-takmaterial-skargarden", "betongpannor-eller-lertegel", "byta-till-plattak-forandra-look", "hur-lange-haller-tak", "kostnad-takbyte-2026", "lagga-om-tak-vad-kostar-det", "mala-plattak-guide-pris", "plattak-vs-betongpannor", "platttak-ljud-regn-skargardshus", "skota-taket-betongpannor-tegel-plat", "ta-bort-mossa-fran-tak", "takbyte-ljustero-guide-pris", "takbyte-skargarden-logistik", "takrenovering-sommarstuga-roslagen", "tp20-eller-dubbelfalsat-platttak"];
  const saknas = [];
  for (const g of GUIDER) {
    const { html } = await hamta(`/blogg/${g}`);
    if (!/Riktpriser efter ROT-avdrag finns på prissidan:/.test(html.replace(/<[^>]+>/g, " ")) || !/href="\/(?:tjanster\/tegeltak|material\/betongpannor|material\/tp20-plattak)#pris"/.test(html)) saknas.push(g);
  }
  punkt("Prisordsmeningen med länkar till prisavsnitten finns i alla 15 guider (statisk HTML)", saknas.length === 0, saknas.length ? "saknas: " + saknas.join(", ") : "15 av 15");
}

// 14. AB5: "i generationer" är borta på /taktyper (statisk HTML och efter React), lertegelraden har den nya lydelsen
{
  const { html } = await hamta("/taktyper");
  const stat = synligStatisk(html);
  punkt("/taktyper: statisk HTML utan 'i generationer' och med den nya lertegelraden", !stat.includes("i generationer") && stat.includes("lertegel är det klassiska tegeltaket: pannor av bränd lera."));
  const p = await renderad(ctx, "/taktyper");
  const text = (await p.evaluate(() => document.body.innerText)).toLowerCase();
  punkt("/taktyper: renderad sida utan 'i generationer' och med den nya lertegelraden", !text.includes("i generationer") && text.includes("lertegel är det klassiska tegeltaket: pannor av bränd lera."));
  await p.close();
}

// 21. AF1/paket 12: de rättade lydelserna är borta (statisk HTML och startsidan efter React)
{
  const GAMLA = ["skjuter fram ett takbyte", "räkna fram ett prisspann", "tätt inklätt i plåt", "takvård och plåtarbeten", "material ej angivet", "upp till 50 000 kr"];
  const SIDOR = ["/", "/taklaggare-karlslund", "/taklaggare-arholma", "/takbyte-var-2027"];
  for (const path of SIDOR) {
    const { html } = await hamta(path);
    const stat = synligStatisk(html);
    const kvar = GAMLA.filter((g) => stat.includes(g));
    punkt(`Rättade lydelser borta i statisk HTML: ${path}`, kvar.length === 0, kvar.join(" | "));
  }
  const p = await renderad(ctx, "/");
  // Långsamt, så att de uppskjutna sektionerna (DeferMount) hinner monteras
  for (let y = 0; y < 9000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); }
  const text = (await p.evaluate(() => document.body.innerText)).toLowerCase();
  const kvarR = GAMLA.filter((g) => text.includes(g));
  punkt("Rättade lydelser borta på startsidan efter React", kvarR.length === 0, kvarR.join(" | "));
  punkt("Startsidans nya kort: taktvätt och takkupor har sidornas egna beskrivningar", text.includes("taktvätt: vi börjar med en kostnadsfri takkontroll") && text.includes("takkupor och takfönster: vi börjar med en kostnadsfri takkontroll"));
  await p.close();
}

// 13b. Regionsmeningen på ortssidorna: "i Roslagen" bara för regioner i Roslagen, regionens egen stavning i rubriken (statisk HTML och efter React)
for (const [path, mening, rubrik, inte] of [
  ["/taklaggare-bromma", "bromma hör till västerort i vår områdesindelning.", "om bromma och takläggning i västerort", "västerort i roslagen"],
  ["/taklaggare-solna", "solna hör till norra stockholm i vår områdesindelning.", "om solna och takläggning i norra stockholm", "norra stockholm i roslagen"],
  // Paket 37 (7a): Blidö och Älmsta ligger i regioner med rubriken "Om <ort>"
  ["/taklaggare-blido", "blidö hör till mellersta skärgården i vår områdesindelning.", "om blidö", "skärgården i roslagen i roslagen"],
  ["/taklaggare-almsta", "älmsta hör till norra roslagen i vår områdesindelning.", "om älmsta", "norra roslagen i roslagen"], // Hallstavik är en säljsida (saljsidor.ts) utan den här meningen
]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  punkt(`Regionsmeningen i statisk HTML: ${path}`, stat.includes(mening) && stat.includes(rubrik) && !stat.includes(inte));
  const p = await renderad(ctx, path);
  const text = (await p.evaluate(() => document.body.innerText)).toLowerCase();
  punkt(`Regionsmeningen efter React: ${path}`, text.includes(mening) && text.includes(rubrik) && !text.includes(inte));
  await p.close();
}

// 15. AC4: startsidans rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen, den är orörd)
{
  const { html } = await hamta("/");
  const stat = synligStatisk(html);
  const p = await renderad(ctx, "/");
  await p.evaluate(async () => { for (let y = 0; y < document.body.scrollHeight; y += 700) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); } });
  await p.waitForTimeout(600);
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s ]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt("Startsidan: alla h2/h3 efter React finns i den statiska HTML:en", saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  for (const text of ["Tre tak vi har lagt, med bilder från jobben", "Ett tak som håller, och en kontaktperson som svarar", "Från Roslagen till Storstockholm", "Kunskap om tak", "Takläggare i Storstockholm och Roslagen"]) punkt(`Startsidan, statisk HTML: "${text}"`, stat.includes(text.toLowerCase()));
  await p.close();
}

// 16. AC5 BRF: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/brf", "/brf/norrtalje"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  const intro = await p.evaluate(() => [...document.querySelectorAll("main p")].map((e) => e.textContent || "").find((t) => t.startsWith("Fr\u00E5n kostnadsfri takkontroll och fast offert")) ?? "");
  punkt(`${path}: introtexten har mellanslag efter "Vi arbetar i" (React) och samma text i statisk HTML`, / Vi arbetar i [A-Z\u00C5\u00C4\u00D6]/.test(intro) && stat.includes(intro.toLowerCase().replace(/\s+/g, " ").trim()), intro.slice(-50));
  await p.close();
}

// 17. AD2 landningssidor: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/takkontroll", "/takreparation"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 18. AD3 offert och annonssida: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/offert", "/offert/taby"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 19. AD4 taktyper och guide: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/taktyper", "/blogg/mala-plattak-guide-pris"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 20. AD5 ortssidor (ö, tätort, kommun): rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/taklaggare-grisslehamn", "/taklaggare-taby", "/taklaggare-norrtalje"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 22. AG1 tjänst × ort och material × ort: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/takrenovering-taby", "/betongpannor-taby", "/takbyte-norrtalje"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 23. AG1 tjänstesidor: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/tjanster/takomlaggning", "/tjanster/eternit-asbest"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 24. AG1 materialsidor: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/material/betongpannor", "/material/tp20-plattak"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 25. AG1 regionsidor: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/omraden/kusten", "/omraden/vasterort"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 26. AG1 projektsidor: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/projekt/takbyte-singo", "/projekt/takbyte-grisslehamn"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 27. AG1 takproblem och priser: rubriker (h2/h3) efter React finns alla i den statiska HTML:en (H1 undantagen)
for (const path of ["/takproblem/fukt-pa-vinden", "/priser"]) {
  const { html } = await hamta(path);
  const stat = synligStatisk(html);
  const p = await renderad(ctx, path);
  for (let y = 0; y < 12000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); } // långsamt, så att uppskjutna sektioner monteras
  const rubriker = await p.evaluate(() => [...document.querySelectorAll("main h2, main h3")].map((h) => (h.textContent || "").replace(/[\s\u00A0]+/g, " ").trim().replace(/[.:]$/, "")).filter((t) => t.length >= 3));
  const saknas = [...new Set(rubriker)].filter((t) => !stat.includes(t.toLowerCase()));
  punkt(`${path}: alla h2/h3 efter React finns i den statiska HTML:en`, saknas.length === 0, saknas.length ? `saknas: ${saknas.slice(0, 4).join(" | ").slice(0, 120)}` : `${new Set(rubriker).size} rubriker`);
  await p.close();
}

// 28. AG4/paket 27: de 19 ortssidornas metabeskrivning står både i statisk HTML och efter att React har kört (ordagrant ur seo-overrides.ts)
{
  const { ortSeoOverrides } = await import("../src/data/seo-overrides.ts");
  const metaManuell = JSON.parse(readFileSync(new URL("../src/data/overrides/meta.json", import.meta.url), "utf8"));
  const SLUGS = ["akersberga", "danderyd", "vaxholm", "stockholm", "solna", "sundbyberg", "sollentuna", "nacka", "varmdo", "tyreso", "haninge", "jarfalla", "huddinge", "sigtuna", "nynashamn", "botkyrka", "salem", "sodertalje", "upplands-bro"];
  const metaBeskr = (h) => (h.match(/<meta name="description" content="([^"]*)"/) ?? [])[1]?.replace(/&amp;/g, "&").replace(/&#x27;|&#39;/g, "'").replace(/&quot;/g, '"');
  const statNej = [], reactNej = [];
  for (const slug of SLUGS) {
    const vantat = metaManuell.poster?.["/taklaggare-" + slug]?.description?.text ?? ortSeoOverrides[slug]?.description; // en manuell beskrivning i overrides/meta.json gäller före seo-overrides.ts (titlar-1811: säljsidorna)
    const { html } = await hamta("/taklaggare-" + slug);
    if (metaBeskr(html) !== vantat) statNej.push(slug);
    const p = await renderad(ctx, "/taklaggare-" + slug);
    await p.waitForTimeout(400);
    const rendered = await p.evaluate(() => document.querySelector('meta[name="description"]')?.getAttribute("content") ?? "");
    if (rendered !== vantat) reactNej.push(slug);
    await p.close();
  }
  punkt("De 19 ortsbeskrivningarna står ordagrant i statisk HTML", statNej.length === 0, statNej.length ? "avviker: " + statNej.join(", ") : "19 av 19");
  punkt("De 19 ortsbeskrivningarna står ordagrant efter att React har kört", reactNej.length === 0, reactNej.length ? "avviker: " + reactNej.join(", ") : "19 av 19");
}

// 29. Regel 5 rad 4–5 (Vidars ja): "aldrig behöva jaga" och "Din lokala takläggare" är borta, de nya lydelserna finns (statisk HTML och efter React)
{
  const { html } = await hamta("/");
  const stat = synligStatisk(html);
  punkt("Startsidan, statisk HTML: gamla rad 4 och 5 borta och nya lydelserna finns", !stat.includes("aldrig behöva jaga") && !stat.includes("din lokala takläggare") && stat.includes("en kontaktperson hela vägen, från takkontroll till färdigt tak"));
  const p = await renderad(ctx, "/");
  for (let y = 0; y < 9000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); }
  const text = (await p.evaluate(() => document.body.innerText)).toLowerCase();
  punkt("Startsidan efter React: rad 4 och rad 5 har de nya lydelserna", !text.includes("aldrig behöva jaga") && text.includes("en kontaktperson hela vägen, från takkontroll till färdigt tak") && !text.includes("din lokala takläggare") && text.includes("takläggare i roslagen"));
  await p.close();
}

// 30. design/startsida-lankar: fyra länkar i områdestexten på startsidan (statisk HTML och efter React)
{
  const MAL = ["/taklaggare-stockholm", "/takomlaggning-norrtalje", "/takbyte-solna", "/takbyte-stockholm"];
  const { html } = await hamta("/");
  const statLankar = MAL.filter((m) => html.includes(`href="${m}"`));
  punkt("Startsidan, statisk HTML: de fyra områdeslänkarna finns", statLankar.length === MAL.length, `${statLankar.length} av ${MAL.length}`);
  const p = await renderad(ctx, "/");
  for (let y = 0; y < 9000; y += 400) { await p.evaluate((yy) => window.scrollTo(0, yy), y); await p.waitForTimeout(250); }
  const r = await p.evaluate((mal) => mal.map((m) => !!document.querySelector(`#omraden a[href="${m}"]`) || !![...document.querySelectorAll("section a")].find((a) => a.getAttribute("href") === m && a.closest("section")?.id === "omraden")), MAL);
  punkt("Startsidan efter React: de fyra områdeslänkarna finns i områdessektionen", r.every(Boolean), r.map((x, i2) => (x ? "" : MAL[i2])).filter(Boolean).join(", ") || `${MAL.length} av ${MAL.length}`);
  await p.close();
}

// 31. Paket 41 (Vidars ja 2026-10-11): menyposten "Boka kostnadsfri takkontroll" under "Få offert" leder till /takkontroll (inte /offert#radgivning); texten är oförändrad
{
  const dctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, locale: "sv-SE" });
  await dctx.addInitScript(() => { try { localStorage.setItem("rt_consent_v1", JSON.stringify({ analytics: false, marketing: false })); } catch {} });
  const p = await dctx.newPage();
  await p.goto(base + "/", { waitUntil: "networkidle" }).catch(() => {});
  await p.waitForTimeout(1500);
  await p.locator("header").getByText("Få offert", { exact: true }).first().hover().catch(() => {});
  await p.waitForTimeout(600);
  const mal = await p.evaluate(() => [...document.querySelectorAll("header a")].filter((a) => /^\s*Boka kostnadsfri takkontroll/.test(a.textContent || "")).map((a) => a.getAttribute("href")));
  punkt("Menyn (dator): 'Boka kostnadsfri takkontroll' under 'Få offert' leder till /takkontroll", mal.length === 1 && mal[0] === "/takkontroll", mal.length ? mal.join(", ") : "länken hittades inte");
  await dctx.close();
}

await ctx.close();
await browser.close();
const nej = resultat.filter((r) => !r.ok);
const md = [`# Kontroll efter släpp, ${new Date().toISOString().slice(0, 16).replace("T", " ")} (${base})`, "", `**${resultat.length - nej.length} av ${resultat.length} punkter JA.${nej.length ? " " + nej.length + " NEJ." : ""}** Läser bara, skickar inget formulär.`, "", "| | Punkt | Detalj |", "|---|---|---|", ...resultat.map((r) => `| ${r.ok ? "JA" : "**NEJ**"} | ${r.namn} | ${r.detalj} |`)];
writeFileSync(ut, md.join("\n") + "\n");
console.log(`\n${resultat.length - nej.length}/${resultat.length} JA. Skrev ${ut}`);
