import assert from "node:assert/strict";
import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { assembleLesson, segmentIntoTiles } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence, getUnit } from "@/lib/content";

const LESSON = "h25-u03-l1";
const TONES = ["", "1 · high", "2 · rising", "3 · low", "4 · falling", "5 · neutral"];

/** A learner who finished units 1 and 2, so lesson 1 of unit 3 is open. */
test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-answers-seeded") === "1") return;
    sessionStorage.setItem("hanlu-answers-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    const at = new Date().toISOString();
    const ids = ["h25-u01", "h25-u02"].flatMap((unit) => [1, 2, 3, 4].map((n) => `${unit}-l${n}`).concat([`${unit}-tt`, `${unit}-rv`]));
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en", dailyGoal: 10, track: "hsk", passed: Object.fromEntries(ids.map((id) => [id, { at, ratio: 1 }])), seen: [], cards: [], xpEvents: [] }));
  });
});

async function answer(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).first().click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

test("a build question with two valid answers accepts the alternative one", async ({ page }) => {
  test.setTimeout(120_000);
  const items = assembleLesson(LESSON, []);
  const build = items.find((item) => item.type === "build")!;
  assert.ok(build.type === "build");
  const sentence = getSentence(build.sentenceId)!;
  const alternative = sentence.acceptedAnswers![0]!;
  const tiles = [...contentTokens(sentence).map((token) => token.text), ...build.extras];
  const order = segmentIntoTiles(alternative, tiles);
  expect(order.join("")).toBe(alternative.replace(/[？。！]/g, ""));

  await page.goto(`/app/lesson/${LESSON}`);
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  for (const item of items) {
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "meaning") {
      await answer(page, getLearnable(item.itemId)!.gloss.en);
    } else if (item.type === "pinyin") {
      await answer(page, getLearnable(item.itemId)!.pinyin);
    } else if (item.type === "tone") {
      await answer(page, TONES[item.tone]!);
    } else if (item.type === "radical") {
      const radical = allRadicals().find((row) => row.id === item.radicalId)!;
      await answer(page, `${radical.variant} · ${radical.gloss.en}`);
    } else if (item.type === "blank") {
      await answer(page, contentTokens(getSentence(item.sentenceId)!)[item.blankAt]!.text);
    } else if (item.type === "build") {
      const bank = page.locator("[data-tile-bank]");
      const isThis = item.sentenceId === sentence.id;
      const tilesToPlace = isThis ? order : contentTokens(getSentence(item.sentenceId)!).map((token) => token.text);
      for (const tile of tilesToPlace) await bank.getByRole("button", { name: tile, exact: true }).first().click();
      await page.getByRole("button", { name: "Check" }).click();
      if (isThis) {
        // The other correct way to write the sentence is right, not a miss.
        await expect(page.getByRole("status")).toContainText("Correct");
      }
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "stroke") {
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  expect(getUnit("h25-u03")).toBeTruthy();
});
