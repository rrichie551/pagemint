import { expect, test } from "@playwright/test";
import { collectErrors, expectNoHorizontalOverflow } from "./helpers";

const PAGES = [
  "/",
  "/pricing",
  "/tools/ebook-title-generator",
  "/try",
  "/affiliates",
  "/for/lead-magnets",
  "/for/amazon-kdp",
  "/for/coaches",
  "/for/course-creators",
  "/for/real-estate-agents",
  "/for/digital-products",
  "/for/agencies",
  "/login",
  "/signup",
  "/terms",
  "/privacy",
];

for (const path of PAGES) {
  test(`${path} fits the screen and has no errors`, async ({ page }) => {
    const errors = collectErrors(page);
    await page.goto(path);
    await expect(page.locator("h1").first()).toBeVisible();
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    await expectNoHorizontalOverflow(page);
    expect(errors).toEqual([]);
  });
}

test("navigation works on this screen size", async ({ page, isMobile }) => {
  await page.goto("/");
  const width = page.viewportSize()!.width;
  if (width < 1024) {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("navigation", { name: "Mobile" }).getByRole("link", { name: "Pricing" }).click();
  } else {
    await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Pricing" }).click();
  }
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole("heading", { level: 1, name: "Pricing" })).toBeVisible();
  void isMobile;
});

test("hero idea box shows a free outline, then carries the idea into sign-up", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("What is your ebook about?").fill("A checklist for first-time landlords");
  await page.getByRole("button", { name: "Create my ebook free" }).click();
  await expect(page).toHaveURL(/\/try\?idea=/);
  await expect(page.getByTestId("try-outline").locator("li")).toHaveCount(5);
  await expectNoHorizontalOverflow(page);
  await page.getByRole("link", { name: "Write this ebook free" }).click();
  await expect(page).toHaveURL(/\/signup\?idea=/);
  await expect(page.getByText("“A checklist for first-time landlords”")).toBeVisible();
});

test("free title generator works without an account", async ({ page }) => {
  await page.goto("/tools/ebook-title-generator");
  await page.getByLabel("Topic").fill("meal prep");
  await page.getByRole("button", { name: "Get 10 titles" }).click();
  await expect(page.getByRole("link", { name: "Write this ebook" })).toHaveCount(10);
  await expectNoHorizontalOverflow(page);
});

test("pricing toggles to yearly", async ({ page }) => {
  await page.goto("/pricing");
  await page.getByRole("button", { name: /Yearly/ }).click();
  await expect(page.getByText("$190")).toBeVisible();
  await expect(page.getByText("$390")).toBeVisible();
});
