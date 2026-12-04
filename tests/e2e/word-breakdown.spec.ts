import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";

// 老 and 师 have no written composition note: the breakdown must still give each character's reading and meaning.
const ids = ["w-老师-lao3shi1", "w-你-ni3"];

async function seed(page: Page) {
  await withChineseVoice(page);
  await page.addInitScript((ids) => {
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en",
      seen: ids.map((id) => ({ id, at: new Date().toISOString(), nodeId: "h25-u01-l1" })),
    }));
  }, ids);
}

test("the practice word list opens the character breakdown", async ({ page }) => {
  await seed(page);
  await page.goto("/app/practice");
  const row = page.getByRole("listitem").filter({ hasText: "老师" });
  await row.getByRole("button", { name: "Breakdown" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet.getByRole("heading", { name: "Character breakdown" })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Hear 老", exact: true })).toBeVisible();
  await expect(sheet.getByRole("button", { name: "Hear 师", exact: true })).toBeVisible();
  await expect(sheet.getByText("lǎo", { exact: true })).toBeVisible();
});

test("the word page shows every character even without a written note", async ({ page }) => {
  await seed(page);
  await page.goto("/app/practice");
  await page.getByRole("link", { name: /老师/ }).click();
  await expect(page).toHaveURL(/\/app\/word\//);
  await expect(page.getByRole("heading", { name: "Character breakdown" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Hear 老", exact: true })).toBeVisible();
  await expect(page.getByText("shī", { exact: true })).toBeVisible();
});
