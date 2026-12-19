import { expect, test } from "@playwright/test";
import { addEntryOk, dateOf, rows } from "../support/data";
import { bearer, ensureIdp, uniqueUser } from "../support/idp";

test.beforeAll(ensureIdp);

// case: CGNZ93-C-0008@v1
test("[CGNZ93-C-0008] the API answers 403 to a Reader requesting everyone's entries", async ({
  request,
}) => {
  const reader = uniqueUser("reader");
  const res = await request.get("/api/entries?scope=all", { headers: bearer(reader, "Reader") });
  expect(res.status()).toBe(403);
  const text = await res.text();
  expect(text).not.toContain('"hours"');
});

// case: CGNZ93-C-0009@v1
test("[CGNZ93-C-0009] a user's own entries are listed newest first and no one else's", async ({
  request,
}) => {
  const me = uniqueUser("mine");
  const other = uniqueUser("other");
  const tag = `tag-${me}`;
  const otherTag = `tag-${other}`;
  await addEntryOk(request, me, { date: "2019-05-06", hours: 1, note: tag });
  await addEntryOk(request, me, { date: "2019-05-20", hours: 2, note: tag });
  await addEntryOk(request, me, { date: "2019-05-13", hours: 3, note: tag });
  await addEntryOk(request, other, { date: "2019-05-14", hours: 4, note: otherTag });

  const res = await request.get("/api/entries", { headers: bearer(me, "Reader") });
  expect(res.status()).toBe(200);
  const list = rows(await res.json());
  expect(list.map(dateOf)).toEqual(["2019-05-20", "2019-05-13", "2019-05-06"]);
  expect(JSON.stringify(list)).not.toContain(otherTag);
});

// case: CGNZ93-C-0006@v1 (the server side of the Admin's switch)
test("[CGNZ93-C-0006] an Admin's everyone's-entries request returns other owners' entries", async ({
  request,
}) => {
  const a = uniqueUser("alice");
  const b = uniqueUser("bob");
  const tagB = `tag-${b}`;
  await addEntryOk(request, a, { date: "2019-06-03", hours: 1, note: `tag-${a}` });
  await addEntryOk(request, b, { date: "2019-06-04", hours: 2, note: tagB });
  const admin = uniqueUser("admin");
  const res = await request.get("/api/entries?scope=all&size=100", {
    headers: bearer(admin, "Admin"),
  });
  expect(res.status()).toBe(200);
  const text = JSON.stringify(rows(await res.json()));
  expect(text).toContain(tagB);
  expect(text).toContain(`tag-${a}`);
});
