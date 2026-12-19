import { expect, test, type Page } from "@playwright/test";
import { ensureIdp, identityCookie, uniqueUser } from "../../review-entries/support/idp";

test.beforeAll(ensureIdp);

async function openForm(page: Page) {
  await page.context().addCookies([identityCookie("Reader", uniqueUser("form"))]);
  await page.goto("/");
  const signIn = page.getByRole("button", { name: /sign in/i }).first();
  if (await signIn.isVisible().catch(() => false)) await signIn.click();
  await page.getByRole("button", { name: /sign out/i }).waitFor();
  await page.getByRole("main").getByRole("link", { name: /record a time entry/i }).click();
}

// case: CGNZ93-C-0031@v1
test("[CGNZ93-C-0031] the form shows Date, Hours and Note fields and a Save button", async ({
  page,
}) => {
  await openForm(page);
  await expect(page.getByLabel("Date")).toBeVisible();
  await expect(page.getByLabel("Hours")).toBeVisible();
  await expect(page.getByLabel("Note")).toBeVisible();
  await expect(page.getByRole("button", { name: "Save" })).toBeVisible();
});

// case: CGNZ93-C-0032@v1
test("[CGNZ93-C-0032] hours 30 is refused in the browser and no request is sent", async ({
  page,
}) => {
  await openForm(page);
  const sent: string[] = [];
  page.on("request", (r) => {
    if (r.method() === "POST" && r.url().includes("/api/time-entries")) sent.push(r.url());
  });
  await page.getByLabel("Date").fill("2017-06-05");
  await page.getByLabel("Hours").fill("30");
  await page.getByLabel("Note").fill("too long");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText(/hours/i).filter({ hasText: /\b(24|between|1|at most|must)/i }).first()).toBeVisible();
  expect(sent).toEqual([]);
});
