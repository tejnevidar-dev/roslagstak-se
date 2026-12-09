/**
 * verify:local med återställning (grindsvar 445).
 *
 * Kör samma kedja som förut: typecheck, verify (prebuild + build + postbuild), innehållstäckning och brödsmulor.
 * prebuild skriver om incheckade genererade filer (sitemap.xml, location-index.ts, sitemap-lastmod.json, ortfilerna m.fl.).
 * Efteråt återställs de av dem som var rena före körningen, så att trädet blir rent igen.
 * Det sker också när en kontroll fallerar. Filer som redan var ändrade före körningen rörs aldrig.
 * Cloudflare kör "build" (med prebuild) och berörs inte av det här skriptet.
 *
 * BEHALL_GENERERADE=1 hoppar över återställningen (när en generatorändring ska checkas in).
 */
import { spawnSync } from "node:child_process";

const STEG = [
  "bun run typecheck",
  "bun run verify",
  "bun scripts/content-coverage-check.ts",
  "bun scripts/check-breadcrumbs.mjs",
];

/** Incheckade filer och mappar som prebuild skriver. */
const GENERERADE = [
  "public/sitemap.xml",
  "src/data/location-index.ts",
  "src/data/sitemap-lastmod.json",
  "src/data/locations-light.ts",
  "src/data/combo-keys.ts",
  "src/data/home-guide-cards.ts",
  "src/data/orter/",
  "src/data/combos/",
];

const git = (args) => spawnSync("git", args, { encoding: "utf8" });
const arGenererad = (p) => GENERERADE.some((g) => (g.endsWith("/") ? p.startsWith(g) : p === g));

/** Ändrade eller borttagna incheckade filer (porcelain v1, -z). */
function smutsiga() {
  const r = git(["status", "--porcelain", "-z", "--untracked-files=no", "--", ...GENERERADE]);
  if (r.status !== 0) throw new Error(`git status misslyckades: ${r.stderr}`);
  return new Set(r.stdout.split("\0").filter(Boolean).map((rad) => rad.slice(3)));
}

const foreKorning = smutsiga();
if (foreKorning.size) console.log(`[verify-local] redan ändrade före körningen, rörs inte: ${[...foreKorning].join(", ")}`);

let kod = 0;
try {
  for (const steg of STEG) {
    console.log(`[verify-local] ${steg}`);
    const r = spawnSync(steg, { stdio: "inherit", shell: true });
    if (r.status !== 0) {
      kod = r.status ?? 1;
      console.error(`[verify-local] steget fallerade (${kod}): ${steg}`);
      break;
    }
  }
} finally {
  if (process.env.BEHALL_GENERERADE === "1") {
    console.log("[verify-local] BEHALL_GENERERADE=1: de genererade filerna lämnas som de är");
  } else {
    const aterstall = [...smutsiga()].filter((p) => arGenererad(p) && !foreKorning.has(p));
    if (aterstall.length) {
      const r = git(["checkout", "--", ...aterstall]);
      if (r.status !== 0) {
        console.error(`[verify-local] återställningen misslyckades: ${r.stderr}`);
        kod = kod || 1;
      } else {
        console.log(`[verify-local] återställde ${aterstall.length} genererade filer`);
      }
    } else {
      console.log("[verify-local] inga genererade filer att återställa");
    }
  }
}
process.exit(kod);
