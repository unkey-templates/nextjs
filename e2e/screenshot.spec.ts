import { expect, test } from "@playwright/test";

import { DEMO_PASSWORD, DEMO_USERS } from "../src/db/demo";

test.use({
  viewport: { width: 1280, height: 800 },
  deviceScaleFactor: 2,
  colorScheme: "light",
});

test("capture the seeded kanban", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("theme", "light");
  });
  const owner = DEMO_USERS[0];
  if (!owner) throw new Error("Missing demo user");

  await page.goto("/sign-in");
  await page.getByLabel("Email").fill(owner.email);
  await page.getByLabel("Password").fill(DEMO_PASSWORD);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.getByRole("link", { name: "Platform" }).click();
  await expect(page.getByTestId("column-in_progress").getByText("Workspace switcher polish")).toBeVisible();
  await page.screenshot({
    path: "docs/screenshot.png",
    fullPage: false,
  });
});
