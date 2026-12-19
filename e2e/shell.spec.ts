import { expect, test } from "@playwright/test";

for (const path of ["/", "/record", "/review"]) {
  test(`the shell and a Home link are on ${path}`, async ({ page }) => {
    await page.goto(path);
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    const nav = page.getByRole("navigation");
    await expect(nav.getByRole("link", { name: /record a time entry/i })).toBeVisible();
    await expect(nav.getByRole("link", { name: /review entries/i })).toBeVisible();
    await nav.getByRole("link", { name: "Home" }).click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("main").getByRole("heading", { level: 1 })).toBeVisible();
  });
}
