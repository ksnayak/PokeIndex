import { test, expect } from "@playwright/test";

test.describe("Home Page", () => {
  test("page loads with Pokedex heading", async ({ page }) => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /pokedex/i }),
    ).toBeVisible();
  });

  test("pokemon grid renders cards", async ({ page }) => {
    await page.goto("/");
    const cards = page.locator("[data-testid='pokemon-card']");
    await expect(cards.first()).toBeVisible({ timeout: 15000 });
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
  });

  test("search filters results by name", async ({ page }) => {
    await page.goto("/");
    const searchInput = page.getByPlaceholder(/search/i);
    await searchInput.fill("pikachu");
    await page.waitForTimeout(500);
    const cards = page.locator("[data-testid='pokemon-card']");
    await expect(cards.first()).toBeVisible({ timeout: 10000 });
    await expect(cards.first()).toContainText(/pikachu/i);
  });

  test("clicking a card navigates to detail page", async ({ page }) => {
    await page.goto("/");
    const firstCard = page.locator("[data-testid='pokemon-card']").first();
    await expect(firstCard).toBeVisible({ timeout: 15000 });
    await firstCard.click();
    await page.waitForURL(/\/pokemon\/\d+/);
    expect(page.url()).toMatch(/\/pokemon\/\d+/);
  });
});
