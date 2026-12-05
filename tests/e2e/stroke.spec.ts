import { expect, test, type Page } from "@playwright/test";
import { finishOnboarding, withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, characterCue, contentTokens, getLearnable, getSentence } from "@/lib/content";

const TONES = ["", "1 · high", "2 · rising", "3 · low", "4 · falling", "5 · neutral"];
const LESSON = "h25-u01-l1";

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
 * Lesson 1: "Show me" draws the answer with the counter following, then lets you trace it;
 * "Skip" moves on. Neither is a miss, neither comes back, and the lesson passes if the rest is right.
 */
test("Show me and Skip on strokes do not fail or repeat the lesson, and the counter moves", async ({ page }) => {
  test.setTimeout(150_000);
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  const trail = page.getByRole("list", { name: "Your path" }).filter({ hasText: "Saying hello" });
  await expect(trail.getByText("Finish lesson 1 first")).toBeVisible();
  await trail.getByRole("link", { name: /Saying hello/ }).click();
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  let strokes = 0;
  for (const item of assembleLesson(LESSON, [])) {
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "meaning") {
      await answer(page, getLearnable(item.itemId)!.gloss.en);
    } else if (item.type === "pinyin") {
      await answer(page, getLearnable(item.itemId)!.pinyin);
    } else if (item.type === "tone") {
      // (That tones stay out of the 80% is covered by the lesson-score unit test.)
      await answer(page, TONES[item.tone]!);
    } else if (item.type === "radical") {
      const radical = allRadicals().find((row) => row.id === item.radicalId)!;
      await answer(page, `${radical.variant} · ${radical.gloss.en}`);
    } else if (item.type === "blank") {
      await answer(page, contentTokens(getSentence(item.sentenceId)!)[item.blankAt]!.text);
    } else if (item.type === "build") {
      const bank = page.locator("[data-tile-bank]");
      for (const token of contentTokens(getSentence(item.sentenceId)!)) await bank.getByRole("button", { name: token.text, exact: true }).first().click();
      await page.getByRole("button", { name: "Check" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "stroke") {
      strokes += 1;
      const status = page.locator("[data-stroke-status]");
      await expect(status).toContainText(/Stroke 0 of \d+/);
      if (strokes === 1) {
        const cue = characterCue(item.char, item.itemId)!;
        const prompt = page.locator("[data-character-cue]");
        await expect(prompt).toContainText(cue.pinyin);
        await expect(prompt).toContainText(cue.gloss.en);
        await expect(prompt.getByRole("button", { name: "Play pronunciation" })).toBeVisible();
        await expect(page.locator(".stroke-grid")).toHaveCSS("background-image", /^linear-gradient/);
        await page.getByRole("button", { name: "Show me" }).click();
        // The counter follows the drawing instead of staying at 0.
        await expect(status).toContainText(/Stroke [1-9]\d* of \d+/, { timeout: 15_000 });
        await expect(status).toContainText("trace it yourself", { timeout: 20_000 });
      }
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }

  // Nothing came back: the lesson ends right away and passes.
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByText("Strokes and tones:")).toBeVisible();
  await expect(page.locator(".handscroll-result-seal")).toBeVisible();
  expect(strokes).toBeGreaterThan(0);

  await page.getByRole("button", { name: "Back to the unit" }).click();
  const steps = page.getByRole("list", { name: "Your path" });
  await expect(steps.getByRole("link", { name: /Saying hello/ }).locator(".handscroll-seal")).toBeVisible();
  await expect(steps.locator('[aria-current="step"]')).toHaveAttribute("href", /h25-u01-l2$/);
  await page.reload();
  await expect(steps.getByRole("link", { name: /Saying hello/ }).locator(".handscroll-seal")).toBeVisible();
});
