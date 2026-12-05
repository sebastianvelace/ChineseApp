import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence, trackById } from "@/lib/content";

const TONES = ["", "1 · high", "2 · rising", "3 · low", "4 · falling", "5 · neutral"];

async function choose(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).first().click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

async function seedProgress(page: Page, extraPassed: string[] = []) {
  await withChineseVoice(page);
  const hsk1Lessons = trackById("hsk")!.levels[0]!.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  const at = "2026-11-30T12:00:00.000Z";
  const passed = Object.fromEntries([...hsk1Lessons, ...extraPassed].map((id) => [id, { ratio: 1, at }]));
  await page.addInitScript((seeded) => {
    if (sessionStorage.getItem("hanlu-hsk2-seeded") === "1") return;
    sessionStorage.setItem("hanlu-hsk2-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify(seeded));
  }, { schemaVersion: 3, curriculumRev: 3, onboarded: true, locale: "en", dailyGoal: 20, track: "hsk", passed, seen: [], cards: [], xpEvents: [] });
}

async function startLessonFromIntro(page: Page) {
  await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
}

async function walkLessonItems(page: Page, lessonId: string) {
  let sawComponent = false;
  let sawWriteSentence = false;
  let practiceDone = 0;
  let practiceTotal = 0;

  for (const item of assembleLesson(lessonId, [])) {
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "meaning") {
      await choose(page, getLearnable(item.itemId)!.gloss.en);
    } else if (item.type === "pinyin") {
      await choose(page, getLearnable(item.itemId)!.pinyin);
    } else if (item.type === "tone") {
      practiceDone += 1;
      practiceTotal += 1;
      await choose(page, TONES[item.tone]!);
    } else if (item.type === "radical") {
      const radical = allRadicals().find((row) => row.id === item.radicalId)!;
      await choose(page, `${radical.variant} · ${radical.gloss.en}`);
    } else if (item.type === "component") {
      sawComponent = true;
      await expect(page.getByText("Complete the character")).toBeVisible();
      await expect(page.getByText(item.pattern)).toBeVisible();
      await choose(page, item.answer);
    } else if (item.type === "blank") {
      await choose(page, contentTokens(getSentence(item.sentenceId)!)[item.blankAt]!.text);
    } else if (item.type === "choose-sentence") {
      await choose(page, getSentence(item.sentenceId)!.hanzi);
    } else if (item.type === "build") {
      const bank = page.locator("[data-tile-bank]");
      for (const token of contentTokens(getSentence(item.sentenceId)!)) {
        await bank.getByRole("button", { name: token.text, exact: true }).first().click();
      }
      await page.getByRole("button", { name: "Check" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "stroke" || item.type === "write-sentence") {
      if (item.type === "write-sentence") {
        sawWriteSentence = true;
        await expect(page.getByText("Write the character for this pinyin")).toBeVisible();
        await expect(page.getByText(item.charPinyin, { exact: true })).toBeVisible();
      }
      practiceTotal += 1;
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }

  return { sawComponent, sawWriteSentence, practiceDone, practiceTotal };
}

test("completing an HSK 2 lesson shows what was learned and unlocks the next lesson", async ({ page }) => {
  test.setTimeout(90_000);
  await seedProgress(page);
  await page.goto("/app/learn");
  await expect(page.getByRole("link", { name: "Continue · Lesson 1", exact: true })).toHaveAttribute("href", "/app/lesson/h2-u01-l1");
  await page.locator('a[href="/app/unit/h2-u01"]').click();
  await expect(page).toHaveURL(/\/unit\/h2-u01$/);
  await expect(page.getByRole("heading", { name: "The body and health" })).toBeVisible();
  await expect(page.locator("[data-lock-reason]")).toHaveCount(0);

  await page.locator('a[href="/app/lesson/h2-u01-l1"]').click();
  await startLessonFromIntro(page);
  await walkLessonItems(page, "h2-u01-l1");

  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
  await expect(page.getByText("身体", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: "Back to the unit" }).click();
  await expect(page).toHaveURL(/\/unit\/h2-u01$/);
  await expect(page.locator('a[href="/app/lesson/h2-u01-l2"]')).toBeVisible();
});

test("HSK 2 writing lessons run component completion and sentence pinyin recall without blocking pass", async ({ page }) => {
  test.setTimeout(90_000);
  await seedProgress(page, ["h2-u01-l1", "h2-u01-l2"]);
  await page.goto("/app/lesson/h2-u01-l3");
  await startLessonFromIntro(page);

  const summary = await walkLessonItems(page, "h2-u01-l3");
  expect(summary.sawComponent).toBe(true);
  expect(summary.sawWriteSentence).toBe(true);

  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByText(`Strokes and tones: ${summary.practiceDone} of ${summary.practiceTotal} (not counted)`)).toBeVisible();
});
