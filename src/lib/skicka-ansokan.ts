// Skickar en ansökan från karriärsidan (/karriar). Går ALDRIG till /api/forfragan: den vägen skapar leads i CRM,
// och en jobbansökan är ingen kund. Ingen GA4-händelse generate_lead av samma skäl (den styr annonsbudarna).
// Vidar 2026-12-07: ansökningarna ska landa i CRM, bara synliga för admin. Mottagaren är Pages-funktionen
// functions/api/ansokan.ts, som skickar vidare till CRM:ets /api/public/jobbansokan. Lokalt (ingen Pages-funktion) svarar
// servern 404 och formuläret visar felmeddelandet.
import { FALLA_FALT } from "../../functions/api/forfragan";

export const ANSOKAN_URL = "/api/ansokan";

export interface Ansokan {
  namn: string;
  telefon: string;
  epost: string;
  omrade: string;
  arbetsform: string;
  om_dig: string;
  lank: string | null;
  tjanst: string | null;
}

export const skickaAnsokan = async (ansokan: Ansokan, formular?: HTMLFormElement | null): Promise<{ error: Error | null }> => {
  const falla = formular?.elements.namedItem(FALLA_FALT);
  try {
    const r = await fetch(ANSOKAN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...ansokan, [FALLA_FALT]: falla instanceof HTMLInputElement ? falla.value : "" }),
    });
    if (!r.ok) return { error: new Error(`ansokan ${r.status}`) };
    const svar = (await r.json().catch(() => null)) as { ok?: boolean } | null;
    return { error: svar?.ok ? null : new Error("ansokan: oväntat svar") };
  } catch (e) {
    return { error: e instanceof Error ? e : new Error("ansokan: nätverksfel") };
  }
};
