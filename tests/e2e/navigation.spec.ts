import { test, expect } from "@playwright/test";

test.describe("Navigation", () => {
  const matchesLanguageCode = (languageTag: string, code: string) => {
    const normalizedLanguageTag = languageTag.toLowerCase();
    const normalizedCode = code.toLowerCase();
    return (
      normalizedLanguageTag === normalizedCode ||
      normalizedLanguageTag.startsWith(`${normalizedCode}-`)
    );
  };

  test("clicking the navbar brand navigates to the home page", async ({ page }) => {
    await page.goto("/about");
    await page.getByTestId("site-brand").click();
    await expect(page).toHaveURL("/");
  });

  test("clicking an article card navigates to the post", async ({ page }) => {
    await page.goto("/");
    const firstCard = page.locator("article.li a").first();
    const href = await firstCard.getAttribute("href");
    await firstCard.click();
    await expect(page).toHaveURL(new RegExp(href ?? ".+"));
    await expect(page.locator("article")).toBeVisible();
  });

  test("article page has a heading, body content, and footer", async ({ page }) => {
    await page.goto("/");
    await page.locator("article.li a").first().click();
    const article = page.locator("article");
    await expect(article.locator("h1")).toBeVisible();
    await expect(article.locator(".article-content")).toBeVisible();
    await expect(article.locator("footer.article-footer")).toBeVisible();
  });

  test("language switcher dropdown shows all configured languages", async ({ page }) => {
    await page.goto("/about/");
    const toggle = page.getByTestId("language-switcher-toggle");
    await expect(toggle).toBeVisible();
    await toggle.click();

    const menuItems = page.locator('[data-testid^="language-option-"]');
    const menuItemCount = await menuItems.count();
    expect(menuItemCount).toBeGreaterThan(1);

    const optionIds = await menuItems.evaluateAll((elements) =>
      elements.map((element) => element.getAttribute("data-testid") ?? "").filter(Boolean)
    );

    const actualLanguageCodes = optionIds.map((optionId) =>
      optionId.replace("language-option-", "")
    );

    const optionMetadata = await menuItems.evaluateAll((elements) =>
      elements.map((element) => {
        const testId = element.getAttribute("data-testid") ?? "";
        const hreflang = element.getAttribute("hreflang") ?? "";
        const lang = element.getAttribute("lang") ?? "";
        return { testId, hreflang, lang };
      })
    );

    expect(new Set(optionIds).size).toBe(optionIds.length);
    expect(new Set(actualLanguageCodes).size).toBe(actualLanguageCodes.length);

    for (const option of optionMetadata) {
      expect(option.testId).toBeTruthy();
      expect(option.hreflang).toBeTruthy();
      expect(option.lang).toBeTruthy();

      const codeFromTestId = option.testId.replace("language-option-", "");
      expect(matchesLanguageCode(option.hreflang, codeFromTestId)).toBe(true);
      expect(matchesLanguageCode(option.lang, codeFromTestId)).toBe(true);
    }

    for (const optionId of optionIds) {
      await expect(page.getByTestId(optionId)).toBeVisible();
    }
  });

  test("language switcher navigates to the selected language page", async ({ page }) => {
    await page.goto("/about/");
    await page.getByTestId("language-switcher-toggle").click();
    await page.getByTestId("language-option-en").click();
    await expect(page).toHaveURL(/\/en\/about\/?$/);
  });

  test("language switcher falls back to language home when translation is missing", async ({
    page,
  }) => {
    await page.goto("/posts/tech/choosing-fonts-for-the-web/");
    await page.getByTestId("language-switcher-toggle").click();
    await page.getByTestId("language-option-en").click();
    await expect(page).toHaveURL(/\/en\/?$/);
  });

  test("language switcher navigates to simplified chinese page", async ({ page }) => {
    await page.goto("/about/");
    await page.getByTestId("language-switcher-toggle").click();
    await page.getByTestId("language-option-zh-cn").click();
    await expect(page).toHaveURL(/\/zh-cn\/about\/?$/);
  });

  test("Escape closes the language switcher and restores focus", async ({ page }) => {
    await page.goto("/about/");
    const toggle = page.getByTestId("language-switcher-toggle");
    const option = page.getByTestId("language-option-en");
    await toggle.click();
    await option.focus();
    await page.keyboard.press("Escape");
    await expect(option).toBeHidden();
    await expect(toggle).toBeFocused();
  });

  test("search renders results and keeps the configured article URL", async ({ page }) => {
    await page.route(/\/1\/indexes\/\*\/queries/, (route) =>
      route.fulfill({
        json: {
          results: [
            {
              hits: [
                {
                  objectID: "test-article",
                  title: "Tailwind article",
                  date: "2026-01-01",
                  permalink: "/about/",
                  _highlightResult: { title: { value: "Tailwind article", matchLevel: "full" } },
                },
              ],
              nbHits: 1,
              nbPages: 1,
              page: 0,
              hitsPerPage: 5,
              query: "Tailwind",
              params: "query=Tailwind",
              processingTimeMS: 1,
            },
          ],
        },
      })
    );
    await page.goto("/");
    await page.locator('[aria-controls="globalSearchModal"]').click();
    const dialog = page.locator("#globalSearchModal");
    await dialog.locator("#searchbox input").fill("Tailwind");
    await expect(dialog.getByText("Tailwind article")).toBeVisible();
    await expect(dialog.locator('#hits a[href="/about/"]')).toBeVisible();
  });

  test("search input and attribution follow light and dark mode", async ({ page }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");
    await page.locator('[aria-controls="globalSearchModal"]').click();
    const input = page.locator("#searchbox input");
    const startBackground = await input.evaluate(
      (element) => getComputedStyle(element).backgroundColor
    );
    const lightLogo = page.locator("#powered-by-algolia-light svg");
    const darkLogo = page.locator("#powered-by-algolia-dark svg");
    await expect(lightLogo).toBeVisible();
    await expect(darkLogo).toBeHidden();

    await page.emulateMedia({ colorScheme: "dark" });
    await expect(input).not.toHaveCSS("background-color", startBackground);
    await expect(darkLogo).toBeVisible();
    await expect(lightLogo).toBeHidden();
  });

  test.describe("Mobile navigation", () => {
    test.use({ viewport: { width: 390, height: 844 } });

    test("drawer shows backdrop and closes via button and backdrop tap", async ({ page }) => {
      await page.goto("/");

      const drawerToggle = page.getByRole("button", { name: "Toggle navigation" });
      const drawer = page.locator("#navigation-drawer");

      await expect(drawerToggle).toBeVisible();
      await drawerToggle.click();
      await expect(drawer).toBeVisible();
      await expect(page.locator("html")).toHaveCSS("overflow", "hidden");
      const close = drawer.getByRole("button", { name: "Close" });
      await expect(close).toBeFocused();
      await close.click();
      await expect(drawer).toBeHidden();
      await expect(drawerToggle).toBeFocused();

      await drawerToggle.click();
      const bounds = await drawer.boundingBox();
      expect(bounds?.x).toBeGreaterThan(0);
      await page.mouse.click(4, 100);
      await expect(drawer).toBeHidden();
      await expect(drawerToggle).toBeFocused();
    });

    test("search closes the drawer and restores focus to its trigger on Escape", async ({
      page,
    }) => {
      await page.goto("/");

      const drawerToggle = page.getByRole("button", { name: "Toggle navigation" });
      await drawerToggle.click();

      const drawer = page.locator("#navigation-drawer");
      await expect(drawer).toBeVisible();

      const searchTrigger = drawer.locator('[aria-controls="globalSearchModal"]');
      await searchTrigger.click();
      const searchModal = page.locator("#globalSearchModal");
      await expect(searchModal).toBeVisible();
      await expect(drawer).toBeHidden();
      await expect(searchModal.locator("#searchbox input")).toBeFocused();

      await page.keyboard.press("Escape");
      await expect(searchModal).toBeHidden();
      await expect(drawerToggle).toBeFocused();
    });

    test("resizing an open drawer moves the same links to desktop navigation", async ({ page }) => {
      await page.goto("/");
      await page.getByRole("button", { name: "Toggle navigation" }).click();
      await expect(page.locator("#navigation-drawer #navigation-links")).toBeVisible();
      await page.setViewportSize({ width: 992, height: 844 });
      await expect(page.locator("#navigation-drawer")).toBeHidden();
      await expect(page.locator("#desktop-navigation #navigation-links")).toBeVisible();
    });
  });
});
