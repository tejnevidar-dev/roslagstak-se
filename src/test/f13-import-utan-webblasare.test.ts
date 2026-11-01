// @vitest-environment node
/**
 * Gren 199, F13 etapp 0 (plan-f13-hydrering.md): alla sidmoduler och appens rötter går att importera utan webbläsare (ingen window, document eller localStorage vid import),
 * som förarbete till förrendering med Reacts server-API. Ingen synlig ändring.
 */
import { beforeAll, describe, expect, it, vi } from "vitest";
import { readdirSync } from "node:fs";
import { resolve } from "node:path";

const sidor = readdirSync(resolve(__dirname, "../pages")).filter((f) => /\.tsx$/.test(f));
describe("F13 etapp 0: import utan webbläsare", () => {
  // supabase-klienten skapas vid import och kräver adress och nyckel; provvärden räcker, inget nätanrop görs
  beforeAll(() => {
    vi.stubEnv("VITE_SUPABASE_URL", "https://prov.invalid");
    vi.stubEnv("VITE_SUPABASE_PUBLISHABLE_KEY", "prov-nyckel");
  });
  it("testet körs utan webbläsare", () => {
    expect(typeof window).toBe("undefined");
    expect(typeof document).toBe("undefined");
  });
  for (const f of sidor)
    it(`src/pages/${f} går att importera`, async () => {
      await expect(import(/* @vite-ignore */ `../pages/${f}`)).resolves.toBeDefined();
    }, 30000);
  it("App.tsx går att importera", async () => {
    await expect(import("../App")).resolves.toBeDefined();
  }, 30000);
});
