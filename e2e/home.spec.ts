import { expect, test } from "@playwright/test";

test("the landing page links to Record a time entry and Review entries", async ({ page }) => {
  await page.goto("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toBeVisible();
  await expect(main.getByRole("link", { name: /record a time entry/i })).toBeVisible();
  await expect(main.getByRole("link", { name: /review entries/i })).toBeVisible();
});

test("the API reads a user through the frontend's /api", async ({ request }) => {
  const res = await request.get("/api/users/1");
  expect(res.ok()).toBe(true);
  expect(await res.json()).toEqual({ id: 1, name: "Ada Lovelace", email: "ada@example.com" });
});
