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
