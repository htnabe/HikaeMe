import { test, expect } from "@playwright/test";

test.describe("Home page", () => {
  test("renders at least one article card", async ({ page }) => {
    await page.goto("/");
    const articles = page.locator("article.li");
    await expect(articles.first()).toBeVisible();
  });

  test("has a color theme toggle button group", async ({ page }) => {
    await page.goto("/");
    const toggle = page.locator('[aria-label="Theme toggle button group"]');
    await expect(toggle).toBeVisible();
  });

  test("dark mode applies Tailwind colors and persists after reload", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    const body = page.locator("body");
    const light = await body.evaluate((element) => getComputedStyle(element).backgroundColor);
    await page.locator('label[for="themeToggleMoon"]').click();
    await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
    await expect(body).not.toHaveCSS("background-color", light);
    await page.reload();
    await expect(page.getByRole("radio", { name: "Dark theme" })).toBeChecked();
    await expect(body).not.toHaveCSS("background-color", light);
  });
});
