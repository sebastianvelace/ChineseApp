import { expect, test, type Page } from "@playwright/test";
import { finishOnboarding, withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence } from "@/lib/content";
import { afterAnswer, initialPlays, itemKey, lessonProgress, type TurnResult } from "@/lib/lesson-queue";

const TONES = ["", "1 · high", "2 · rising", "3 · low", "4 · falling", "5 · neutral"];
const LESSON = "ev-u01-l1";

async function answer(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).first().click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

/**
 * B1 and B2: miss 你 on meaning, scramble the build, give up on the stroke (tapping
 * "Skip" twice). No stale result may land on the next question, and a miss on a
 * retried question must not move the review counter; the question comes back.
 */
test("retries start clean, a miss keeps the counter still, and the lesson ends once misses are fixed", async ({ page }) => {
  test.setTimeout(180_000);
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await page.goto(`/app/lesson/${LESSON}`);
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  const items = assembleLesson(LESSON, []);
  const firstMeaning = itemKey(items.find((item) => item.type === "meaning")!);
  let queue = initialPlays(items);
  const answers = new Map<string, TurnResult>();
  const seen = new Map<string, number>();
  let strokeTaps = 0;

  for (let index = 0; index < queue.length; index += 1) {
    const play = queue[index]!;
    const { item } = play;
    const key = itemKey(item);
    const attempt = seen.get(key) ?? 0;
    seen.set(key, attempt + 1);

    if (play.recycle) {
      const progress = lessonProgress(queue, answers);
      const counter = page.getByRole("progressbar", { name: "Review your misses" });
      await expect(counter).toHaveAttribute("aria-valuenow", String(progress.fixed));
      await expect(counter).toHaveAttribute("aria-valuemax", String(progress.missed));
    }

    let ok = true;
    let result: TurnResult | undefined;
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      continue;
    } else if (item.type === "meaning") {
      const right = getLearnable(item.itemId)!.gloss.en;
      // 你: wrong the first time and on its first retry, right on the second retry.
      ok = !(key === firstMeaning && attempt < 2);
      const label = ok ? right : item.options.map((id) => getLearnable(id)!.gloss.en).find((text) => text !== right)!;
      await answer(page, label);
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
      ok = attempt > 0;
      const tokens = contentTokens(getSentence(item.sentenceId)!);
      const bank = page.locator("[data-tile-bank]");
      for (const token of ok ? tokens : [...tokens].reverse()) {
        await bank.getByRole("button", { name: token.text, exact: true }).first().click();
      }
      await page.getByRole("button", { name: "Check" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "stroke") {
      // A skipped stroke is neither a miss nor a retry.
      result = "skipped";
      await page.getByRole("button", { name: "Skip" }).click();
      if (strokeTaps === 0) {
        // An impatient second tap used to leave a pending result for the next question.
        await page.getByRole("button", { name: "Skip" }).click({ timeout: 1_000 }).catch(() => undefined);
      }
      strokeTaps += 1;
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
      if (strokeTaps === 1) {
        // B1: long enough for any leftover timer to fire; the next question must stay unanswered.
        await page.waitForTimeout(1_500);
        await expect(page.getByRole("status")).toHaveCount(0);
      }
    }
    const outcome = result ?? ok;
    answers.set(play.key, outcome);
    queue = afterAnswer(queue, index, outcome);
  }

  // 14 of 17 right on the first try passes; every fixable miss was fixed on the way.
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  const final = lessonProgress(queue, answers);
  expect(final.fixed).toBe(final.missed);
});
