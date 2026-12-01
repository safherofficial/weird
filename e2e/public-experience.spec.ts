import { expect, test } from "@playwright/test";

const desks = [
  { route: "/sections/breaking-trenches/", name: "BREAKING TRENCHES" },
  { route: "/sections/kol-watch/", name: "KOL WATCH" },
  { route: "/sections/the-rug-report/", name: "THE RUG REPORT" },
  { route: "/sections/launchpad-confessional/", name: "LAUNCHPAD CONFESSIONAL" },
  { route: "/sections/bagholder-diaries/", name: "BAGHOLDER DIARIES" },
  { route: "/sections/market-circus/", name: "MARKET CIRCUS" },
  { route: "/sections/the-degen-files/", name: "THE DEGEN FILES" },
];

test("the homepage opens with the Blender newsroom as its main navigation", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("main")).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("A NEWSROOM FOR THE THINGS");
  await expect(page.locator("#office model-viewer")).toBeVisible();
  await expect(page.locator("#office model-viewer a[slot^='hotspot-']")).toHaveCount(7);
  await expect(page.locator("#desks .gazette-desk-card")).toHaveCount(7);
  await expect(page.getByRole("heading", { name: "PICK YOUR POISON." })).toBeVisible();
});

test("all seven new editorial desks resolve to complete, distinct pages", async ({ page }) => {
  test.setTimeout(90_000);
  for (const desk of desks) {
    const response = await page.goto(desk.route);
    expect(response?.status(), desk.route + " should resolve successfully").toBe(200);
    await expect(page.locator("main")).toBeVisible();
    await expect(page.locator(".desk-page__index b")).toHaveText(desk.name);
    await expect(page.locator(".desk-page__mission-copy")).toBeVisible();
    await expect(page.locator(".desk-page__format")).toHaveCount(3);
    await expect(page.locator(".desk-page__specimen-paper")).toBeVisible();
    await expect(page.locator(".desk-page__standard")).toHaveCount(3);
    await expect(page.getByRole("link", { name: /BACK TO THE NEWSROOM/i })).toHaveAttribute("href", "/#newsroom-scene");
  }
});

test("the Blender hotspots and the conventional directory route to the same seven desks", async ({ page }) => {
  await page.goto("/");
  const hotspotHrefs = await page.locator("#office model-viewer a[slot^='hotspot-']").evaluateAll((links) =>
    links.map((link) => new URL(link.getAttribute("href")!, window.location.href).pathname.replace(/^\/weird/, "")),
  );
  expect(hotspotHrefs).toEqual(desks.map((desk) => desk.route));
  const cardHrefs = await page.locator("#desks .gazette-desk-card").evaluateAll((links) =>
    links.map((link) => link.getAttribute("href")),
  );
  expect(cardHrefs).toEqual(desks.map((desk) => desk.route));
});

test("mobile navigation opens, closes with Escape and restores focus", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  const openButton = page.getByRole("button", { name: "Open navigation menu" });
  const mobileNavigation = page.getByRole("navigation", { name: "All editorial desks" });
  await expect(openButton).toHaveAttribute("aria-expanded", "false");
  await openButton.click();
  await expect(page.getByRole("button", { name: "Close navigation menu" })).toHaveAttribute("aria-expanded", "true");
  await expect(mobileNavigation.getByRole("link")).toHaveCount(7);
  await page.keyboard.press("Escape");
  await expect(mobileNavigation).toBeHidden();
  await expect(page.getByRole("button", { name: "Open navigation menu" })).toBeFocused();
});

for (const width of [390, 768, 1080, 1365]) {
  test("the redesigned newsroom has no horizontal page overflow at " + width + "px", async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(dimensions.content, "Document width exceeds viewport at " + width + "px").toBeLessThanOrEqual(dimensions.viewport + 1);
  });
}
