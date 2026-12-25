import { expect, test } from "@playwright/test";

for (const path of ["/", "/demo"]) {
  test(`${path} opens an interactive board without signing in`, async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(String(error)));

    await page.goto(path);
    await expect(page.getByRole("heading", { name: "Platform" })).toBeVisible();

    const card = page.getByRole("button", { name: /Rotate webhook signing secrets/ });
    await card.dragTo(page.getByTestId("column-done"));
    await expect(page.getByTestId("column-done").getByText("Rotate webhook signing secrets")).toBeVisible();

    await card.press("Enter");
    await page.getByLabel("Status").selectOption("in_review");
    await page.getByLabel("Title").fill("Rotate signing secrets");
    await page.getByRole("button", { name: "Save changes" }).click();
    await page.getByLabel("Comment").fill("Trying the demo");
    await page.getByRole("button", { name: "Add comment" }).click();
    await expect(page.getByText("Trying the demo")).toBeVisible();
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await expect(page.getByTestId("column-in_review").getByText("Rotate signing secrets")).toBeVisible();

    await page.getByRole("button", { name: "New task" }).click();
    await page.getByLabel("Title").fill("Task from the demo");
    await page.getByRole("button", { name: "Create task" }).click();
    await expect(page.getByTestId("column-backlog").getByText("Task from the demo")).toBeVisible();

    await page.getByRole("navigation").getByRole("button", { name: "Activity" }).click();
    await expect(page.getByText("Created PLT-135 Task from the demo")).toBeVisible();

    await page.getByRole("button", { name: "Reset demo" }).click();
    await page.getByRole("navigation").getByRole("button", { name: "Platform" }).click();
    await expect(page.getByTestId("column-backlog").getByText("Rotate webhook signing secrets")).toBeVisible();
    await expect(page.getByText("Task from the demo")).toHaveCount(0);

    expect(problems).toEqual([]);
  });
}

test("sign-in, sign-up, and about link to the demo", async ({ page }) => {
  for (const path of ["/sign-in", "/sign-up", "/about"]) {
    await page.goto(path);
    await page.getByRole("link", { name: "Try live demo" }).click();
    await expect(page).toHaveURL(/\/demo$/);
  }
});

test("the seeded demo account opens the Postgres-backed board", async ({ page }) => {
  await page.goto("/sign-in");
  await page.getByRole("button", { name: "Use demo account" }).click();
  await page.getByRole("link", { name: /Platform/ }).first().click();
  await expect(page.getByTestId("column-in_progress").getByText("Duplicate invoices")).toBeVisible();

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/sign-in$/);
});
