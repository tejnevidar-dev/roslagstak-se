/**
 * Innehålls-täckningskontroll (Marknadschefens beslut 2026-10-03, pipelinefix).
 *
 * Jämför varje godkänd brief mening för mening mot det som faktiskt byggs in på sidan via
 * prerenderContent() — samma funktion byggprocessen använder för att generera den statiska
 * HTML:en, som läser locations.ts/problems.ts/materials.ts direkt ur källan. Ingen separat
 * spegling att tappa synk med. Detta ersätter manuell jämförelse mot Innehålls fetch-baserade
 * live-kontroll.mjs, men kör lokalt mot byggd data i stället för en nätverkshämtning.
 *
 * Täcker två brieftyper:
 * 1) Ortssidor (villaomraden/texter/*.md): "## Områdestext"-sektionen (till nästa "## ") räknas
 *    som sidans godkända facit, exakt som i Innehålls egen mall/live-kontroll.mjs.
 * 2) Problem- och materialsidor (innehall/problemtexter|materialtexter/*.md): antingen ett
 *    ```ts-block med en eller flera objektlitteraler (problems.ts/materials.ts-fält direkt),
 *    eller ett **fältnamn:**-format med ett enda facit per fil (**Slug:**-raden i headern).
 *
 * Kör: bun scripts/content-coverage-check.ts [--dir <mapp>] [--only <slug1,slug2,...>] [--verbose]
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import { resolve, join, dirname } from "node:path";
import { execSync } from "node:child_process";
import { prerenderContent } from "./prerender-content";
import { locations } from "../src/data/locations";
import { regionBySlug } from "../src/data/regions";
import { regionTexts } from "../src/data/region-texts";

const norm = (s: string) =>
  s
    .toLowerCase()
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // markdown-länk [text](url) -> text
    .replace(/&nbsp;| /g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;|[“”"]/g, '"')
    .replace(/&#x27;|&#39;|’/g, "'")
    .replace(/[–—]/g, "-")
    .replace(/\*\*/g, "") // markdown-fet **text** -> text (körs före kursiv-strippen nedan,
    // annars äter kursivregexen hälften av ett fetmarkeringspar och lämnar lösa asterisker)
    .replace(/\*([^*]+)\*/g, "$1") // markdown-kursiv *text* -> text
    .replace(/\*/g, "") // lösa asterisker, t.ex. när en kursiv rad delas i två meningar
    .replace(/\s+/g, " ")
    .trim();

const toSentences = (text: string) =>
  text
    .split("\n")
    .filter((l) => l.trim() && !l.startsWith("#"))
    .map((l) => l.replace(/^\d+\.\s*/, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*/g, ""))
    .flatMap((l) => l.match(/[^.!?]+[.!?]+(?:\s|$)|[^.!?]+$/g) || [])
    .map((s) => s.trim())
    .filter((s) => s.length > 25);

/** Standardroten: de riktiga briefarna i RoslagsTak/ledning/marknad, bredvid huvudcheckoutens webbsida/.
 *  Räknas fram via git-common-dir och inte via arbetsmappen: från en worktree (t.ex. _vy2/wt-*) pekade
 *  "../ledning/marknad" på en gammal kopia, som gav 324 falska fel 2026-12-09
 *  (ledning/marknad/innehall/coverage-garanti-2026-12-09.md). */
