import { expect, test } from "@playwright/test";
import { bearer, ensureIdp, uniqueUser } from "../../review-entries/support/idp";

test.beforeAll(ensureIdp);

const entry = { date: "2017-03-07", hours: 1, note: "access" };

// case: CGNZ93-C-0018@v1
test("[CGNZ93-C-0018] a request with no token is answered 401", async ({ request }) => {
  const post = await request.post("/api/time-entries", { data: entry });
  expect(post.status()).toBe(401);
  const get = await request.get("/api/entries");
  expect(get.status()).toBe(401);
});

// case: CGNZ93-C-0019@v1
test("[CGNZ93-C-0019] a token with neither Admin nor Reader is answered 403", async ({
  request,
}) => {
  const headers = bearer(uniqueUser("norole"), "Visitor");
  const post = await request.post("/api/time-entries", { headers, data: entry });
  expect(post.status()).toBe(403);
  const get = await request.get("/api/entries", { headers });
  expect(get.status()).toBe(403);
});

// case: CGNZ93-C-0024@v1
test("[CGNZ93-C-0024] a Reader is refused everyone's entries and a week lock with 403", async ({
  request,
}) => {
  const headers = bearer(uniqueUser("reader"), "Reader");
  const all = await request.get("/api/entries?scope=all", { headers });
  expect(all.status()).toBe(403);
  const lock = await request.post("/api/weeks/2017-03-06/lock", { headers });
  expect(lock.status()).toBe(403);
});

// case: CGNZ93-C-0025@v1
test("[CGNZ93-C-0025] an Admin receives the entries of all users", async ({ request }) => {
  const a = uniqueUser("alice");
  const b = uniqueUser("bob");
  for (const [sub, note] of [
    [a, `note-${a}`],
    [b, `note-${b}`],
  ]) {
    const res = await request.post("/api/time-entries", {
      headers: bearer(sub, "Reader"),
      data: { date: "2017-03-08", hours: 2, note },
    });
    expect(res.status(), await res.text()).toBeLessThan(300);
  }
  const res = await request.get("/api/entries?scope=all&size=100", {
    headers: bearer(uniqueUser("admin"), "Admin"),
  });
  expect(res.status()).toBe(200);
  const text = JSON.stringify(await res.json());
  expect(text).toContain(`note-${a}`);
  expect(text).toContain(`note-${b}`);
});
