import { expect, test } from "@playwright/test";

test("health, sign-up, task flow, and static assets", async ({ page, request }) => {
  const health = await request.get("/healthz");
  expect(health.status()).toBe(200);
  const body = await health.json();
  expect(body.service).toBe("boards");
  expect(body.database).toBe("connected");
  expect(body.status).toBe("ok");

  const home = await request.get("/");
  expect(home.status()).toBe(200);
  const html = await home.text();
  const assetPath = html.match(/\/_next\/static\/[^"'\s]+/)?.[0];
  expect(assetPath).toBeTruthy();
  const asset = await request.get(assetPath!);
  expect(asset.status()).toBe(200);

  const email = `e2e-${Date.now()}@boards.test`;
  await page.goto("/sign-up");
  await page.getByLabel("Name").fill("Casey Quinn");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("boards-pass-1");
  await page.getByRole("button", { name: "Create account" }).click();

  await expect(page.getByRole("heading", { name: "Your workspaces" })).toBeVisible();
  await page.getByLabel("Workspace name").fill("Field Notes");
  await page.getByRole("button", { name: "Create workspace" }).click();

  await expect(page.getByRole("heading", { name: "Field Notes" })).toBeVisible();
  await page.getByRole("button", { name: "New project" }).click();
  await page.getByLabel("Project name").fill("Launch");
  await page.getByLabel("Key").fill("LCH");
  await page.getByRole("button", { name: "Create project" }).click();

  await expect(page.getByRole("heading", { name: "Launch" })).toBeVisible();
  await page.getByRole("button", { name: "New task" }).click();
  await page.getByLabel("Title").fill("Ship onboarding");
  await page.getByRole("button", { name: "Create task" }).click();

  await expect(page.getByTestId("column-backlog").getByText("Ship onboarding")).toBeVisible();
  await page.getByRole("link", { name: /Ship onboarding/ }).click();
  await page.getByLabel("Status").selectOption("in_progress");
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByTestId("column-in_progress").getByText("Ship onboarding")).toBeVisible();

  await page.getByRole("link", { name: /Ship onboarding/ }).click();
  await page.getByLabel("Comment").fill("Looks good");
  await page.getByRole("button", { name: "Add comment" }).click();
  await expect(page.getByText("Looks good")).toBeVisible();
});

// Runs with a browser in a time zone the server is not in, which is what a
// deployed app sees.
test.describe("with a browser in another time zone", () => {
  test.use({ timezoneId: "Asia/Tokyo" });

  test("opens the task you picked and renders comment timestamps", async ({ page }) => {
    const problems: string[] = [];
    page.on("console", (message) => {
      if (message.type() === "error") problems.push(message.text());
    });
    page.on("pageerror", (error) => problems.push(String(error)));

    const email = `drawer-${Date.now()}@boards.test`;
    await page.goto("/sign-up");
    await page.getByLabel("Name").fill("Robin Vega");
    await page.getByLabel("Email").fill(email);
    await page.getByLabel("Password").fill("boards-pass-2");
    await page.getByRole("button", { name: "Create account" }).click();

    await expect(page.getByRole("heading", { name: "Your workspaces" })).toBeVisible();
    await page.getByLabel("Workspace name").fill("Two Tasks");
    await page.getByRole("button", { name: "Create workspace" }).click();

    await expect(page.getByRole("heading", { name: "Two Tasks" })).toBeVisible();
    await page.getByRole("button", { name: "New project" }).click();
    await page.getByLabel("Project name").fill("Queue");
    await page.getByLabel("Key").fill("QUE");
    await page.getByRole("button", { name: "Create project" }).click();
    await expect(page.getByRole("heading", { name: "Queue" })).toBeVisible();

    for (const title of ["First card", "Second card"]) {
      await page.getByRole("button", { name: "New task" }).click();
      await page.getByLabel("Title").fill(title);
      await page.getByRole("button", { name: "Create task" }).click();
      await expect(page.getByTestId("column-backlog").getByText(title)).toBeVisible();
    }

    // The drawer holds the edit fields in component state, so every task it
    // opens has to start from that task's own values.
    await page.getByRole("link", { name: /First card/ }).click();
    await expect(page.getByLabel("Title")).toHaveValue("First card");
    await page.getByRole("button", { name: "Close" }).click();

    await page.getByRole("link", { name: /Second card/ }).click();
    await expect(page.getByLabel("Title")).toHaveValue("Second card");

    await page.getByLabel("Comment").fill("Checking the drawer");
    await page.getByRole("button", { name: "Add comment" }).click();
    await expect(page.getByText("Checking the drawer")).toBeVisible();

    // The task page server-renders the comment list and hydrates it in the
    // browser. Each timestamp carries its exact value in a <time> element.
    await page.getByRole("link", { name: "Open full page" }).click();
    await expect(page.getByText("Checking the drawer")).toBeVisible();
    const stamp = page.locator("time").first();
    await expect(stamp).toBeVisible();
    expect(await stamp.getAttribute("dateTime")).toMatch(/^\d{4}-\d{2}-\d{2}T/);

    expect(problems).toEqual([]);
  });
});
