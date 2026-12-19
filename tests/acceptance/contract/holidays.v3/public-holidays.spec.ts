import { test, expect } from "@playwright/test";

// Contract test for holidays.v3: GET /api/v3/PublicHolidays/{year}/{countryCode}.
// Calls the stub at VORTEX_STUB_URL_HOLIDAYS_V3, which checks each request against the contract.
const base = process.env.VORTEX_STUB_URL_HOLIDAYS_V3;

test.describe("holidays.v3 GET /api/v3/PublicHolidays/{year}/{countryCode}", () => {
  test.skip(!base, "VORTEX_STUB_URL_HOLIDAYS_V3 is not set");

  test("200 returns an array of public holidays with the declared fields", async ({ request }) => {
    const res = await request.get(`${base}/api/v3/PublicHolidays/2026/SG`);
    expect(res.status()).toBe(200);
    expect(res.headers()["content-type"]).toContain("application/json");
    const body = await res.json();
    expect(Array.isArray(body)).toBe(true);
    for (const h of body) {
      expect(typeof h.date).toBe("string");
      expect(h.date).toMatch(/^\d{4}-\d{2}-\d{2}$/);
      expect(typeof h.localName).toBe("string");
      expect(typeof h.name).toBe("string");
      expect(typeof h.countryCode).toBe("string");
      expect(typeof h.fixed).toBe("boolean");
      expect(typeof h.global).toBe("boolean");
      expect(Array.isArray(h.types)).toBe(true);
      for (const t of h.types) expect(typeof t).toBe("string");
      if (h.counties !== undefined && h.counties !== null) {
        expect(Array.isArray(h.counties)).toBe(true);
      }
      if (h.launchYear !== undefined && h.launchYear !== null) {
        expect(Number.isInteger(h.launchYear)).toBe(true);
      }
    }
  });

  test("404 for an unknown country", async ({ request }) => {
    const res = await request.get(`${base}/api/v3/PublicHolidays/2026/ZZ`);
    // The contract declares 404 "Unknown country." with no body schema, so the status is the check;
    // the refusal must not carry a holiday list.
    expect(res.status()).toBe(404);
    const text = await res.text();
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(text);
    } catch {
      // a non-JSON or empty body is allowed: the contract declares none
    }
    expect(Array.isArray(parsed)).toBe(false);
  });
});
