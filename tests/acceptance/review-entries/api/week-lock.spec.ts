import { expect, test } from "@playwright/test";
import { addEntry, addEntryOk } from "../support/data";
import { bearer, ensureIdp, uniqueUser } from "../support/idp";

test.beforeAll(ensureIdp);

// case: CGNZ93-C-0015@v1
test("[CGNZ93-C-0015] adding or changing an entry in a locked week is refused", async ({
  request,
}) => {
  const me = uniqueUser("locked");
  const admin = uniqueUser("admin");
  await addEntryOk(request, me, { date: "2019-09-11", hours: 2, note: "before lock" });
  const lock = await request.post("/api/weeks/2019-09-09/lock", {
    headers: bearer(admin, "Admin"),
  });
  expect(lock.status()).toBeLessThan(300);

  // a new entry in that week
  const added = await addEntry(request, me, { date: "2019-09-12", hours: 1 });
  expect(added.status()).toBeGreaterThanOrEqual(400);
  expect(added.status()).toBeLessThan(500);
  // the existing entry cannot be changed
  const list = await request.get("/api/entries", { headers: bearer(me, "Reader") });
  const before = (await list.json()) as unknown;
  const entry = JSON.stringify(before).match(/"id":\s*(\d+)/);
  expect(entry, "the existing entry has an id").not.toBeNull();
  const changed = await request.put(`/api/time-entries/${entry![1]}`, {
    headers: bearer(me, "Reader"),
    data: { date: "2019-09-11", hours: 5, note: "after lock" },
  });
  expect(changed.status()).toBeGreaterThanOrEqual(400);
  expect(changed.status()).toBeLessThan(500);
  // stored data is unchanged
  const after = await request.get("/api/entries", { headers: bearer(me, "Reader") });
  expect(await after.json()).toEqual(before);
});

// case: CGNZ93-C-0016@v1
test("[CGNZ93-C-0016] a Reader's week lock is answered 403 and locks nothing", async ({
  request,
}) => {
  const reader = uniqueUser("reader");
  const res = await request.post("/api/weeks/2019-10-07/lock", {
    headers: bearer(reader, "Reader"),
  });
  expect(res.status()).toBe(403);
  // nothing is locked: the same week still takes an entry
  const entry = await addEntry(request, reader, { date: "2019-10-08", hours: 1 });
  expect(entry.status()).toBeLessThan(300);
});

// case: CGNZ93-C-0017@v1
test("[CGNZ93-C-0017] a lock by an Admin is stored with the week start, the Admin and the time", async ({
  request,
}) => {
  const admin = uniqueUser("admin");
  const res = await request.post("/api/weeks/2019-11-04/lock", {
    headers: bearer(admin, "Admin"),
  });
  expect(res.status()).toBeLessThan(300);
  // the row is read back through the application: the lock answers with what was stored
  const stored = (await res.json()) as Record<string, unknown>;
  expect(String(stored.weekStart ?? stored.week_start)).toBe("2019-11-04");
  expect(String(stored.lockedBy ?? stored.locked_by)).toBe(admin);
  const at = Date.parse(String(stored.lockedAt ?? stored.locked_at));
  expect(Math.abs(Date.now() - at)).toBeLessThan(5 * 60_000);
  // and the week is now closed to entries
  const entry = await addEntry(request, uniqueUser("u"), { date: "2019-11-05", hours: 1 });
  expect(entry.status()).toBeGreaterThanOrEqual(400);
});
