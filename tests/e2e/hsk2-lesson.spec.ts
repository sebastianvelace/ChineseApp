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

test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
  const hsk1Lessons = trackById("hsk")!.levels[0]!.units.flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  const at = "2026-11-30T12:00:00.000Z";
  const passed = Object.fromEntries(hsk1Lessons.map((id) => [id, { ratio: 1, at }]));
  await page.addInitScript((seeded) => {
    if (sessionStorage.getItem("hanlu-hsk2-seeded") === "1") return;
    sessionStorage.setItem("hanlu-hsk2-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify(seeded));
  }, { schemaVersion: 3, curriculumRev: 3, onboarded: true, locale: "en", dailyGoal: 20, track: "hsk", passed, seen: [], cards: [], xpEvents: [] });
});

test("completing an HSK 2 lesson shows what was learned and unlocks the next lesson", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/app/learn");
  await expect(page.locator('a[href="/app/lesson/h2-u01-l1"]')).toBeVisible();
  await page.locator('a[href="/app/unit/h2-u01"]').click();
  await expect(page).toHaveURL(/\/unit\/h2-u01$/);
  await expect(page.getByRole("heading", { name: "The body and health" })).toBeVisible();
  await expect(page.locator("[data-lock-reason]")).toHaveCount(0);

  await page.locator('a[href="/app/lesson/h2-u01-l1"]').click();
  await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  for (const item of assembleLesson("h2-u01-l1", [])) {
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "meaning") {
      await choose(page, getLearnable(item.itemId)!.gloss.en);
    } else if (item.type === "pinyin") {
      await choose(page, getLearnable(item.itemId)!.pinyin);
    } else if (item.type === "tone") {
      await choose(page, TONES[item.tone]!);
    } else if (item.type === "radical") {
      const radical = allRadicals().find((row) => row.id === item.radicalId)!;
      await choose(page, `${radical.variant} · ${radical.gloss.en}`);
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
    } else if (item.type === "stroke") {
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }

  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
  await expect(page.getByText("身体", { exact: true }).first()).toBeVisible();

  await page.getByRole("button", { name: "Back to the unit" }).click();
  await expect(page).toHaveURL(/\/unit\/h2-u01$/);
  await expect(page.locator('a[href="/app/lesson/h2-u01-l2"]')).toBeVisible();
});
