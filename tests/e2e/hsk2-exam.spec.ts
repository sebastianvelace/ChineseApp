import { expect, test } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { examItems, getMockExam, isWriting } from "@/lib/exam";

const PINYIN_MARKS = /[āēīōūǎěǐǒǔǖǘǚǜàèìòù]/;

test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-hsk2-exam-seeded") === "1") return;
    sessionStorage.setItem("hanlu-hsk2-exam-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3,
      curriculumRev: 3,
      onboarded: true,
      locale: "en",
      dailyGoal: 20,
      track: "hsk",
      passed: {},
      seen: [],
      cards: [],
      xpEvents: [],
    }));
  });
});

test("HSK 2 mocks open from Learn, hide listening pinyin, accept grid and IME writing, and show recommendations", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/app/learn");
  await page.getByRole("button", { name: "HSK 2" }).click();
  const exams = page.locator("[data-mock-exams]:visible");
  await expect(exams).toContainText("HSK 2 mock exams");
  await exams.locator("summary").click();
  const mockLink = exams.locator('a[href="/app/exam/hsk2-mock-01"]');
  await expect(mockLink).toBeVisible();
  await expect(exams.locator('a[href="/app/exam/hsk2-mock-02"]')).toBeVisible();
  await expect(exams.locator('a[href="/app/exam/hsk2-mock-03"]')).toBeVisible();

  await mockLink.click();
  await expect(page).toHaveURL(/\/app\/exam\/hsk2-mock-01$/);
  await expect(page.getByText("25 listening, 25 reading, and 10 writing questions.")).toBeVisible();

  await expect(async () => {
    await page.getByRole("button", { name: "Practice without a timer" }).click();
    await expect(page.getByRole("group", { name: "Answer options" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  const items = examItems(getMockExam("hsk2-mock-01")!);
  let checkedListeningNoPinyin = false;
  let checkedReadingHasPinyin = false;
  let usedImeRight = false;
  let usedImeWrong = false;
  let usedGridSkip = false;

  for (let i = 0; i < items.length; i += 1) {
    const row = items[i]!;
    if (isWriting(row.type)) {
      if (i === 50) {
        // First writing item defaults to the free recall StrokePad grid.
        usedGridSkip = true;
        await expect(page.locator(".stroke-grid")).toBeVisible();
        await page.getByRole("button", { name: "Skip" }).click();
        await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
      } else {
        if (i === 51) await page.getByRole("button", { name: "Use keyboard (IME)" }).click();
        const input = page.getByPlaceholder("Type the character");
        if (i === 51) {
          usedImeWrong = true;
          await input.fill("错");
        } else {
          usedImeRight = true;
          await input.fill(row.item.targetChar!);
        }
        await page.getByRole("button", { name: "Continue", exact: true }).click();
      }
      continue;
    }

    const options = page.getByRole("group", { name: "Answer options" });
    if (row.type.startsWith("listen-") && (row.type === "listen-text" || row.type === "listen-question")) {
      checkedListeningNoPinyin = true;
      expect(await options.innerText()).not.toMatch(PINYIN_MARKS);
    }
    if (row.type === "read-question") {
      checkedReadingHasPinyin = true;
      expect(await page.locator("section").innerText()).toMatch(PINYIN_MARKS);
    }

    // Intentionally miss one grammar-tagged reading question so recommendations render.
    const missOnPurpose = i === 35;
    const pick = missOnPurpose ? (row.item.answer + 1) % 3 : row.item.answer;
    await options.getByRole("button").nth(pick).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }

  expect(checkedListeningNoPinyin).toBe(true);
  expect(checkedReadingHasPinyin).toBe(true);
  expect(usedGridSkip && usedImeRight && usedImeWrong).toBe(true);

  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  await expect(page.getByText("57 / 60 · 95%")).toBeVisible();
  await expect(page.getByText(/Approximate score: ~\d+ \/ 300/)).toBeVisible();
  await expect(page.getByText(/Time used:/)).toBeVisible();
  await expect(page.getByText("Listening")).toBeVisible();
  await expect(page.getByText("Reading")).toBeVisible();
  await expect(page.getByText("Writing")).toBeVisible();
  await expect(page.locator("[data-exam-recommendations]")).toBeVisible();
  await expect(page.locator("[data-review-row]")).toHaveCount(60);
});

test("HSK 2 mock reading-only mode numbers from 1 of 25", async ({ page }) => {
  await page.goto("/app/exam/hsk2-mock-02");
  await expect(async () => {
    await page.getByRole("button", { name: "Practice reading only" }).click();
    await expect(page.getByText("Question 1 of 25")).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
});