function standardBriefroot(): string {
  try {
    const common = execSync("git rev-parse --path-format=absolute --git-common-dir", {
      cwd: import.meta.dir,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    return resolve(dirname(common), "..", "ledning", "marknad");
  } catch {
    return resolve(import.meta.dir, "..", "..", "ledning", "marknad");
  }
}

/** Roten för briefarna (mappar villaomraden/ och innehall/). Standard är de riktiga briefarna; BRIEFROOT=<mapp> läser en kopia där pushdagens briefbyten redan är gjorda (kedjan före pushen, provet på kopia). */
const BRIEFROOT_KALLA = process.env.BRIEFROOT ? "från BRIEFROOT=" : "standard";
const BRIEFROOT = resolve(process.env.BRIEFROOT || standardBriefroot()).replace(/[\/]$/, "");
console.log(`BRIEFROOT: ${BRIEFROOT} (${BRIEFROOT_KALLA})`);
for (const del of ["innehall/ortstexter", "villaomraden/texter"]) {
  if (!existsSync(join(BRIEFROOT, del))) {
    console.error(`FEL: briefmappen ${join(BRIEFROOT, del)} finns inte. Kontrollera BRIEFROOT (${BRIEFROOT_KALLA}). Kontrollen avbryts.`);
    process.exit(2);
  }
}

const onlyArgIdx = process.argv.indexOf("--only");
const only = onlyArgIdx > -1 ? new Set(process.argv[onlyArgIdx + 1].split(",")) : null;
const verbose = process.argv.includes("--verbose");

type Result = { page: string; file: string; status: "ok" | "missing" | "no-slug" | "not-built"; missing: string[]; total: number };
const allResults: Result[] = [];

/** En brief utan Grind-rad (Marknadschefens godkännande) blockerar aldrig: den räknas som "inte byggd" tills den godkänns. */
const hasGrind = (raw: string) => /\*\*Grind:\*\*\s*GODKÄND/.test(raw);
/** Statusen för en brief: saknade meningar underkänner bara en godkänd brief. */
const statusOf = (raw: string, total: number, missing: number, zeroIsNotBuilt: boolean): "ok" | "missing" | "not-built" =>
  !total || !missing ? "ok" : !hasGrind(raw) || (zeroIsNotBuilt && missing === total) ? "not-built" : "missing";

/* ---------- 1) Ortssidor ---------- */

const dirArgIdx = process.argv.indexOf("--dir");
const locDir = dirArgIdx > -1 ? process.argv[dirArgIdx + 1] : `${BRIEFROOT}/villaomraden/texter`;

/** Briefens egen **Slug:**-rad stämmer inte alltid med den slug Marknadschefen senare beslöt
 *  (t.ex. en sammanslagning som i stället blev en egen sida). Känd lista, underhålls manuellt. */
const slugOverrides: Record<string, string> = {
  "enskede-gard-stockholm.md": "enskede-gard",
  "enskedefaltet-stockholm.md": "enskedefaltet",
  "skalby-jarfalla.md": "barkarby",
  "barkarby-skalby-jarfalla.md": "barkarby",
  "norrskogen-vasterhaninge-haninge.md": "vasterhaninge",
};

/** Godkända undantag: en enda CTA-fråga per sammanslagen sida ("Bor du i X ...?"), där X är
 *  underbriefens delområdesnamn men sidans egen CTA redan frågar om den riktiga sidans namn.
 *  Att tvinga in frågan en gång till skulle bara upprepa samma uppmaning med fel ortsnamn.
 *  Marknadschefens godkännande 2026-10-03 (se commit). Håll listan kort — varje rad ska vara
 *  en medveten, dokumenterad avvikelse, inte en genväg runt grinden. */
const acceptedGaps: Record<string, string[]> = {
  "nasby-slott-taby.md": ["Bor du vid Näsby slott eller Näsby allé och funderar på taket?"],
  "norrskogen-vasterhaninge-haninge.md": ["Bor du i Norrskogen i Västerhaninge och funderar på taket?"],
  "skalby-jarfalla.md": ["Bor du i Skälby och funderar på taket?"],
};

/** Godkända områdesbriefar: filen står i _godkanda-versioner.json (Innehåll) eller har en Grind-rad. En brief som
 *  varken är godkänd eller delvis byggd är "inte byggd" (informativt), inte ett fel: den väntar på Marknadschefens grind. */
const approvedFiles = (() => {
  try {
    const j = JSON.parse(readFileSync(join(resolve(locDir), "_godkanda-versioner.json"), "utf8")) as { sidor: { fil: string }[] };
    return new Set(j.sidor.map((x) => x.fil));
  } catch {
    return new Set<string>();
  }
})();

for (const file of readdirSync(resolve(locDir)).filter((f) => f.endsWith(".md"))) {
  const raw = readFileSync(join(resolve(locDir), file), "utf8").replace(/\r/g, "");

  const slugMatch = raw.match(/\*\*Slug(?:-förslag)?:\*\*\s*\/taklaggare-([a-z0-9-]+)/);
  const slug = slugOverrides[file] ?? (slugMatch ? slugMatch[1] : null);

  if (!slug) {
    allResults.push({ page: "", file, status: "no-slug", missing: [], total: 0 });
    continue;
  }
  if (only && !only.has(slug)) continue;

  if (!locations.find((l) => l.slug === slug)) {
    allResults.push({ page: `/taklaggare-${slug}`, file, status: "not-built", missing: [], total: 0 });
    continue;
  }

  const m = raw.match(/\n## Områdestext[^\n]*\n([\s\S]*?)(?=\n## )/);
  if (!m) {
    allResults.push({ page: `/taklaggare-${slug}`, file, status: "no-slug", missing: [], total: 0 });
    continue;
  }

  const meningar = toSentences(m[1]);
  const page = prerenderContent(`/taklaggare-${slug}`);
  const liveText = norm(page ? [page.intro, ...page.paragraphs].join(" ") : "");
  const accepted = acceptedGaps[file] ?? [];
  const missing = meningar.filter((s) => !liveText.includes(norm(s)) && !accepted.includes(s));

  const approved = approvedFiles.has(file) || /\*\*Grind:\*\*\s*GODKÄND/.test(raw);
  // En brief utan Grind-rad som bara delar enstaka standardmeningar med sidan (juristens bygglovsmening, takkontrollen) är
  // inte "delvis byggd": den räknas som inte byggd tills mindre än hälften av meningarna saknas.
  const coveredShare = meningar.length ? (meningar.length - missing.length) / meningar.length : 1;
  const status = !missing.length ? "ok" : !approved && (missing.length === meningar.length || coveredShare < 0.5) ? "not-built" : "missing";
  allResults.push({ page: `/taklaggare-${slug}`, file, status, missing: status === "missing" ? missing : [], total: meningar.length });
}

/* ---------- 2) Problem- och materialsidor ---------- */

const PROBLEM_FIELDS = ["intro", "symptom", "orsaker", "akut", "undersokning", "atgarder", "gorInteSjalv"];
const MATERIAL_FIELDS = [
  "intro",
  "funktion",
  "anvandning",
  "livslangd",
  "fordelar",
  "nackdelar",
  "passarNar",
  "underhall",
  "vanligaFel",
  "kostnadsdrivare",
  "delAvTaksystemet",
  "hosOss",
  "hallIsar",
];

/** Godkända undantag: korshänvisningar i briefen ("Riktpriser finns på /priser. Ditt fasta
 *  pris får du efter en kostnadsfri takkontroll.") som MaterialDetail-fälten inte kan rendera
 *  som riktiga länkar (plain text, ingen markdown-rendering i MaterialPage.tsx) — sidan har
 *  redan motsvarande länkar via /priser och /takkontroll i primaryLinks/MONEY_LINKS, bara med
 *  en annan formulering. Öppen fråga till Marknadschefen/Innehåll: ska MaterialDetail-fälten
 *  stödja riktiga inline-länkar (större ändring av MaterialPage.tsx)? Till då: dokumenterat
 *  undantag, inte en tyst genväg. */
const pmRiktprisGap = [
  "Riktpriser finns på /priser.",
  "Ditt fasta pris får du efter en kostnadsfri takkontroll.",
];
const pmAcceptedGaps: Record<string, string[]> = {
  "papptak.md": pmRiktprisGap,
  "underlagstak.md": pmRiktprisGap,
  "pannplat.md": pmRiktprisGap,
  // Marknadschefens beslut 2026-10-04 (backlog 1cm punkt 10): "kontakta en takfirma" (L4) i stället för "takläggare".
  // Briefen stormskador.md ändras av Innehåll.
  "stormskador.md": [
    "Då gäller det att begränsa skadan: håll dig och andra borta från området under takkanten, samla upp vatten inomhus, flytta undan det som kan ta skada och kontakta en takläggare.",
  ],
  // Marknadschefens beslut 2026-10-04 (backlog 1bx, underlag-forstark-tegeltak, fynd i avsnitt 2): bärighet enligt juristens B3,
  // klimatmeningen och "tegelplåt" ersatta, bygglovsmeningen flyttad till FAQ:n. Briefen lertegel.md ändras av Innehåll.
  // Marknadschefens beslut 2026-10-04 (backlog 1cf, underlag-forstark-platarbeten, fynd 3, 4 och 6): hustypsråd, ljudmeningen och
  // "tegelplåt" ersatta av godkända lydelser. Briefen dubbelfalsat.md ändras av Innehåll.
  "dubbelfalsat.md": [
    "Resultatet är ett stramt och rent tak som passar både äldre hus och moderna villor, men som kräver mer hantverk än skruvad profilplåt.",
    "Plåttak kan upplevas som ljudligare vid regn om taket inte är rätt uppbyggt, precis som andra plåttak.",
    "*Tegelplåt* och pannplåt är pressad plåt som ska likna pannor.",
  ],
  "lertegel.md": [
    "Tunga pannor, så takstolarna måste vara dimensionerade för vikten, vilket bedöms vid takkontrollen.",
    "Byte från ett lättare material till tegel kräver därför extra kontroll.",
    "Tegel av fel kvalitet för klimatet kan vara känsligt för frost.",
    "För småhus krävs normalt inget bygglov för att byta takmaterial eller kulör.",
    "Kommunen kan ha bestämt annat i detaljplanen eller för värdefulla miljöer, så fråga byggnadsnämnden om du är osäker.",
    "*Tegelplåt* är plåt som är pressad för att likna tegel, och *betongpannor* är gjutna av betong med ett liknande pannat utseende.",
  ],
};

type PmDir = { dir: string; kind: "takproblem" | "material"; fields: string[] };
const pmDirs: PmDir[] = [
  { dir: `${BRIEFROOT}/innehall/problemtexter`, kind: "takproblem", fields: PROBLEM_FIELDS },
  { dir: `${BRIEFROOT}/innehall/materialtexter`, kind: "material", fields: MATERIAL_FIELDS },
];

const extractField = (chunk: string, field: string): string | null => {
  const re = new RegExp(`(?:^|\\n)\\s*${field}:\\s*\\n?\\s*"([^"]*)"`, "");
  const tsMatch = chunk.match(re);
  if (tsMatch) return tsMatch[1];
  const mdRe = new RegExp(`\\*\\*${field}:\\*\\*\\n([\\s\\S]*?)(?=\\n\\*\\*[a-zA-Z]|\\n##|\\n---|$)`, "");
  const mdMatch = chunk.match(mdRe);
  return mdMatch ? mdMatch[1] : null;
};

for (const { dir, kind, fields } of pmDirs) {
  for (const file of readdirSync(resolve(dir)).filter((f) => f.endsWith(".md"))) {
    const raw = readFileSync(join(resolve(dir), file), "utf8").replace(/\r/g, "");

    const tsBlockMatch = raw.match(/```ts\n([\s\S]*?)```/);
    type Entry = { slug: string; chunk: string; path?: string };
    const entries: Entry[] = [];

    if (tsBlockMatch) {
      const block = tsBlockMatch[1];
      const slugRe = /slug:\s*"([a-z0-9-]+)"/g;
      const starts: { slug: string; index: number }[] = [];
      let sm: RegExpExecArray | null;
      while ((sm = slugRe.exec(block))) starts.push({ slug: sm[1], index: sm.index });
      for (let i = 0; i < starts.length; i++) {
        const end = i + 1 < starts.length ? starts[i + 1].index : block.length;
        entries.push({ slug: starts[i].slug, chunk: block.slice(starts[i].index, end) });
      }
    } else {
      const slugMatch = raw.match(new RegExp(`\\/${kind}\\/([a-z0-9-]+)`));
      const deepens = raw.match(/Texten fördjupar \/tjanster\/([a-z0-9-]+)/);
      if (deepens) entries.push({ slug: deepens[1], chunk: raw, path: `/tjanster/${deepens[1]}` });
      else if (slugMatch) entries.push({ slug: slugMatch[1], chunk: raw });
    }

    if (entries.length === 0) {
      allResults.push({ page: "", file: `${kind}texter/${file}`, status: "no-slug", missing: [], total: 0 });
      continue;
    }

    for (const { slug, chunk, path } of entries) {
      if (only && !only.has(slug)) continue;
      const pagePath = path ?? `/${kind}/${slug}`;
      const page = prerenderContent(pagePath);
      if (!page) {
        allResults.push({ page: pagePath, file, status: "not-built", missing: [], total: 0 });
        continue;
      }

      const meningar = fields.flatMap((f) => {
        const val = extractField(chunk, f);
        return val ? toSentences(val) : [];
      });
      const liveText = norm([page.intro, ...page.paragraphs].join(" "));
      const accepted = pmAcceptedGaps[file] ?? [];
      const missing = meningar.filter((s) => !liveText.includes(norm(s)) && !accepted.includes(s));

      allResults.push({ page: pagePath, file, status: missing.length ? "missing" : "ok", missing, total: meningar.length });
    }
  }
}

/* ---------- 3) Guidetexter (/blogg/<slug>) ---------- */

/** Marknadschefens beslut 2026-10-06 (backlog 101, F1–F4): lydelserna i guiderna ändrades i koden; briefarna i guidetexter/ har
 *  fortfarande den gamla lydelsen och ändras av Innehåll. Då kan raden tas bort härifrån. */
const guideAcceptedGaps = [
  "Tillägg kan tillkomma vid komplex ställning, och det framgår alltid i offerten.",
  "Vad som ingår står alltid i offerten.",
  "Hängrännor och stuprör ses över eller byts.",
  "Berätta gärna redan när du bokar att taket är av eternit.",
  "Som privatperson kan du få ROT-avdrag på 30 % av arbetskostnaden, och vi drar av det direkt på fakturan.",
];

const guideDir = `${BRIEFROOT}/innehall/guidetexter`;
for (const file of readdirSync(resolve(guideDir)).filter((f) => f.endsWith(".md"))) {
  const raw = readFileSync(join(resolve(guideDir), file), "utf8").replace(/\r/g, "");
  const slug = raw.match(/\*\*Slug:\*\*\s*\/blogg\/([a-z0-9-]+)/)?.[1];
  if (!slug) {
    allResults.push({ page: "", file: `guidetexter/${file}`, status: "no-slug", missing: [], total: 0 });
    continue;
  }
  if (only && !only.has(slug)) continue;
  const page = prerenderContent(`/blogg/${slug}`);
  if (!page) {
    allResults.push({ page: `/blogg/${slug}`, file, status: "not-built", missing: [], total: 0 });
    continue;
  }
  const body = (raw.split(/\n---\n/).slice(1).join("\n---\n").split(/\n## Källor|\n## Ändringar mot /)[0].split(/\n- \*\*Ändrat \d{4}-\d{2}-\d{2}/)[0] ?? "")
    .split("\n")
    .map((l) => l.replace(/^\s*- /, ""))
    .join("\n");
  const meningar = toSentences(body);
  const liveText = norm([page.intro, ...page.paragraphs].join(" "));
  const missing = meningar.filter((s) => !liveText.includes(norm(s)) && !guideAcceptedGaps.includes(s));
  allResults.push({ page: `/blogg/${slug}`, file, status: statusOf(raw, meningar.length, missing.length, true), missing, total: meningar.length });
}

/* ---------- 4) Tjänst×ort-texter (/takbyte-<ort> m.fl., ortstexter/) ---------- */

const comboDir = `${BRIEFROOT}/innehall/ortstexter`;
for (const file of readdirSync(resolve(comboDir)).filter((f) => f.endsWith(".md") && !f.startsWith("_"))) {
  const raw = readFileSync(join(resolve(comboDir), file), "utf8").replace(/\r/g, "");
  const path = raw.match(/\*\*Slug:\*\*\s*(\/[a-z0-9-]+)/)?.[1];
  if (!path) {
    allResults.push({ page: "", file: `ortstexter/${file}`, status: "no-slug", missing: [], total: 0 });
    continue;
  }
  if (only && !only.has(path.slice(1))) continue;
  const page = prerenderContent(path);
  if (!page) {
    allResults.push({ page: path, file, status: "not-built", missing: [], total: 0 });
    continue;
  }
  const body = raw.split(/\n## Text\s*\n/)[1]?.split(/\n## /)[0] ?? "";
  const meningar = toSentences(body);
  const liveText = norm([page.intro, ...page.paragraphs].join(" "));
  const missing = meningar.filter((s) => !liveText.includes(norm(s)));
  // En brief utan Grind-rad blockerar aldrig (samma regel som områdestexterna): den räknas som "inte byggd" tills den godkänns
  // och en kodskriven text finns kvar (backlog 1cm: /takbyte-huddinge och -stockholm väntar på Marknadschefens grind).
  const coveredShare = meningar.length ? 1 - missing.length / meningar.length : 1;
  allResults.push({
    page: path,
    file,
    status: !meningar.length
      ? "ok"
      : !hasGrind(raw) && coveredShare < 0.5 && missing.length
        ? "not-built"
        : missing.length === meningar.length
          ? "not-built"
          : missing.length
            ? "missing"
            : "ok",
    missing,
    total: meningar.length,
  });
}

/* ---------- 5) Regiontexter (/omraden/<region>) ---------- */

// Valfri --region-dir <mapp>: regiontexterna ur en arbetskopia där pushdagens briefbyten redan är gjorda (kedjan före pushen). Utan flaggan gäller de riktiga briefarna.
const regionDirArgIdx = process.argv.indexOf("--region-dir");
const regionDir = regionDirArgIdx > -1 ? process.argv[regionDirArgIdx + 1] : `${BRIEFROOT}/innehall/regiontexter`;
for (const file of readdirSync(resolve(regionDir)).filter((f) => f.endsWith(".md") && !f.startsWith("_"))) {
  const raw = readFileSync(join(resolve(regionDir), file), "utf8").replace(/\r/g, "");
  const path = raw.match(/\*\*Slug:\*\*\s*(\/omraden\/[a-z0-9-]+)/)?.[1];
  if (!path) {
    allResults.push({ page: "", file: `regiontexter/${file}`, status: "no-slug", missing: [], total: 0 });
    continue;
  }
  if (only && !only.has(path.slice(1))) continue;
  const page = prerenderContent(path);
  const regionName = regionBySlug(path.slice("/omraden/".length));
  if (!page || !regionName || !regionTexts[regionName]) {
    allResults.push({ page: path, file, status: "not-built", missing: [], total: 0 });
    continue;
  }
  // Rena länklistor under "### Orter …" ersätts av sidans egen ortlista (härledd ur locations.ts) och
  // ingår inte. Meningar i samma avsnitt ingår (samma regel som scripts/import-region.ts).
  let inOrter = false;
  const isPureLinkList = (l: string) =>
    l.replace(/\[[^\]]+\]\([^)]+\)/g, "").replace(/\*\*[^*]+:\*\*/g, "").replace(/[·\s]/g, "") === "";
  const body = (raw.split(/\n## Regiontext[^\n]*\n/)[1]?.split(/\n## /)[0] ?? "")
    .split("\n")
    .filter((l) => {
      if (l.startsWith("### ")) inOrter = /^### Orter /.test(l);
      return !(inOrter && isPureLinkList(l.trim()));
    })
    .join("\n");
  const meningar = toSentences(body);
  const liveText = norm([page.intro, ...page.paragraphs].join(" "));
  const missing = meningar.filter((s) => !liveText.includes(norm(s)));
  allResults.push({ page: path, file, status: missing.length ? "missing" : "ok", missing, total: meningar.length });
}

/* ---------- Rapport ---------- */

const ok = allResults.filter((r) => r.status === "ok");
const missing = allResults.filter((r) => r.status === "missing");
const notBuilt = allResults.filter((r) => r.status === "not-built");
const noSlug = allResults.filter((r) => r.status === "no-slug");

console.log(`\nInnehålls-täckningskontroll — ${allResults.length} poster\n`);
console.log(`OK (full täckning): ${ok.length}`);
console.log(`SAKNAR MENINGAR: ${missing.length}`);
console.log(`INTE BYGGDA: ${notBuilt.length}`);
console.log(`UTAN TOLKNINGSBAR SLUG/SEKTION: ${noSlug.length}\n`);

for (const r of missing) {
  console.log(`${r.page} (${r.file}): ${r.total - r.missing.length} av ${r.total} meningar täckta`);
  for (const s of r.missing) console.log(`  - saknas: "${s.slice(0, 160)}${s.length > 160 ? "…" : ""}"`);
}

if (verbose) {
  console.log("\nInte byggda:");
  for (const r of notBuilt) console.log(`  - ${r.file} (${r.page})`);
  console.log("\nUtan tolkningsbar slug/sektion:");
  for (const r of noSlug) console.log(`  - ${r.file}`);
}

process.exitCode = missing.length ? 1 : 0;
