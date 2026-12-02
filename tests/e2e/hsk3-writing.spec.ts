import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence, trackById } from "@/lib/content";

const TONES = ["", "1 · high", "2 · rising", "3 · low", "4 · falling", "5 · neutral"];

async function choose(page: Page, label: string) {
  await page.locator(".choice-grid").getByRole("button", { name: label, exact: true }).first().click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

async function seedHsk3Progress(page: Page, extraPassed: string[] = []) {
  await withChineseVoice(page);
  const hsk = trackById("hsk")!;
  const priorLessons = [...hsk.levels[0]!.units, ...hsk.levels[1]!.units].flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  const at = "2026-12-01T12:00:00.000Z";
  const passed = Object.fromEntries([...priorLessons, ...extraPassed].map((id) => [id, { ratio: 1, at }]));
  await page.addInitScript((seeded) => {
    if (sessionStorage.getItem("hanlu-hsk3-seeded") === "1") return;
    sessionStorage.setItem("hanlu-hsk3-seeded", "1");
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

test("HSK 3 unit-ending lesson runs write-sentence and rubric-evaluated describe-image writing", async ({ page }) => {
  test.setTimeout(90_000);
  await seedHsk3Progress(page, ["h3-u01-l1", "h3-u01-l2", "h3-u01-l3", "h3-u01-l4"]);
  await page.goto("/app/lesson/h3-u01-l5");
  await startLessonFromIntro(page);

  let sawWriteSentence = false;
  let sawDescribeImage = false;
  let practiceDone = 0;
  let practiceTotal = 0;

  for (const item of assembleLesson("h3-u01-l5", [])) {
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
      }
      practiceTotal += 1;
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    } else if (item.type === "describe-image") {
      sawDescribeImage = true;
      practiceDone += 1;
      practiceTotal += 1;
      const word = getLearnable(item.itemId)!;
      const model = getSentence(item.sentenceId)!;
      await expect(page.getByText("Describe the scene using this word")).toBeVisible();
      const box = page.getByRole("textbox", { name: "Describe the scene using this word" });
      await box.fill(`我的新${word.hanzi}在桌子上。`);
      await page.getByRole("button", { name: "Check rubric" }).click();
      await expect(page.getByText(`✓ Includes “${word.hanzi}”`)).toBeVisible();
      await expect(page.getByText("✓ Forms a complete sentence (4+ characters)")).toBeVisible();
      await expect(page.getByText(model.hanzi)).toBeVisible();
      const passBtn = page.getByRole("button", { name: "Matches rubric" });
      await expect(passBtn).toBeDisabled();
      await page.getByLabel("Fits the picture naturally").check();
      await expect(passBtn).toBeEnabled();
      await passBtn.click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }

  expect(sawWriteSentence).toBe(true);
  expect(sawDescribeImage).toBe(true);
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByText(`Strokes and tones: ${practiceDone} of ${practiceTotal} (not counted)`)).toBeVisible();
});
