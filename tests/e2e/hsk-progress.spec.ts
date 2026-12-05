import { expect, test, type Page } from "@playwright/test";
import { getUnit } from "../../lib/content";
import { publishedHskLevels } from "../../lib/hsk-progress";
import { emptyProgress, passNode, type ProgressState } from "../../lib/progress-rules";
import { MASTERED_STABILITY_DAYS } from "../../lib/srs";

async function seed(page: Page, state: ProgressState) {
  await page.addInitScript((progress) => {
    if (sessionStorage.getItem("hanlu-hsk-progress-seeded")) return;
    sessionStorage.setItem("hanlu-hsk-progress-seeded", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify(progress));
  }, { ...state, onboarded: true, dailyGoal: 50 });
}

test("Learn and Me render the HSK 1 mastery ring for a new learner", async ({ page }) => {
  await seed(page, emptyProgress());
  for (const href of ["/app/learn", "/app/me"]) {
    await page.goto(href);
    const card = page.getByRole("link", { name: "View HSK 1 progress" });
    await expect(card.getByRole("img", { name: "HSK 1: 0 of 300 words mastered" })).toBeVisible();
    await expect(card).toContainText("0/300 mastered · 0%");
    await expect(card).toContainText("Learned 0 · In review 0 · Unseen 300");
    await expect(page.locator("[data-hsk-progress]")).toHaveCount(href === "/app/me" ? publishedHskLevels.length : 1);
  }
});

test("the Spanish ring opens an Everyday unit breakdown with review and lesson links", async ({ page }) => {
  const lesson = getUnit("ev3-u01")!.lessons[0];
  const learned = passNode({ ...emptyProgress(), locale: "es", track: "everyday" }, lesson.id, "lesson", {
    ratio: 1, correct: 5, itemIds: lesson.targetWordIds,
  }, new Date());
  await seed(page, { ...learned, cards: learned.cards.map((card) => card.itemId === "w-你好-ni3hao3" ? { ...card, stability: MASTERED_STABILITY_DAYS } : card) });
  await page.goto("/app/learn");
  const card = page.getByRole("link", { name: "Ver progreso HSK 1" });
  await expect(card.getByRole("img", { name: "HSK 1: 1 de 300 palabras dominadas" })).toBeVisible();
  await expect(card).toContainText("Aprendidas 4 · En repaso 3 · Sin ver 296");
  await card.click();
  await expect(page.getByRole("heading", { name: "Unidades de Día a día" })).toBeVisible();
  const unit = page.locator("details").filter({ hasText: "Llegar y saludar" });
  const summary = unit.locator("summary");
  await expect(summary).toContainText("Dominadas 1 · Aprendidas 4 · Total 16");
  await summary.click();
  const review = unit.getByRole("link", { name: "Repasar 您" });
  await expect(review).toBeVisible();
  await expect(unit.getByRole("link", { name: "Abrir la lección de 我" })).toHaveAttribute("href", "/app/lesson/ev3-u01-l2");
  await expect(unit.getByText("你好", { exact: true })).toHaveCount(0);
  await review.click();
  await expect(page).toHaveURL(/\/app\/practice\/session\?item=/);
  await expect(page.getByText("¿Qué significa?", { exact: true })).toBeVisible();
});
