import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { createServer, type Server } from "node:http";
import { dateOf, rows } from "../../review-entries/support/data";
import { bearer, ensureIdp, uniqueUser } from "../../review-entries/support/idp";

// The Notification stand-in on 9183 (application-acceptance.properties points notification.v1
// there). This file alone owns the port, and its tests run one after another.
test.describe.configure({ mode: "serial" });

type Mode = "ok" | "error" | "stall";
let mode: Mode = "ok";
let delayMs = 0;
let received: { method: string; url: string }[] = [];
let server: Server;

test.beforeAll(async () => {
  await ensureIdp();
  server = createServer((req, res) => {
    req.resume();
    received.push({ method: req.method ?? "", url: req.url ?? "" });
    if (mode === "stall") return;
    setTimeout(() => {
      if (mode === "error") {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end("{}");
        return;
      }
      res.writeHead(202, { "Content-Type": "application/json" });
      res.end("{}");
    }, delayMs);
  });
  await new Promise<void>((resolve) => server.listen(9183, "127.0.0.1", resolve));
});

test.afterAll(() => {
  server.closeAllConnections();
  server.close();
});

test.beforeEach(() => {
  mode = "ok";
  delayMs = 0;
  received = [];
});

const log = () => readFileSync(process.env.ACCEPTANCE_BACKEND_LOG!, "utf8");

async function save(
  request: import("@playwright/test").APIRequestContext,
  sub: string,
  data: Record<string, unknown>,
) {
  return request.post("/api/time-entries", {
    headers: bearer(sub, "Reader"),
    data,
    timeout: 25_000,
  });
}

async function mine(request: import("@playwright/test").APIRequestContext, sub: string) {
  const res = await request.get("/api/entries?size=100", { headers: bearer(sub, "Reader") });
  expect(res.status()).toBe(200);
  return rows(await res.json());
}

const noteOf = (r: Record<string, unknown>) => String(r.note ?? "");
const isoDay = (offset: number) => {
  const d = new Date(Date.now() + offset * 86_400_000);
  return d.toISOString().slice(0, 10);
};

// case: CGNZ93-C-0020@v1
test("[CGNZ93-C-0020] a valid save answers within one second", async ({ request }) => {
  delayMs = 300; // the Notification service's normal delay
  const me = uniqueUser("timing");
  for (let i = 0; i < 5; i++) {
    const start = Date.now();
    const res = await save(request, me, { date: "2017-05-02", hours: 1, note: `t${i}` });
    const took = Date.now() - start;
    expect(res.status(), await res.text()).toBeLessThan(300);
    expect(took).toBeLessThan(1000);
  }
});

// case: CGNZ93-C-0023@v1
test("[CGNZ93-C-0023] exactly one log line is written for a save", async ({ request }) => {
  const me = uniqueUser("logline");
  const before = log().split("\n").filter((l) => l.includes(me)).length;
  const res = await save(request, me, { date: "2017-05-03", hours: 1, note: "log" });
  expect(res.status(), await res.text()).toBeLessThan(300);
  const after = log().split("\n").filter((l) => l.includes(me)).length;
  expect(after - before).toBe(1);
});

// case: CGNZ93-C-0026@v1
test("[CGNZ93-C-0026] the stored note is tidied, by the API and by an update", async ({
  request,
}) => {
  const me = uniqueUser("tidy");
  const res = await save(request, me, { date: "2017-05-04", hours: 1, note: "  worked   on  report " });
  expect(res.status(), await res.text()).toBeLessThan(300);
  const first = await mine(request, me);
  expect(first.map(noteOf)).toEqual(["worked on report"]);

  // an update of the note goes through the same trigger
  const id = (first[0] as Record<string, unknown>).id;
  const put = await request.put(`/api/time-entries/${id}`, {
    headers: bearer(me, "Reader"),
    data: { date: "2017-05-04", hours: 1, note: " worked   on report  " },
  });
  expect(put.status(), await put.text()).toBeLessThan(300);
  expect((await mine(request, me)).map(noteOf)).toEqual(["worked on report"]);
});

