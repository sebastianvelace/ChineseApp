import { expect, test, type Page } from "@playwright/test";
import { finishOnboarding } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence } from "@/lib/content";

async function answer(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).first().click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    // A browser that can speak but has no Chinese voice.
    const synth = { getVoices: () => [{ lang: "en-US", name: "English", localService: true, default: true, voiceURI: "en" }], speak() {}, cancel() {}, pause() {}, resume() {}, addEventListener() {}, removeEventListener() {}, speaking: false, pending: false, paused: false };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("without a Chinese voice the notice shows and tone questions are skipped, not failed", async ({ page }) => {
  test.setTimeout(120_000);
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await page.goto("/app/lesson/hsk1-u01-l1");
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.getByRole("note").filter({ hasText: "no Chinese voice" })).toBeVisible();

  let skipped = 0;
  for (const item of assembleLesson("hsk1-u01-l1", [])) {
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "meaning") {
      await answer(page, getLearnable(item.itemId)!.gloss.en);
    } else if (item.type === "pinyin") {
      await answer(page, getLearnable(item.itemId)!.pinyin);
    } else if (item.type === "tone") {
      await expect(page.getByText("It's skipped and won't count against you.")).toBeVisible();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      skipped += 1;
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
      await page.getByRole("button", { name: "Show me" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }
  while (await page.getByRole("button", { name: "Show me" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Show me" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
  }
  expect(skipped).toBeGreaterThan(0);
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
});
