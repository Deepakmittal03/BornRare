import { expect, test } from "@playwright/test";

test.describe("BornRare End-to-End User Journeys", () => {
  test("Landing shows Discover form immediately -> Results -> Customize -> Battle -> Explorer", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /How rare is your/i })).toBeVisible();
    await expect(page.getByRole("heading", { name: /Discover your birthday rarity/i })).toBeVisible();
    await expect(page.locator("#country-select")).toContainText("India");

    await page.fill("#displayName", "Alex E2E");
    await page.fill("#dobPicker", "1998-12-25");
    await page.click("button[type='submit']");

    await expect(page).toHaveURL(/\/results/, { timeout: 15_000 });
    await expect(page.getByText(/Alex E2E, your birthday has a story of its own/i)).toBeVisible();
    await expect(page.getByText("100", { exact: true }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: /Share on X \/ Twitter/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Share on LinkedIn/i })).toBeVisible();
    await expect(page.getByRole("button", { name: /Share on Instagram/i })).toBeVisible();

    await page.getByRole("link", { name: /Customize & Share Card/i }).click();
    await expect(page).toHaveURL(/\/customize/);
    await expect(page.getByText("Alex E2E")).toBeVisible();

    await page.goto("/battle");
    await page.fill("#nameA", "Maya");
    await page.fill("#dobA", "1997-12-25");
    await page.fill("#nameB", "Jordan");
    await page.fill("#dobB", "1999-09-09");
    await page.getByRole("button", { name: /Start Birthday Battle/i }).click();
    await expect(page.getByText(/Maya has the rarer calendar birthday/i)).toBeVisible();

    await page.goto("/explore");
    await expect(page.getByText(/366-Day Calendar Heatmap/i)).toBeVisible();
  });

  test("Invalid future birthday is rejected on Discover form", async ({ page }) => {
    await page.goto("/discover");
    await page.fill("#displayName", "FutureUser");
    await page.fill("#dobPicker", "2099-01-01");
    await expect(page.getByText(/cannot be in the future/i)).toBeVisible();
  });

  test("Unauthorized admin API access returns 401", async ({ request }) => {
    const resp = await request.get("/api/admin/overview");
    expect(resp.status()).toBe(401);
  });
});
