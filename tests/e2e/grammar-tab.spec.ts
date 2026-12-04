import { expect, test, type Page } from "@playwright/test";

async function seed(page: Page) {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-grammar-seeded")) return;
    sessionStorage.setItem("hanlu-grammar-seeded", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en", seen: [], cards: [], reviews: [] }));
  });
}

test("Grammar is its own tab with fundamentals and every HSK level", async ({ page }) => {
  await seed(page);
  await page.goto("/app/learn");
  await page.getByRole("link", { name: "Grammar", exact: true }).click();
  await expect(page).toHaveURL(/\/app\/grammar$/);
  await expect(page.getByRole("link", { name: "Grammar", exact: true })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: "Fundamentals" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Twin characters: people, body and actions/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Pinyin and tones trainer/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Core radicals and picture characters/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /The 7 stroke order rules/ })).toBeVisible();
  // Sheets tied to a level live under that level, not under Fundamentals.
  await expect(page.getByRole("link", { name: /Sheet 3\.1.*Sentence structures and key particles/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Sheet 6\.1/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Sheet 3\.2/ })).toHaveCount(0);

  // HSK 2 and 3 points used to be hidden; now each level lists its whole syllabus.
  await page.getByRole("button", { name: "HSK 2" }).click();
  await expect(page.getByRole("button", { name: "HSK 2" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("heading", { name: "All HSK 2 points · 78" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Sheet 3\.1/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Comparing with 比/ }).first()).toBeVisible();
  await page.getByRole("searchbox", { name: "Search HSK 2 grammar" }).fill("别");
  await page.getByRole("link", { name: /Negative commands with 别/ }).click();
  await expect(page).toHaveURL(/\/app\/grammar\/g25-2-/);
  await expect(page.getByRole("link", { name: "Grammar", exact: true })).toHaveAttribute("aria-current", "page");

  // Back lands on the same level.
  await page.getByRole("link", { name: "Back" }).click();
  await expect(page).toHaveURL(/\/app\/grammar\?level=2$/);
  await expect(page.getByRole("button", { name: "HSK 2" })).toHaveAttribute("aria-pressed", "true");
});

test("Practice keeps only words and reviews, and Situations moved to Read", async ({ page }) => {
  await seed(page);
  await page.goto("/app/practice");
  await expect(page.getByRole("heading", { name: "Practice" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Trainers" })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Situations/ })).toHaveCount(0);

  await page.getByRole("link", { name: "Read", exact: true }).click();
  await page.getByRole("link", { name: /Situations/ }).click();
  await expect(page).toHaveURL(/\/app\/situations$/);
  await expect(page.getByRole("link", { name: "Read", exact: true })).toHaveAttribute("aria-current", "page");
});

test("old links to the guides list land on Grammar", async ({ page }) => {
  await seed(page);
  await page.goto("/app/guides");
  await expect(page).toHaveURL(/\/app\/grammar$/);
});

test("a hard point links to a curated video on YouTube, hidden offline", async ({ page, context }) => {
  await seed(page);
  await page.goto("/app/grammar/g25-2-6.3.4-1");
  const link = page.getByRole("link", { name: /Comparaciones con 比.*Simple Chinese · In Spanish.*opens YouTube/ });
  await expect(link).toHaveAttribute("href", "https://www.youtube.com/watch?v=OohKV0d-_Io");
  await expect(link).toHaveAttribute("target", "_blank");
  await context.setOffline(true);
  await expect(page.getByRole("heading", { name: "Video explanation" })).toHaveCount(0);
  await context.setOffline(false);
  await expect(link).toBeVisible();

  await page.goto("/app/grammar/g25-2-6.2.2-1");
  await expect(page.getByRole("heading", { name: "Negative commands with 别" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Video explanation" })).toHaveCount(0);
});
