import { expect, test } from "@playwright/test";

import { API_URL } from "./servers.ts";

const unique = (label: string) => `${label} ${String(Date.now())}`;

test.beforeEach(async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Notes" })).toBeVisible();
});

test("creates a note and shows it in the list", async ({ page }) => {
  const title = unique("Buy milk");

  await page.getByLabel("Title").fill(title);
  await page.getByLabel("Content").fill("Semi-skimmed");
  await page.getByRole("button", { name: "Add note" }).click();

  const note = page.getByRole("listitem").filter({ hasText: title });
  await expect(note).toBeVisible();
  await expect(note).toContainText("Semi-skimmed");

  await expect(page.getByLabel("Title")).toHaveValue("");
});

test("shows a validation error for a blank title", async ({ page }) => {
  await page.getByLabel("Title").fill("   ");
  await page.getByRole("button", { name: "Add note" }).click();

  await expect(page.locator("form").getByRole("alert")).toBeVisible();
});

test("keeps the entered values after a validation error", async ({ page }) => {
  await page.getByLabel("Title").fill("   ");
  await page.getByLabel("Content").fill("Still here");
  await page.getByRole("button", { name: "Add note" }).click();

  await expect(page.locator("form").getByRole("alert")).toBeVisible();
  await expect(page.getByLabel("Title")).toHaveValue("   ");
  await expect(page.getByLabel("Content")).toHaveValue("Still here");
});

test("a created note is persisted by the API", async ({ page, request }) => {
  const title = unique("Persisted");

  await page.getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: title }),
  ).toBeVisible();

  const response = await request.get(`${API_URL}/notes`);
  expect(response.ok()).toBe(true);
  const notes = (await response.json()) as { title: string }[];
  expect(notes.map((n) => n.title)).toContain(title);
});

test("deletes a note", async ({ page }) => {
  const title = unique("Delete me");

  await page.getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Add note" }).click();
  const note = page.getByRole("listitem").filter({ hasText: title });
  await expect(note).toBeVisible();

  await note.getByRole("button", { name: "Delete" }).click();

  await expect(note).toHaveCount(0);
  await page.reload();
  await expect(page.getByText(title)).toHaveCount(0);
});

test("the notes persist across a reload", async ({ page }) => {
  const title = unique("Reload");

  await page.getByLabel("Title").fill(title);
  await page.getByRole("button", { name: "Add note" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: title }),
  ).toBeVisible();

  await page.reload();

  await expect(
    page.getByRole("listitem").filter({ hasText: title }),
  ).toBeVisible();
});
