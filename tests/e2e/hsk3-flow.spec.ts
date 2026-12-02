import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";
import { assembleLesson } from "@/lib/assemble";
import { allRadicals, contentTokens, getSentence, trackById } from "@/lib/content";
import { buildUnitExam, examItems } from "@/lib/exam";

async function choose(page: Page, label: string) {
  await page.locator(".choice-grid").getByRole("button", { name: label, exact: true }).first().click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
}

async function seedThrough(page: Page, extraPassed: string[] = []) {
  await withChineseVoice(page);
  const hsk = trackById("hsk")!;
  const prior = [...hsk.levels[0]!.units, ...hsk.levels[1]!.units].flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  const at = "2026-12-01T12:00:00.000Z";
  const passed = Object.fromEntries([...prior, ...extraPassed].map((id) => [id, { ratio: 1, at }]));
  await page.addInitScript((seeded) => {
    if (sessionStorage.getItem("hanlu-hsk3-flow-seeded") === "1") return;
    sessionStorage.setItem("hanlu-hsk3-flow-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify(seeded));
  }, { schemaVersion: 3, curriculumRev: 3, onboarded: true, locale: "en", dailyGoal: 20, track: "hsk", passed, seen: [], cards: [], xpEvents: [] });
}

test("HSK 3 multipoint lesson (h3-u17-l5), wordless grammar lesson (h3-u22-l1), unit exam (h3-u01) and reader filter (read3-01) work end-to-end", async ({ page }) => {
  test.setTimeout(120_000);
  const hsk = trackById("hsk")!;
  const hsk3Prior = hsk.levels[2]!.units.slice(0, -1).flatMap((u) => u.lessons.map((l) => l.id));
  await seedThrough(page, hsk3Prior);

  // 0. Multi-grammar-point lesson h3-u17-l5 opens its intro and starts cleanly.
  await page.goto("/app/lesson/h3-u17-l5");
  await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeVisible();
  await expect(async () => {
    await page.getByRole("button", { name: "Start" }).click();
    await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await expect(page.getByRole("progressbar", { name: "Lesson progress" })).toBeVisible();

  // 1. Wordless pattern lesson h3-u22-l1 opens straight into exercises (no intro word grid).
  await page.goto("/app/lesson/h3-u22-l1");
  for (const item of assembleLesson("h3-u22-l1", [])) {
    if (item.type === "teach" || item.type === "teach-set" || item.type === "line") {
      await page.getByRole("button", { name: "Continue", exact: true }).click();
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
    } else if (item.type === "radical") {
      const radical = allRadicals().find((row) => row.id === item.radicalId)!;
      await choose(page, `${radical.variant} · ${radical.gloss.en}`);
    }
  }
  await expect(page.getByRole("heading", { name: "Lesson complete" })).toBeVisible();

  // 2. Unit exam for h3-u01 opens and passes.
  await page.goto("/app/unit/h3-u01");
  await expect(page.getByRole("heading", { name: "School life" })).toBeVisible();
  await page.goto("/app/test/h3-u01");
  await expect(async () => {
    await page.getByRole("button", { name: "Start unit test" }).click();
    await expect(page.getByRole("group", { name: "Answer options" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });

  const h3u01 = hsk.levels[2]!.units[0]!;
  for (const row of examItems(buildUnitExam(h3u01))) {
    await page.getByRole("group", { name: "Answer options" }).getByRole("button").nth(row.item.answer).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByText("Passed")).toBeVisible();

  // 3. Reader exposes HSK 3 filter and read3-01 comprehension check.
  await page.goto("/app/read");
  await page.getByRole("button", { name: "HSK 3", exact: true }).click();
  await expect(page.locator('a[href="/app/read/read3-01"]')).toBeVisible();
  await page.locator('a[href="/app/read/read3-01"]').click();
  await expect(page).toHaveURL(/\/app\/read\/read3-01$/);
  await expect(page.getByText("HSK 3")).toBeVisible();
});
