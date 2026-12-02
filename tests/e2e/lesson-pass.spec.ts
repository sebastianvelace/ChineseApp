import { expect, test, type Page } from "@playwright/test";
import { finishOnboarding, withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getLearnable, getSentence } from "@/lib/content";
import { afterAnswer, initialPlays } from "@/lib/lesson-queue";
import { isScored } from "@/lib/lesson-score";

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
      // Drawing is not automated: giving up counts one miss, which keeps the attempt above 70%.
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
  }
  // The missed stroke comes back once in the review phase.
  while (await page.getByRole("button", { name: "Skip" }).isVisible().catch(() => false)) {
    await page.getByRole("button", { name: "Skip" }).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
  }

  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "What you learned" })).toBeVisible();
  await expect(page.getByText("你", { exact: true }).first()).toBeVisible();
});

test("retrying a failed lesson skips teaching cards, repeats only failed exercises, and uses wider desktop column", async ({ page }) => {
  test.setTimeout(150_000);
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await page.goto("/app/lesson/hsk1-u01-l1");

  const mainBox = await page.locator("main").boundingBox();
  expect(mainBox?.width ?? 0).toBeGreaterThan(600);

  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  // Deliberately fail all scored items on first try, pass inline reviews so the attempt ends at 0%.
  const items = assembleLesson("hsk1-u01-l1", []);
  let queue = initialPlays(items);
  for (let i = 0; i < queue.length; i += 1) {
    const play = queue[i]!;
    const { item, recycle } = play;
    let result: boolean | "skipped" = true;
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      continue;
    } else if (item.type === "meaning") {
      const right = getLearnable(item.itemId)!.gloss.en;
      const wrong = item.options.map((id) => getLearnable(id)!.gloss.en).find((text) => text !== right)!;
      result = recycle;
      await choose(page, recycle ? right : wrong);
    } else if (item.type === "pinyin") {
      const right = getLearnable(item.itemId)!.pinyin;
      const wrong = item.options.find((opt) => opt !== right)!;
      result = recycle;
      await choose(page, recycle ? right : wrong);
    } else if (item.type === "tone") {
      await choose(page, TONES[item.tone]!);
    } else if (item.type === "radical") {
      const rightRadical = allRadicals().find((row) => row.id === item.radicalId)!;
      const wrongId = item.options.find((id) => id !== item.radicalId)!;
      const wrongRadical = allRadicals().find((row) => row.id === wrongId)!;
      const target = recycle ? rightRadical : wrongRadical;
      result = recycle;
      await choose(page, `${target.variant} · ${target.gloss.en}`);
    } else if (item.type === "blank") {
      const right = contentTokens(getSentence(item.sentenceId)!)[item.blankAt]!.text;
      const wrong = item.options.find((opt) => opt !== right)!;
      result = recycle;
      await choose(page, recycle ? right : wrong);
    } else if (item.type === "build") {
      const bank = page.locator("[data-tile-bank]");
      const tokens = contentTokens(getSentence(item.sentenceId)!);
      for (const token of recycle ? tokens : [...tokens].reverse()) {
        await bank.getByRole("button", { name: token.text, exact: true }).first().click();
      }
      await page.getByRole("button", { name: "Check" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click();
      result = recycle;
    } else if (item.type === "stroke") {
      result = "skipped";
      await page.getByRole("button", { name: "Skip" }).click();
      await page.getByRole("button", { name: "Continue", exact: true }).click({ timeout: 10_000 });
    }
    queue = afterAnswer(queue, i, result);
  }

  await expect(page.getByText("You got 0%. You need 70% to pass.")).toBeVisible();
  const scoredItems = items.filter(isScored);
  const retryBtn = page.getByRole("button", { name: new RegExp(`Retry missed exercises \\(${scoredItems.length}\\)`) });
  await expect(retryBtn).toBeVisible();
  await retryBtn.click();

  // Must go straight to the first failed exercise (no intro or teach card).
  await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Check" })).toBeVisible();

  // Pass the failed exercises only: no teach, teach-set, line, tone, or stroke items!
  for (const item of scoredItems) {
    if (item.type === "meaning") {
      await choose(page, getLearnable(item.itemId)!.gloss.en);
    } else if (item.type === "pinyin") {
      await choose(page, getLearnable(item.itemId)!.pinyin);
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
    }
  }
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();
});
