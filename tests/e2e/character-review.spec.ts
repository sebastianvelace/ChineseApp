import { expect, test, type Page } from "@playwright/test";
import { characterQuestions, seenCharacters } from "@/lib/character-review";
import { withChineseVoice } from "./helpers";

async function seed(page: Page, ids: string[]) {
  await withChineseVoice(page);
  await page.addInitScript((ids) => {
    if (sessionStorage.getItem("hanlu-character-review-seeded")) return;
    sessionStorage.setItem("hanlu-character-review-seeded", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en",
      seen: ids.map((id) => ({ id, at: new Date().toISOString(), nodeId: "h25-u01-l1" })),
    }));
  }, ids);
}

test("the seen list launches recognition in both directions", async ({ page }) => {
  const ids = ["w-你-ni3", "w-好-hao3", "w-对-dui4"];
  const [first, second] = characterQuestions(seenCharacters(ids), "en", "characters:0");
  await seed(page, ids);
  await page.goto("/app/practice");
  await page.getByRole("link", { name: "Quick character review" }).click();
  await page.getByRole("button", { name: "Recognize characters" }).click();
  await expect(page.getByText("Which reading and meaning match this character?")).toBeVisible();
  await page.getByRole("button", { name: `${first.cue.pinyin} · ${first.cue.gloss.en}`, exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByRole("status")).toContainText("Correct");
  await expect(page.getByRole("status").getByRole("button", { name: "Play pronunciation" })).toBeVisible();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByText("Which character matches this reading and meaning?")).toBeVisible();
  await page.getByRole("button", { name: second.cue.char, exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByRole("status")).toContainText("Correct");
});

test("guided review shows the pinyin and meaning and speaks the character", async ({ page }) => {
  await seed(page, ["w-对-dui4"]);
  await page.goto("/app/practice/characters");
  await page.getByRole("button", { name: "Trace characters" }).click();
  const cue = page.locator("[data-character-cue]");
  await expect(cue).toContainText("duì");
  await expect(cue).toContainText("toward; regarding");
  await page.evaluate(() => {
    window.speechSynthesis.speak = (utterance) => sessionStorage.setItem("hanlu-character-spoken", utterance.text);
  });
  await cue.getByRole("button", { name: "Play pronunciation" }).click();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("hanlu-character-spoken"))).toBe("对");
  await expect(page.locator("[data-stroke-status]")).toContainText("Stroke 0 of 5");
  await page.getByRole("button", { name: "Skip" }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Round complete" })).toBeVisible();
});
