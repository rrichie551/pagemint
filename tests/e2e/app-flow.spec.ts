import { expect, test } from "@playwright/test";
import { collectErrors, expectNoHorizontalOverflow, uniqueEmail } from "./helpers";

test("sign up, plan, write, design and download an ebook", async ({ page }) => {
  const errors = collectErrors(page);
  await page.goto("/signup?idea=" + encodeURIComponent("A beginner's guide to growing tomatoes on a balcony"));
  await page.getByLabel(/Your name/).fill("Sam Rivera");
  await page.getByLabel("Email").fill(uniqueEmail("flow"));
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();

  // Wizard: the idea is prefilled from the landing page.
  await expect(page).toHaveURL(/\/app\/new/);
  await expect(page.getByLabel("What is it about?")).toHaveValue(/tomatoes on a balcony/);
  await expectNoHorizontalOverflow(page);
  await page.getByText("How-to guide").click();
  await page.getByLabel("Chapters: 5").fill("3");
  await page.getByRole("button", { name: "Plan my outline (free)" }).click();

  // Outline
  await expect(page).toHaveURL(/\/app\/ebooks\//);
  await expect(page.getByTestId("outline-chapter")).toHaveCount(3);
  await expectNoHorizontalOverflow(page);
  await page.getByLabel("Chapter 1 title").fill("Choosing the Right Tomato");
  await page.getByRole("button", { name: "Save outline" }).click();
  await expect(page.getByText("Outline saved.")).toBeVisible();

  // Write all
  await page.getByRole("button", { name: /Write 3 chapters/ }).click();
  await expect(page.getByText("Every chapter is written.")).toBeVisible({ timeout: 60_000 });
  await expect(page.getByTestId("editor-credits")).toHaveText("3 credits");
  await expect(page.getByRole("heading", { name: "Choosing the Right Tomato" })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  // Edit a chapter by hand
  await page.getByRole("button", { name: "Edit" }).first().click();
  await page.getByLabel("Chapter text (Markdown)").fill("## My own notes\n\nWater every morning.\n\n- [ ] Buy a pot");
  await page.getByRole("button", { name: "Save chapter" }).click();
  await expect(page.getByRole("heading", { name: "My own notes" })).toBeVisible();

  // Design and download
  await page.getByRole("tab", { name: /Design/ }).click();
  await expectNoHorizontalOverflow(page);
  await expect(page.locator("label", { hasText: "Plum" })).toContainText("Paid");
  await page.locator("label", { hasText: "Ocean" }).click();
  await page.getByLabel("Heading").fill("Want my planting calendar?");
  await page.getByLabel("Button link").fill("https://example.com/calendar");
  await page.getByRole("button", { name: "Save design" }).click();
  await expect(page.getByText("Design saved.")).toBeVisible();
  const [download] = await Promise.all([page.waitForEvent("download"), page.getByTestId("download-pdf").click()]);
  expect(download.suggestedFilename()).toMatch(/\.pdf$/);
  const stream = await download.createReadStream();
  const chunks: Buffer[] = [];
  for await (const c of stream) chunks.push(c as Buffer);
  expect(Buffer.concat(chunks).subarray(0, 5).toString()).toBe("%PDF-");

  // Dashboard shows the book with its progress
  await page.goto("/app");
  await expect(page.getByTestId("ebook-list").getByText("3 of 3 chapters")).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.goto("/app/billing");
  await expect(page.getByTestId("billing-credits")).toHaveText("3");
  await expectNoHorizontalOverflow(page);
  expect(errors).toEqual([]);
});

test("running out of credits shows the upgrade prompt, not an error", async ({ page }) => {
  await page.goto("/signup");
  await page.getByLabel("Email").fill(uniqueEmail("broke"));
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/app\/new/);
  await page.getByLabel("What is it about?").fill("A simple guide to saving your first ten thousand dollars");
  await page.getByLabel("Chapters: 5").fill("5");
  await page.getByRole("button", { name: "Plan my outline (free)" }).click();
  await page.getByRole("button", { name: /Write 5 chapters/ }).click();
  await expect(page.getByText("Every chapter is written.")).toBeVisible({ timeout: 60_000 });
  // 6 free credits: 5 chapters used, one rewrite uses the last, the next rewrite hits zero.
  page.on("dialog", (d) => d.accept());
  await page.getByRole("button", { name: "Rewrite (1 credit)" }).first().click();
  await expect(page.getByTestId("editor-credits")).toHaveText("0 credits");
  await page.getByRole("button", { name: "Rewrite (1 credit)" }).nth(1).click();
  await expect(page.getByRole("dialog", { name: "You're out of credits" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await page.getByRole("button", { name: "Not now" }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("logging in sends you back where you were going", async ({ page }) => {
  const email = uniqueEmail("login");
  await page.goto("/signup");
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/app\/new/);
  await page.getByRole("button", { name: "Log out" }).click();
  await expect(page).toHaveURL(/\/$/);
  await page.goto("/app/billing");
  await expect(page).toHaveURL(/\/login\?next=/);
  await page.getByLabel("Email").fill(email);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Log in" }).click();
  await expect(page).toHaveURL(/\/app\/billing/);
});
