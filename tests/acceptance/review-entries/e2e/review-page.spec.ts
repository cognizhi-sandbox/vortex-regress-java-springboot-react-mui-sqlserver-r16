import { expect, test, type Page } from "@playwright/test";
import { addEntryOk } from "../support/data";
import { ensureIdp, identityCookie, uniqueUser } from "../support/idp";

test.describe.configure({ mode: "serial" });
test.beforeAll(ensureIdp);

async function openReview(page: Page, role: string, sub: string) {
  await page.context().addCookies([identityCookie(role, sub)]);
  await page.goto("/review");
  const signIn = page.getByRole("button", { name: /sign in/i });
  if (await signIn.isVisible().catch(() => false)) await signIn.click();
  await expect(page.getByRole("grid")).toBeVisible();
}

// case: CGNZ93-C-0006@v1
test("[CGNZ93-C-0006] an Admin switches the table to everyone's entries", async ({
  page,
  request,
}) => {
  const owner = uniqueUser("owner");
  const noteOther = `note-${owner}`;
  await addEntryOk(request, owner, { date: "2019-08-05", hours: 2, note: noteOther });
  const admin = uniqueUser("admin");
  await addEntryOk(request, admin, { date: "2019-08-06", hours: 1, note: `note-${admin}` });

  await openReview(page, "Admin", admin);
  await expect(page.getByText(`note-${admin}`)).toBeVisible();
  await expect(page.getByText(noteOther)).toHaveCount(0);

  await page.getByLabel("Everyone's entries").click();
  await expect(page.getByText(noteOther)).toBeVisible();
  await expect(page.getByText(`note-${admin}`)).toBeVisible();
});

// case: CGNZ93-C-0007@v1
test("[CGNZ93-C-0007] a Reader is not offered Everyone's entries", async ({ page }) => {
  await openReview(page, "Reader", uniqueUser("reader"));
  await expect(page.getByLabel("Everyone's entries")).toHaveCount(0);
  await expect(page.getByText("Everyone's entries")).toHaveCount(0);
});

// case: CGNZ93-C-0010@v1
test("[CGNZ93-C-0010] the table sorts by Hours, ascending then descending", async ({
  page,
  request,
}) => {
  const me = uniqueUser("sorter");
  await addEntryOk(request, me, { date: "2019-08-12", hours: 5 });
  await addEntryOk(request, me, { date: "2019-08-13", hours: 1 });
  await addEntryOk(request, me, { date: "2019-08-14", hours: 3 });

  await openReview(page, "Reader", me);
  const hours = async () =>
    (await page.locator('[role="gridcell"][data-field="hours"]').allTextContents()).map(Number);
  await expect.poll(hours).toHaveLength(3);

  await page.getByRole("columnheader", { name: /hours/i }).click();
  await expect.poll(hours).toEqual([1, 3, 5]);
  await page.getByRole("columnheader", { name: /hours/i }).click();
  await expect.poll(hours).toEqual([5, 3, 1]);
});
