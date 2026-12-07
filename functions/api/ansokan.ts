// Jobbansökningar från karriärsidan /karriar (Vidar 2026-12-07: "bygga en funktion som gör att dom landar i crmet",
// "den delen i systemet ska endast vara synlig för admin").
// Samma mönster som /api/forfragan: validera, bygg om kroppen från en fast fältlista och skicka server till server till CRM:et
// med den befintliga hemligheten i headern X-Webhook-Secret. Men en ANNAN mottagare: CRM:ets /api/public/jobbansokan, som sparar
// i en egen tabell som bara admin ser. En ansökan blir aldrig en lead och syns aldrig för säljare.
// Hemligheten ligger bara som miljövariabel i Cloudflare Pages. Ingen persondata loggas: bara händelse och statuskod.
import { FALLA_FALT, MAX_KROPP_BYTES, STANDARD_WEBHOOK_URL } from "./forfragan";

export interface Env {
  ROSLAGSTAK_WEBHOOK_SECRET?: string;
  /** Valfritt: webhook-adressen för förfrågningar. Ansökningsadressen härleds ur samma värd. */
  ROSLAGSTAK_WEBHOOK_URL?: string;
  /** Valfritt: en egen adress för ansökningar. */
  ROSLAGSTAK_ANSOKAN_URL?: string;
}

export const ANSOKAN_PATH = "/api/public/jobbansokan";
// Måste vara samma värden som formulärets (src/data/karriar.ts, KARRIAR_FORMULAR) och CRM:ets kontroll.
export const OMRADEN = ["Norra Stockholm", "Södra Stockholm", "Båda områdena"] as const;
export const ARBETSFORMER = ["Anställd", "Eget företag med F-skatt", "Vet inte än"] as const;
const TILLATNA_VARDAR = new Set(["roslagstak.se", "www.roslagstak.se"]);
const TIMEOUT_MS = 7000;

const svar = (status: number, kropp: Record<string, unknown>) =>
  new Response(JSON.stringify(kropp), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" },
  });

const logga = (handelse: string, status?: number) => console.error(JSON.stringify({ funktion: "ansokan", handelse, status, tid: new Date().toISOString() }));

const kort = (v: unknown, max: number): string | null => (typeof v === "string" && v.trim() !== "" ? v.trim().slice(0, max) : null);

type Rensad = { ok: true; payload: Record<string, unknown> } | { ok: false; fel: string };

/** Bygger kroppen till CRM ur den inkomna. Okända fält släpps, id och tid sätts här. */
export const rensaAnsokan = (indata: unknown): Rensad => {
  if (!indata || typeof indata !== "object" || Array.isArray(indata)) return { ok: false, fel: "ogiltig_kropp" };
  const i = indata as Record<string, unknown>;
  const namn = kort(i.namn, 255);
  const telefon = kort(i.telefon, 64);
  const epost = kort(i.epost, 255);
  const om_dig = kort(i.om_dig, 3000);
  if (!namn) return { ok: false, fel: "namn_saknas" };
  if (!telefon || telefon.replace(/\D/g, "").length < 6) return { ok: false, fel: "telefon_ogiltig" };
  if (!epost || !epost.includes("@")) return { ok: false, fel: "epost_ogiltig" };
  if (typeof i.omrade !== "string" || !(OMRADEN as readonly string[]).includes(i.omrade)) return { ok: false, fel: "ogiltigt_omrade" };
  if (typeof i.arbetsform !== "string" || !(ARBETSFORMER as readonly string[]).includes(i.arbetsform)) return { ok: false, fel: "ogiltig_arbetsform" };
  if (!om_dig) return { ok: false, fel: "om_dig_saknas" };
  // Länken är valfri. Bara http(s), annars släpps den (en ansökan avvisas aldrig för en trasig länk).
  const lankRa = kort(i.lank, 500);
  const lank = lankRa && /^https?:\/\/\S+$/i.test(lankRa) ? lankRa : null;
  return {
    ok: true,
    payload: {
      id: crypto.randomUUID(),
      created_at: new Date().toISOString(),
      namn,
      telefon,
      epost,
      omrade: i.omrade,
      arbetsform: i.arbetsform,
      om_dig,
      lank,
      tjanst: kort(i.tjanst, 200),
    },
  };
};

const originOk = (request: Request): boolean => {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  try {
    const u = new URL(origin);
    return TILLATNA_VARDAR.has(u.hostname) || u.origin === new URL(request.url).origin;
  } catch {
    return false;
  }
};

const skickaTillCrm = async (url: string, hemlighet: string, payload: Record<string, unknown>, hamta: typeof fetch): Promise<number | null> => {
  for (let forsok = 0; forsok < 2; forsok++) {
    const ac = new AbortController();
    const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
    try {
      const r = await hamta(url, {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-Webhook-Secret": hemlighet },
        body: JSON.stringify(payload),
        signal: ac.signal,
      });
      if (r.status < 500) return r.status;
      logga("crm_5xx", r.status);
    } catch {
      logga("crm_natverksfel");
    } finally {
      clearTimeout(timer);
    }
    // Andra försöket använder samma id, så CRM:ets dubblettskydd (unikt id) tar hand om en retur som kom fram.
  }
  return null;
};

export const hanteraAnsokan = async (request: Request, env: Env, hamta: typeof fetch = fetch): Promise<Response> => {
  if (!originOk(request)) return svar(403, { ok: false, fel: "origin" });
  if (!(request.headers.get("content-type") ?? "").toLowerCase().includes("application/json")) return svar(415, { ok: false, fel: "content_type" });
  const langd = Number(request.headers.get("content-length") ?? "0");
  if (langd > MAX_KROPP_BYTES) return svar(413, { ok: false, fel: "for_stor" });
  const text = await request.text();
  if (new TextEncoder().encode(text).length > MAX_KROPP_BYTES) return svar(413, { ok: false, fel: "for_stor" });

  let indata: unknown;
  try {
    indata = JSON.parse(text);
  } catch {
    return svar(400, { ok: false, fel: "ogiltig_json" });
  }

  // Fältfällan: ett ifyllt dolt fält betyder en bot. Svara som om det gått bra och skicka ingenting.
  const falla = indata && typeof indata === "object" ? (indata as Record<string, unknown>)[FALLA_FALT] : undefined;
  if (typeof falla === "string" && falla.trim() !== "") {
    logga("falla");
    return svar(200, { ok: true, ignorerad: true });
  }

  const r = rensaAnsokan(indata);
  if ("fel" in r) return svar(400, { ok: false, fel: r.fel });

  const hemlighet = env.ROSLAGSTAK_WEBHOOK_SECRET;
  if (!hemlighet) {
    logga("hemlighet_saknas");
    return svar(500, { ok: false, fel: "ej_konfigurerad" });
  }

  const webhook = env.ROSLAGSTAK_WEBHOOK_URL || STANDARD_WEBHOOK_URL;
  const mal = env.ROSLAGSTAK_ANSOKAN_URL || webhook.replace(/\/api\/public\/[^/]+$/, ANSOKAN_PATH);
  const status = await skickaTillCrm(mal, hemlighet, r.payload, hamta);
  if (status === 200 || status === 201) return svar(200, { ok: true });
  logga("crm_avvisade", status ?? undefined);
  return svar(502, { ok: false, fel: status === null ? "mottagaren_svarar_inte" : "mottagaren_avvisade" });
};

export const onRequestPost = ({ request, env }: { request: Request; env: Env }) => hanteraAnsokan(request, env);

/** Alla andra metoder än POST. */
export const onRequest = () => svar(405, { ok: false, fel: "metod" });
