import { expect, test, type Page } from "@playwright/test";

import { signIn, StandInProvider } from "./support/idp";

const provider = new StandInProvider(["Reader"]);
test.beforeAll(async () => provider.start());
test.afterAll(async () => provider.stop());

const RECORD = /record a time entry/i;
const REVIEW = /review entries/i;

async function openAreaFromLanding(page: Page, name: RegExp) {
  await page.goto("/");
  await page.getByRole("main").getByRole("link", { name }).click();
}

// case: CGNZ93-C-0001@v1
test("[CGNZ93-C-0001] the root route shows a landing page linking to every primary area", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/");
  expect(new URL(page.url()).pathname).toBe("/");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading").first()).toBeVisible();
  const record = main.getByRole("link", { name: RECORD });
  const review = main.getByRole("link", { name: REVIEW });
  await expect(record).toBeVisible();
  await expect(review).toBeVisible();

  await record.click();
  await expect(page).not.toHaveURL(/\/$/);
  const recordPath = new URL(page.url()).pathname;
  await page.goto("/");
  await review.click();
  await expect(page).not.toHaveURL(/\/$/);
  expect(new URL(page.url()).pathname).not.toBe(recordPath);
});

// case: CGNZ93-C-0002@v1
test("[CGNZ93-C-0002] the global navigation with a Home link is on every page", async ({ page }) => {
  await signIn(page);
  await page.goto("/");
  const pages: Array<() => Promise<void>> = [
    async () => page.goto("/"),
    async () => openAreaFromLanding(page, RECORD),
    async () => openAreaFromLanding(page, REVIEW),
  ];
  for (const open of pages) {
    await open();
    const nav = page.getByRole("navigation").first();
    await expect(nav).toBeVisible();
    await expect(nav.getByRole("link", { name: RECORD })).toBeVisible();
    await expect(nav.getByRole("link", { name: REVIEW })).toBeVisible();
    await nav.getByRole("link", { name: /home|landing/i }).first().click();
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("main").getByRole("link", { name: RECORD })).toBeVisible();
  }
});

// case: CGNZ93-C-0003@v1
test("[CGNZ93-C-0003] page content renders inside the shared header, navigation and footer", async ({
  page,
}) => {
  await signIn(page);
  for (const open of [
    async () => page.goto("/"),
    async () => openAreaFromLanding(page, RECORD),
    async () => openAreaFromLanding(page, REVIEW),
  ]) {
    await open();
    await expect(page.getByRole("banner")).toBeVisible();
    await expect(page.getByRole("navigation").first()).toBeVisible();
    await expect(page.getByRole("contentinfo")).toBeVisible();
    const main = page.getByRole("main");
    await expect(main).toBeVisible();
    await expect(main.getByRole("banner")).toHaveCount(0);
    await expect(main.getByRole("navigation")).toHaveCount(0);
    await expect(main.getByRole("contentinfo")).toHaveCount(0);
    // the shell frames the page: header and navigation precede the content slot, the footer follows it
    const order = await page.evaluate(() => {
      const q = (s: string) => document.querySelector(s);
      const header = q("header, [role=banner]");
      const nav = q("nav, [role=navigation]");
      const content = q("main, [role=main]");
      const footer = q("footer, [role=contentinfo]");
      const before = (x: Element | null, y: Element | null) =>
        !!x && !!y && !!(x.compareDocumentPosition(y) & Node.DOCUMENT_POSITION_FOLLOWING);
      return {
        header: before(header, content),
        nav: before(nav, content),
        footer: before(content, footer),
        contentInsideFrame: !!content && !header?.contains(content) && !footer?.contains(content),
      };
    });
    expect(order).toEqual({ header: true, nav: true, footer: true, contentInsideFrame: true });
  }
});

// case: CGNZ93-C-0003@v1
test("[CGNZ93-C-0003] the shell stays mounted while the page content inside it changes", async ({
  page,
}) => {
  await signIn(page);
  await page.goto("/");
  // mark the shared header and footer; a shell that remounts per page would lose the marks
  await page.evaluate(() => {
    document.querySelector("header, [role=banner]")?.setAttribute("data-shell-mark", "1");
    document.querySelector("footer, [role=contentinfo]")?.setAttribute("data-shell-mark", "1");
  });
  const content = page.getByRole("main");
  const landing = await content.innerText();
  await content.getByRole("link", { name: RECORD }).click();
  await expect(page).not.toHaveURL(/\/$/);
  await expect(page.getByRole("main")).not.toHaveText(landing);
  await expect(page.getByRole("banner")).toHaveAttribute("data-shell-mark", "1");
  await expect(page.getByRole("contentinfo")).toHaveAttribute("data-shell-mark", "1");
});

const isApiData = (url: URL) => url.pathname.includes("/api/") && !/auth-config|\/me$/.test(url.pathname);

// case: CGNZ93-C-0004@v1
test("[CGNZ93-C-0004] a page with no data renders the shared empty frame", async ({ page }) => {
  await signIn(page);
  await page.route(isApiData, (route) =>
    route.fulfill({ status: 200, contentType: "application/json", body: "[]" }),
  );
  await openAreaFromLanding(page, REVIEW);
  const frame = page
    .getByRole("main")
    .locator('[data-testid="empty-frame"], [role="status"]')
    .filter({ hasText: /no .+|nothing to (show|see)|empty/i });
  await expect(frame).toHaveCount(1);
  await expect(frame).toBeVisible();
  await expect(page.getByRole("banner")).toBeVisible();
  await expect(page.getByRole("button", { name: /retry/i })).toHaveCount(0);
  await expect(page.getByRole("grid")).toHaveCount(0);
});

// case: CGNZ93-C-0005@v1
test("[CGNZ93-C-0005] a page that fails to load renders the shared error frame with a working Retry", async ({
  page,
}) => {
  await signIn(page);
  let loads = 0;
  await page.route(isApiData, (route) => {
    loads += 1;
    return route.fulfill({ status: 500, contentType: "application/json", body: "{}" });
  });
  await openAreaFromLanding(page, REVIEW);
  const retry = page.getByRole("button", { name: /retry/i });
  await expect(retry).toBeVisible();
  await expect.poll(() => loads).toBeGreaterThan(0);
  const before = loads;
  await retry.click();
  await expect.poll(() => loads).toBeGreaterThan(before);
});
