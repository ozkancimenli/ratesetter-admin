import { test, expect } from "@playwright/test";

test("search + add + inline edit", async ({ page }) => {
  await page.goto("/");

  await page.getByPlaceholder("Search by project or role").fill("Frontend");

  await expect(page.getByRole("row")).toContainText("Frontend");

  await page.getByRole("button", { name: "Add Rate" }).click();

  await page.getByLabel("Project").fill("Marketing Site");
  await page.getByLabel("Role").fill("Frontend");
  await page.getByLabel("Hourly Rate").fill("88");

  await page.getByRole("button", { name: "Create Rate" }).click();

  await expect(page.getByText("$88")).toBeVisible();

  // Wait for the cell to be ready
  await page.waitForTimeout(500);

  // Find the $88 cell and double click
  const rateCell = page.locator('text="$88"').first();
  await rateCell.dblclick();

  // Wait for input to appear
  await page.waitForSelector('input[type="number"]', { state: 'visible' });

  // Fill the input
  const input = page.locator('input[type="number"]').first();
  await input.fill("92");
  await page.keyboard.press("Enter");

  await expect(page.getByText("$92")).toBeVisible();
});

