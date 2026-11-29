import { expect, test, type Page } from "@playwright/test";
import { finishOnboarding, withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence } from "@/lib/content";

const TONES = ["", "1 · high", "2 · rising", "3 · low", "4 · falling", "5 · neutral"];

async function choose(page: Page, label: string) {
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

test("passing lesson 1 shows the intro, then what you learned", async ({ page }) => {
  test.setTimeout(90_000);
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await page.goto("/app/lesson/hsk1-u01-l1");

  await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  for (const item of assembleLesson("hsk1-u01-l1", [])) {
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
    } else if (item.type === "build") {
      const bank = page.locator("[data-tile-bank]");
      for (const token of contentTokens(getSentence(item.sentenceId)!)) {
        await bank.getByRole("button", { name: token.text, exact: true }).first().click();
      }
      await page.getByRole("button", { name: "Check" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
    } else if (item.type === "stroke") {
      // Drawing is not automated: giving up counts one miss, still above the 80% pass mark.
      await page.getByRole("button", { name: "Show me" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }
  // The missed stroke comes back once in the review phase.
  while (await page.getByRole("button", { name: "Show me" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Show me" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
  }

  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
  await expect(page.getByText("你", { exact: true }).first()).toBeVisible();
});
