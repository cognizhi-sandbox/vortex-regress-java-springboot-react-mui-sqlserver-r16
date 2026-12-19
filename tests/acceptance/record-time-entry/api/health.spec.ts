import { expect, test } from "@playwright/test";
import { bearer, ensureIdp, uniqueUser } from "../../review-entries/support/idp";

test.beforeAll(ensureIdp);

// case: CGNZ93-C-0021@v1
test("[CGNZ93-C-0021] the Actuator health endpoint answers 200 with status UP", async ({
  request,
}) => {
  const res = await request.get("/actuator/health");
  expect(res.status()).toBe(200);
  expect(((await res.json()) as { status: string }).status).toBe("UP");
});

function savedCounter(text: string): number {
  const re = /^(\w*(?:saved|time_entr|entries)\w*?)(?:\{[^}]*\})?\s+([0-9.eE+-]+)\s*$/gm;
  let total = 0;
  let found = false;
  for (const m of text.matchAll(re)) {
    if (/_total$|_count$/.test(m[1]) || /saved/.test(m[1])) {
      total += Number(m[2]);
      found = true;
    }
  }
  expect(found, "a saved-entries counter is in /actuator/prometheus").toBe(true);
  return total;
}

// case: CGNZ93-C-0022@v1
test("[CGNZ93-C-0022] the saved-entries counter increases by one per save", async ({ request }) => {
  const read = async () => {
    const res = await request.get("/actuator/prometheus");
    expect(res.status()).toBe(200);
    return savedCounter(await res.text());
  };
  const before = await read();
  const save = await request.post("/api/time-entries", {
    headers: bearer(uniqueUser("counter"), "Reader"),
    data: { date: "2017-04-04", hours: 1, note: "counter" },
  });
  expect(save.status(), await save.text()).toBeLessThan(300);
  expect(await read()).toBe(before + 1);
});