// case: CGNZ93-C-0027@v1
test("[CGNZ93-C-0027] a saved entry holds the owner, date, hours, note and created time", async ({
  request,
}) => {
  const me = uniqueUser("owner");
  const res = await save(request, me, { date: "2017-05-05", hours: 3.5, note: "stored" });
  expect(res.status(), await res.text()).toBeLessThan(300);
  const list = await mine(request, me);
  expect(list).toHaveLength(1);
  const row = list[0];
  expect(dateOf(row)).toBe("2017-05-05");
  expect(Number(row.hours)).toBe(3.5);
  expect(row.note).toBe("stored");
  expect(String(row.owner ?? row.ownerSub ?? row.userId ?? row.createdBy ?? "")).toBe(me);
  expect(Number.isNaN(Date.parse(String(row.createdAt ?? row.created_at)))).toBe(false);
});

// case: CGNZ93-C-0028@v1
test("[CGNZ93-C-0028] hours 0 and 25 are rejected naming the hours rule and nothing is stored", async ({
  request,
}) => {
  const me = uniqueUser("hours");
  for (const hours of [0, 25]) {
    const res = await save(request, me, { date: "2017-05-08", hours, note: "bad" });
    expect(res.status()).toBe(400);
    const body = (await res.json()) as Record<string, unknown>;
    expect(JSON.stringify(body).toLowerCase()).toContain("hours");
    expect(typeof body.title === "string" || typeof body.detail === "string").toBe(true);
  }
  expect(await mine(request, me)).toEqual([]);
});

// case: CGNZ93-C-0029@v1
test("[CGNZ93-C-0029] a future date is rejected naming the date rule and nothing is stored", async ({
  request,
}) => {
  const me = uniqueUser("future");
  const res = await save(request, me, { date: isoDay(2), hours: 1, note: "future" });
  expect(res.status()).toBe(400);
  expect(JSON.stringify(await res.json()).toLowerCase()).toContain("date");
  expect(await mine(request, me)).toEqual([]);
});

// case: CGNZ93-C-0030@v1
test("[CGNZ93-C-0030] a second entry on the same date is stored", async ({ request }) => {
  const me = uniqueUser("twice");
  for (const note of ["first", "second"]) {
    const res = await save(request, me, { date: "2017-05-09", hours: 1, note });
    expect(res.status(), await res.text()).toBeLessThan(300);
  }
  const onDate = (await mine(request, me)).filter((r) => dateOf(r) === "2017-05-09");
  expect(onDate).toHaveLength(2);
});

// case: CGNZ93-C-0033@v1
test("[CGNZ93-C-0033] a save into a locked week is rejected saying so and nothing is stored", async ({
  request,
}) => {
  const me = uniqueUser("locked");
  const lock = await request.post("/api/weeks/2017-05-15/lock", {
    headers: bearer(uniqueUser("admin"), "Admin"),
  });
  expect(lock.status()).toBeLessThan(300);
  const res = await save(request, me, { date: "2017-05-17", hours: 1, note: "late" });
  expect(res.status()).toBeGreaterThanOrEqual(400);
  expect(res.status()).toBeLessThan(500);
  expect(JSON.stringify(await res.json()).toLowerCase()).toMatch(/lock/);
  expect((await mine(request, me)).filter((r) => dateOf(r) === "2017-05-17")).toEqual([]);
});

// case: CGNZ93-C-0034@v1
test("[CGNZ93-C-0034] the entry stays saved when Notification fails, and the failure is logged", async ({
  request,
}) => {
  for (const failure of ["error", "stall"] as const) {
    mode = failure;
    const me = uniqueUser(`notif-${failure}`);
    const res = await save(request, me, { date: "2017-05-10", hours: 1, note: failure });
    expect(res.status(), await res.text()).toBeLessThan(300);
    const list = await mine(request, me);
    expect(list.map(noteOf)).toEqual([failure]);
    const logged = log()
      .split("\n")
      .some((l) => /notification/i.test(l) && /warn|error/i.test(l));
    expect(logged).toBe(true);
  }
});

// case: CGNZ93-C-0035@v1
test("[CGNZ93-C-0035] POST /v1/notifications is called once per save", async ({ request }) => {
  const res = await save(request, uniqueUser("notify"), { date: "2017-05-11", hours: 1, note: "n" });
  expect(res.status(), await res.text()).toBeLessThan(300);
  await expect
    .poll(() => received.filter((r) => r.method === "POST" && r.url === "/v1/notifications").length)
    .toBe(1);
  expect(received).toHaveLength(1);
});
