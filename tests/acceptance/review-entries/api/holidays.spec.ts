import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { addEntryOk, dateOf, hoursOf, rows } from "../support/data";
import { bearer, ensureIdp, uniqueUser } from "../support/idp";

// The Holidays stand-in on 9182 (application-acceptance.properties points holidays.v3 there).
// This file alone owns the port, and its tests run one after another.
test.describe.configure({ mode: "serial" });

type Mode = "ok" | "error" | "stall";
let mode: Mode = "ok";
let received: string[] = [];
let server: Server;

test.beforeAll(async () => {
  await ensureIdp();
  server = createServer((req, res) => {
    received.push(req.url ?? "");
    if (mode === "stall") return; // never answers: the client's timeout ends it
    if (mode === "error") {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end("{}");
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify([
        {
          date: "2018-12-25",
          localName: "Christmas Day",
          name: "Christmas Day",
          countryCode: "NZ",
          global: true,
          types: ["Public"],
        },
      ]),
    );
  });
  await new Promise<void>((resolve) => server.listen(9182, "127.0.0.1", resolve));
});

test.afterAll(() => {
  server.closeAllConnections();
  server.close();
});

test.beforeEach(() => {
  mode = "ok";
  received = [];
});

// case: CGNZ93-C-0012@v1
test("[CGNZ93-C-0012] a date the Holidays service lists is marked as a public holiday", async ({
  request,
}) => {
  const me = uniqueUser("holiday");
  const res = await request.get("/api/holidays?year=2018", { headers: bearer(me, "Reader") });
  expect(res.status()).toBe(200);
  const list = rows(await res.json());
  const dates = list.map(dateOf);
  expect(dates).toContain("2018-12-25");
  expect(dates).not.toContain("2018-12-26");
});

// case: CGNZ93-C-0013@v1
test("[CGNZ93-C-0013] the request to the Holidays service uses the configured country code", async ({
  request,
}) => {
  const me = uniqueUser("country");
  const res = await request.get("/api/holidays?year=2018", { headers: bearer(me, "Reader") });
  expect(res.status()).toBe(200);
  expect(received).toContain("/api/v3/PublicHolidays/2018/NZ");
  // the same code for another user, who gives none
  const other = uniqueUser("country2");
  await request.get("/api/holidays?year=2018", { headers: bearer(other, "Admin") });
  expect(received.every((p) => p === "/api/v3/PublicHolidays/2018/NZ")).toBe(true);
});

async function totalsStillShown(request: import("@playwright/test").APIRequestContext) {
  const me = uniqueUser("down");
  await addEntryOk(request, me, { date: "2018-12-25", hours: 6 });
  const headers = bearer(me, "Reader");
  const hol = await request.get("/api/holidays?year=2018", { headers, timeout: 25_000 });
  expect(hol.status()).toBe(200);
  expect(rows(await hol.json())).toEqual([]);
  const totals = await request.get("/api/entries/daily-totals", { headers });
  expect(totals.status()).toBe(200);
  const day = rows(await totals.json()).find((r) => dateOf(r) === "2018-12-25");
  expect(day && hoursOf(day)).toBe(6);
}

function failureLogged(): boolean {
  const log = readFileSync(process.env.ACCEPTANCE_BACKEND_LOG!, "utf8");
  return log.split("\n").some((l) => /holiday/i.test(l) && /warn|error/i.test(l));
}

// case: CGNZ93-C-0014@v1
test("[CGNZ93-C-0014] a failing Holidays service leaves the totals without marks and logs it", async ({
  request,
}) => {
  mode = "error";
  await totalsStillShown(request);
  expect(received.length).toBeGreaterThan(0);
  await expect.poll(failureLogged).toBe(true);
});

// case: CGNZ93-C-0014@v1
test("[CGNZ93-C-0014] a timing-out Holidays service leaves the totals without marks", async ({
  request,
}) => {
  test.setTimeout(60_000);
  mode = "stall";
  await totalsStillShown(request);
  await expect.poll(failureLogged).toBe(true);
});
