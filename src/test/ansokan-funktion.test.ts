// @vitest-environment node
/**
 * Karriärsidans ansökningar: functions/api/ansokan.ts (Vidar 2026-12-07, ansökningar till CRM, bara admin ser dem).
 * Inga anrop mot live: fetch är en låtsasfunktion. Provar att ansökan går till CRM:ets jobbansokan och ALDRIG till
 * lead-webhooken, validering, fältfälla, origin, hemligheten bara i headern, och att inga persondata loggas.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { hanteraAnsokan, onRequest, rensaAnsokan, OMRADEN, ARBETSFORMER } from "../../functions/api/ansokan";
import { STANDARD_WEBHOOK_URL } from "../../functions/api/forfragan";
import { KARRIAR_FORMULAR } from "@/data/karriar";

const HEMLIGHET = "prov-hemlighet-som-aldrig-far-synas";
const env = { ROSLAGSTAK_WEBHOOK_SECRET: HEMLIGHET };
const giltig = {
  namn: "Provperson Provsson",
  telefon: "070-111 22 33",
  epost: "prov@example.test",
  omrade: "Norra Stockholm",
  arbetsform: "Vet inte än",
  om_dig: "Har sålt solceller i tre år.",
  lank: "https://www.linkedin.com/in/prov",
  tjanst: "Säljare, Norra Stockholm",
};
const post = (kropp: unknown, huvuden: Record<string, string> = {}) =>
  new Request("https://roslagstak.se/api/ansokan", {
    method: "POST",
    headers: { "Content-Type": "application/json", ...huvuden },
    body: typeof kropp === "string" ? kropp : JSON.stringify(kropp),
  });
const crm = (status: number) => vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status }));
type Anrop = [string, RequestInit];

let loggar: unknown[][];
beforeEach(() => {
  loggar = [];
  vi.spyOn(console, "error").mockImplementation((...a) => void loggar.push(a));
});
afterEach(() => vi.restoreAllMocks());

describe("/api/ansokan", () => {
  it("en giltig ansökan går en gång till CRM:ets jobbansokan (aldrig lead-webhooken) med hemligheten i headern och en fast fältlista", async () => {
    const hamta = crm(201);
    const r = await hanteraAnsokan(post({ ...giltig, okant: "x", id: "klientens" }), env, hamta as unknown as typeof fetch);
    expect(r.status).toBe(200);
    expect(await r.json()).toEqual({ ok: true });
    expect(hamta).toHaveBeenCalledTimes(1);
    const [url, init] = hamta.mock.calls[0] as unknown as Anrop;
    expect(url).toBe(STANDARD_WEBHOOK_URL.replace("/roslagstak-webhook", "/jobbansokan"));
    expect(url).not.toContain("roslagstak-webhook");
    expect(url).not.toContain("booking-request");
    expect((init.headers as Record<string, string>)["X-Webhook-Secret"]).toBe(HEMLIGHET);
    const kropp = JSON.parse(String(init.body));
    expect(Object.keys(kropp).sort()).toEqual(["arbetsform", "created_at", "epost", "id", "lank", "namn", "om_dig", "omrade", "telefon", "tjanst"]);
    expect(kropp.id).not.toBe("klientens");
  });

  it("egen ansökningsadress i miljön används, annars samma värd som en egen webhook-adress", async () => {
    const a = crm(200);
    await hanteraAnsokan(post(giltig), { ...env, ROSLAGSTAK_ANSOKAN_URL: "https://x.test/egen" }, a as unknown as typeof fetch);
    expect((a.mock.calls[0] as unknown as Anrop)[0]).toBe("https://x.test/egen");
    const b = crm(200);
    await hanteraAnsokan(post(giltig), { ...env, ROSLAGSTAK_WEBHOOK_URL: "https://crm.test/api/public/roslagstak-webhook" }, b as unknown as typeof fetch);
    expect((b.mock.calls[0] as unknown as Anrop)[0]).toBe("https://crm.test/api/public/jobbansokan");
  });

  it("formulärets val är exakt de som funktionen godtar", () => {
    expect([...KARRIAR_FORMULAR.omrade]).toEqual([...OMRADEN]);
    expect([...KARRIAR_FORMULAR.arbetsform]).toEqual([...ARBETSFORMER]);
  });

  it("validering: namn, telefon, e-post, område, arbetsform och text krävs; en trasig länk släpps i stället för att avvisa", () => {
    expect(rensaAnsokan({ ...giltig, namn: " " })).toEqual({ ok: false, fel: "namn_saknas" });
    expect(rensaAnsokan({ ...giltig, telefon: "123" })).toEqual({ ok: false, fel: "telefon_ogiltig" });
    expect(rensaAnsokan({ ...giltig, epost: "ingen-snabel" })).toEqual({ ok: false, fel: "epost_ogiltig" });
    expect(rensaAnsokan({ ...giltig, omrade: "Göteborg" })).toEqual({ ok: false, fel: "ogiltigt_omrade" });
    expect(rensaAnsokan({ ...giltig, arbetsform: "Konsult" })).toEqual({ ok: false, fel: "ogiltig_arbetsform" });
    expect(rensaAnsokan({ ...giltig, om_dig: "" })).toEqual({ ok: false, fel: "om_dig_saknas" });
    const r = rensaAnsokan({ ...giltig, lank: "javascript:alert(1)", om_dig: "x".repeat(5000), tjanst: undefined });
    expect(r.ok && r.payload.lank).toBe(null);
    expect(r.ok && String(r.payload.om_dig).length).toBe(3000);
    expect(r.ok && r.payload.tjanst).toBe(null);
  });

  it("fältfällan: ifyllt dolt fält ger lyckat svar markerat ignorerad och inget skickas", async () => {
    const hamta = crm(201);
    const r = await hanteraAnsokan(post({ ...giltig, webbplats: "spam" }), env, hamta as unknown as typeof fetch);
    expect(await r.json()).toEqual({ ok: true, ignorerad: true });
    expect(hamta).not.toHaveBeenCalled();
  });

  it("ogiltig JSON 400, fel Content-Type 415, för stor kropp 413, främmande origin 403, andra metoder 405", async () => {
    const h = crm(201) as unknown as typeof fetch;
    expect((await hanteraAnsokan(post("{"), env, h)).status).toBe(400);
    expect((await hanteraAnsokan(post(giltig, { "Content-Type": "text/plain" }), env, h)).status).toBe(415);
    expect((await hanteraAnsokan(post({ ...giltig, om_dig: "x".repeat(20000) }), env, h)).status).toBe(413);
    expect((await hanteraAnsokan(post(giltig, { Origin: "https://ond.test" }), env, h)).status).toBe(403);
    expect((await hanteraAnsokan(post(giltig, { Origin: "https://www.roslagstak.se" }), env, h)).status).toBe(200);
    expect(onRequest().status).toBe(405);
  });

  it("saknad hemlighet ger 500 och inget anrop; 5xx ger nytt försök med samma id och sedan 502; 400 försöks inte om", async () => {
    const ingen = crm(201);
    expect((await hanteraAnsokan(post(giltig), {}, ingen as unknown as typeof fetch)).status).toBe(500);
    expect(ingen).not.toHaveBeenCalled();
    const fel = crm(503);
    expect((await hanteraAnsokan(post(giltig), env, fel as unknown as typeof fetch)).status).toBe(502);
    expect(fel).toHaveBeenCalledTimes(2);
    const ids = fel.mock.calls.map((c) => JSON.parse(String((c as unknown as Anrop)[1].body)).id);
    expect(ids[0]).toBe(ids[1]);
    const avvisad = crm(400);
    expect((await hanteraAnsokan(post(giltig), env, avvisad as unknown as typeof fetch)).status).toBe(502);
    expect(avvisad).toHaveBeenCalledTimes(1);
  });

  it("inga persondata eller hemligheten i loggar eller svar", async () => {
    for (const status of [201, 400, 503]) {
      const r = await hanteraAnsokan(post(giltig), env, crm(status) as unknown as typeof fetch);
      const text = (await r.text()) + JSON.stringify(loggar);
      for (const v of [HEMLIGHET, giltig.namn, giltig.telefon, giltig.epost, giltig.om_dig]) expect(text).not.toContain(v);
    }
  });
});
