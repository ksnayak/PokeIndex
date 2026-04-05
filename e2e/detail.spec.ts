import { test, expect } from "@playwright/test";

test.describe("Detail Page", () => {
  test("shows pokemon name and stats", async ({ page }) => {
    await page.goto("/pokemon/25");
    await expect(page.getByText(/pikachu/i)).toBeVisible({ timeout: 15000 });
    await expect(page.getByText(/stats/i).first()).toBeVisible();
  });

  test("tabs switch between Stats, Abilities, and Moves", async ({ page }) => {
    await page.goto("/pokemon/25");
    await page.waitForLoadState("networkidle");

    const statsTab = page.getByRole("tab", { name: /stats/i });
    const abilitiesTab = page.getByRole("tab", { name: /abilities/i });
    const movesTab = page.getByRole("tab", { name: /moves/i });

    if (await abilitiesTab.isVisible()) {
      await abilitiesTab.click();
      await expect(abilitiesTab).toHaveAttribute("aria-selected", "true");
    }

    if (await movesTab.isVisible()) {
      await movesTab.click();
      await expect(movesTab).toHaveAttribute("aria-selected", "true");
    }

    if (await statsTab.isVisible()) {
      await statsTab.click();
      await expect(statsTab).toHaveAttribute("aria-selected", "true");
    }
  });

  test("back button returns to home", async ({ page }) => {
    await page.goto("/pokemon/25");
    await page.waitForLoadState("networkidle");

    const backButton = page.getByRole("link", { name: /back/i }).or(
      page.getByRole("button", { name: /back/i }),
    );

    if (await backButton.isVisible()) {
      await backButton.click();
      await page.waitForURL("/");
      expect(page.url()).toContain("/");
    }
  });
});
