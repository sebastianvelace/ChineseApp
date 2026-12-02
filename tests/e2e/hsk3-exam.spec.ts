import { expect, test } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { examItems, getMockExam, isWriting } from "@/lib/exam";
import { getOralExam } from "@/lib/oral";

const PINYIN_MARKS = /[āēīōūǎěǐǒǔǖǘǚǜàèìòù]/;

test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-hsk3-exam-seeded") === "1") return;
    sessionStorage.setItem("hanlu-hsk3-exam-seeded", "1");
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

test("HSK 3 written mock runs all 70 items, restricts pinyin to writing slots, and recommends units", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/app/exam/hsk3-mock-01");
  await expect(page.getByRole("heading", { name: "HSK 3 Mock exam 1" })).toBeVisible();
  await expect(page.getByText("30 listening, 30 reading, and 10 writing questions.")).toBeVisible();

  await expect(async () => {
    await page.getByRole("button", { name: "Practice without a timer" }).click();
    await expect(page.getByRole("group", { name: "Answer options" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  const items = examItems(getMockExam("hsk3-mock-01")!);
  let checkedListenNoPinyin = false;
  let checkedReadNoPinyin = false;
  let checkedWriteShowsSlotPinyin = false;

  for (let i = 0; i < items.length; i += 1) {
    const row = items[i]!;
    if (isWriting(row.type)) {
      if (i === 60) {
        await expect(page.locator(".stroke-grid")).toBeVisible();
        await expect(page.locator("section")).toContainText(row.item.charPinyin!);
        await expect(page.locator("section ruby")).toHaveCount(0);
        checkedWriteShowsSlotPinyin = true;
        await page.getByRole("button", { name: "Skip" }).click();
        await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
      } else {
        if (i === 61) await page.getByRole("button", { name: "Use keyboard (IME)" }).click();
        const input = page.getByPlaceholder("Type the character");
        await input.fill(i === 61 ? "错" : row.item.targetChar!);
        await page.getByRole("button", { name: "Continue", exact: true }).click();
      }
      continue;
    }

    const options = page.getByRole("group", { name: "Answer options" });
    if (row.type === "listen-text" || row.type === "listen-question") {
      checkedListenNoPinyin = true;
      expect(await page.locator("section").innerText()).not.toMatch(PINYIN_MARKS);
    }
    if (row.type === "read-question") {
      checkedReadNoPinyin = true;
      expect(await page.locator("section").innerText()).not.toMatch(PINYIN_MARKS);
    }

    const pick = (row.item.grammarIds?.length ?? 0) > 0 ? (row.item.answer + 1) % 3 : row.item.answer;
    await options.getByRole("button").nth(pick).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }

  expect(checkedListenNoPinyin).toBe(true);
  expect(checkedReadNoPinyin).toBe(true);
  expect(checkedWriteShowsSlotPinyin).toBe(true);
  await expect(page.getByText("Approximate score:")).toBeVisible();
  await expect(page.locator("[data-exam-recommendations]")).toBeVisible();
});

test("HSK 3 oral practice runs all 15 items without a microphone and evaluates via rubric", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/app/oral/hsk3-oral-01");
  await expect(page.getByRole("heading", { name: "HSK 3 Speaking Mock" })).toBeVisible();
  await expect(page.getByText("8 repeat-aloud items, 5 picture descriptions, and 2 questions (~15 min).")).toBeVisible();

  await page.getByRole("button", { name: "Practice without microphone" }).click();
  const oral = getOralExam("hsk3-oral-01")!;

  for (let i = 0; i < oral.items.length; i += 1) {
    const item = oral.items[i]!;
    await expect(page.getByText(`Item ${i + 1} of 15`)).toBeVisible();
    if (item.part === "respond") {
      await page.getByRole("button", { name: "Speak now" }).click();
    }
    await page.getByRole("button", { name: "Done speaking aloud" }).click();
    if (i === 0) {
      await page.getByRole("button", { name: "Needs more practice" }).click();
      continue;
    }
    const boxes = page.getByRole("checkbox");
    for (let c = 0; c < 3; c += 1) {
      await boxes.nth(c).check();
    }
    await page.getByRole("button", { name: "Mark item completed" }).click();
  }

  await expect(page.getByText("14 / 15 · 93%")).toBeVisible();
  await expect(page.getByText("Self-evaluated score: ~93 / 100")).toBeVisible();
});
