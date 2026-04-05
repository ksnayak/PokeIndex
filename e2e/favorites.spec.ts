import { test, expect } from "@playwright/test";

test.describe("Favorites Page", () => {
  test("shows empty state initially", async ({ page }) => {
    await page.goto("/favorites");
    const emptyState = page.getByText(/no favorite/i).or(
      page.getByText(/empty/i),
    );
    await expect(emptyState).toBeVisible({ timeout: 10000 });
  });

  test("pokemon detail page has a favorite button", async ({ page }) => {
    await page.goto("/pokemon/25");
    await page.waitForLoadState("networkidle");

    const favoriteButton = page
      .getByRole("button", { name: /favorite/i })
      .or(page.locator("[data-testid='favorite-button']"));

    await expect(favoriteButton).toBeVisible({ timeout: 10000 });
  });
});
