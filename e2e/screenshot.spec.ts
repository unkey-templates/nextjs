import { expect, test } from "@playwright/test";

test.use({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
  colorScheme: "light",
});

test("capture the demo board", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "light");
  });

  await page.goto("/demo");
  await expect(page.getByTestId("column-in_progress").getByText("Duplicate invoices")).toBeVisible();
  await page.screenshot({
    path: "docs/screenshot.png",
    fullPage: false,
  });
});
