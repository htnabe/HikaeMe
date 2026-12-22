import { test, expect } from "@playwright/test";

test.describe("About page", () => {
  test("renders main content", async ({ page }) => {
    await page.goto("/about/");
    await expect(page.locator("main")).toBeVisible();
  });
});

test("article tables do not style line-number tables inside code blocks", async ({ page }) => {
  await page.goto("/posts/tech/hello-world/");
  const content = page.locator(".article-content");
  await expect(
    content.locator("table").filter({ hasText: "A1" }).last().locator("td").first()
  ).toHaveCSS("border-bottom-width", "1px");
  await content.evaluate((element) => {
    const sample = document.createElement("pre");
    sample.innerHTML =
      '<table class="hljs-ln" data-testid="code-lines"><tbody><tr><td>Example</td></tr></tbody></table>';
    element.append(sample);
  });
  const lines = page.getByTestId("code-lines");
  await expect(lines).toHaveCSS("display", "table");
  await expect(lines.locator("td")).toHaveCSS("border-bottom-width", "0px");
});

test.describe("Author page", () => {
  test("renders main content", async ({ page }) => {
    await page.goto("/author/");
    await expect(page.locator("main")).toBeVisible();
  });

  test("skill purpose is visible on keyboard focus and dismissible with Escape", async ({
    page,
  }) => {
    await page.goto("/author/");
    const bar = page.getByRole("progressbar").first();
    await bar.scrollIntoViewIfNeeded();
    await bar.focus();
    const tooltip = page.locator("#skill-purpose-tooltip");
    await expect(tooltip).toBeVisible();
    await expect(tooltip).not.toBeEmpty();
    await page.keyboard.press("Escape");
    await expect(tooltip).toBeHidden();
    await expect(bar).toBeFocused();
  });

  test("skill names, years and bars fit without horizontal scrolling on a narrow phone", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto("/author/");
    const rows = page.locator(".skill-chart-row");
    await expect(rows.first()).toBeVisible();
    for (const row of await rows.all()) {
      expect(
        await row.evaluate((element) => {
          const viewport = document.documentElement.clientWidth;
          const details = [
            ...element.querySelectorAll(".skill-chart-label span, [role=progressbar]"),
          ];
          return (
            element.scrollWidth === element.clientWidth &&
            details.every((detail) => {
              const { left, right, width } = detail.getBoundingClientRect();
              return width > 0 && left >= 0 && right <= viewport;
            })
          );
        })
      ).toBe(true);
    }
  });
});
