import { expect, test } from "@playwright/test";
import { addEntryOk, dateOf, hoursOf, rows } from "../support/data";
import { bearer, ensureIdp, uniqueUser } from "../support/idp";

test.beforeAll(ensureIdp);

// case: CGNZ93-C-0011@v1
test("[CGNZ93-C-0011] the daily totals give 7 hours for a day with entries of 3 and 4 hours", async ({
  request,
}) => {
  const me = uniqueUser("totals");
  await addEntryOk(request, me, { date: "2019-07-08", hours: 3 });
  await addEntryOk(request, me, { date: "2019-07-08", hours: 4 });
  await addEntryOk(request, me, { date: "2019-07-09", hours: 1.5 });

  const res = await request.get("/api/entries/daily-totals", { headers: bearer(me, "Reader") });
  expect(res.status()).toBe(200);
  const list = rows(await res.json());
  const day = list.filter((r) => dateOf(r) === "2019-07-08");
  expect(day).toHaveLength(1);
  expect(hoursOf(day[0])).toBe(7);
  expect(hoursOf(list.find((r) => dateOf(r) === "2019-07-09")!)).toBe(1.5);
});
