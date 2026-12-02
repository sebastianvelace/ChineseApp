import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { buildUnitExam, examCounts, examItems } from "@/lib/exam";
import { getUnit } from "@/lib/content";

const UNIT = "h25-u01";
const HANZI = /[㐀-鿿]/;
const PINYIN_MARKS = /[āēīōūǎěǐǒǔǖǘǚǜàèìòù]/;

test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-exam-seeded") === "1") return;
    sessionStorage.setItem("hanlu-exam-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en", dailyGoal: 10, track: "hsk", passed: {}, seen: [], cards: [], xpEvents: [] }));
  });
});

async function start(page: Page) {
  await page.goto(`/app/test/${UNIT}`);
  await expect(async () => {
    await page.getByRole("button", { name: "Start unit test" }).click();
    await expect(page.getByRole("group", { name: "Answer options" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
}

/** Answer every question, right or wrong, by option position. */
async function answerAll(page: Page, right: boolean) {
  const items = examItems(buildUnitExam(getUnit(UNIT)!));
  for (const row of items) {
    const pick = right ? row.item.answer : (row.item.answer + 1) % row.choices.length;
    const group = page.getByRole("group", { name: "Answer options" });
    await group.getByRole("button").nth(pick).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  return items.length;
}

test("listening options are plain text, and Continue works while the audio is still playing", async ({ page }) => {
  await start(page);
  const options = page.getByRole("group", { name: "Answer options" });
  const text = await options.innerText();
  expect(text).not.toMatch(HANZI);
  expect(text).not.toMatch(PINYIN_MARKS);
  // The audio never ends in this browser: Play stays on "Playing", and answering still moves on.
  await page.getByRole("button", { name: "Play audio" }).click();
  await expect(page.getByRole("button", { name: "Playing" })).toBeDisabled();
  await options.getByRole("button").first().click();
  await expect(page.getByRole("button", { name: "Continue", exact: true })).toBeEnabled();
});

test("a failed unit exam shows the score, the pass mark, what is missing, and the review", async ({ page }) => {
  test.setTimeout(90_000);
  await start(page);
  const total = await answerAll(page, false);
  await expect(page.getByRole("heading", { name: "Not passed yet" })).toBeVisible();
  await expect(page.getByText("You need 80% to pass.")).toBeVisible();
  await expect(page.getByText(`0 / ${total} · 0%`)).toBeVisible();
  await expect(page.locator("[data-exam-unlock]")).toContainText("more correct answers to pass");
  // Every question is reviewed, now with the Chinese shown.
  await expect(page.locator("[data-review-row]")).toHaveCount(total);
  expect(await page.locator("[data-review-row]").first().innerText()).toMatch(HANZI);
  await page.getByRole("button", { name: "Review mistakes" }).click();
  await expect(page.locator("[data-review-row]")).toHaveCount(total);
  await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
});

test("passing tells you which unit you unlocked and lets you review", async ({ page }) => {
  test.setTimeout(90_000);
  await start(page);
  const total = await answerAll(page, true);
  await expect(page.getByRole("heading", { name: "Passed" })).toBeVisible();
  await expect(page.getByText(`${total} / ${total} · 100%`)).toBeVisible();
  await expect(page.locator("[data-exam-unlock]")).toContainText("You unlocked Unit 2");
  await expect(page.locator("[data-review-row]")).toHaveCount(total);
});

test("a closed unit says why", async ({ page }) => {
  await page.goto("/app/learn");
  const reasons = page.locator("[data-lock-reason]");
  await expect(reasons.first()).toContainText("Finish Unit 1");
  await page.goto("/app/unit/h25-u03");
  const banner = page.locator("[data-lock-reason]").first();
  await expect(banner).toContainText("Finish Unit 2");
  await page.goto("/app/unit/h25-u02");
  await expect(page.locator("[data-lock-reason]").first()).toContainText("Finish Unit 1");
  await expect(page.locator("[data-lock-reason]").first()).toContainText("pass the Unit 1 exam");
  await page.goto("/app/unit/h25-u01");
  await expect(page.getByText("Finish lesson 1 first").first()).toBeVisible();
});

test("reading-only HSK 2 unit exam numbers from 1 of reading total without DOM nesting warnings", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  const total = examCounts(buildUnitExam(getUnit("h2-u01")!)).reading;
  await page.goto("/app/test/h2-u01");
  await expect(async () => {
    await page.getByRole("button", { name: "Practice reading only" }).click();
    await expect(page.getByRole("group", { name: "Answer options" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  await expect(page.getByText(`Question 1 of ${total}`)).toBeVisible();
  for (let i = 0; i < total; i += 1) {
    await page.getByRole("group", { name: "Answer options" }).getByRole("button").first().click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "Results" })).toBeVisible();
  const rows = page.locator("[data-review-row]");
  await expect(rows).toHaveCount(total);
  await expect(rows.nth(0)).toContainText(`Question 1 of ${total}`);
  await expect(rows.nth(total - 1)).toContainText(`Question ${total} of ${total}`);
  expect(errors).toEqual([]);
});
