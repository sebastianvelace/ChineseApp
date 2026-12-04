import { expect, test, type Page } from "@playwright/test";
import { Rating } from "ts-fsrs";
import { freshCard, rateCard } from "@/lib/srs";
import { withChineseVoice } from "./helpers";

const DAY = 86_400_000;

/** 你 was just missed, 老师 is half-way, 好 was recalled on three separate days. */
function seedState() {
  const now = Date.now();
  const at = (daysAgo: number) => new Date(now - daysAgo * DAY);
  const weak = rateCard(freshCard("w-你-ni3", "meaning", "2026-01-01", at(2)), Rating.Again, at(2));
  const half = rateCard(freshCard("w-老师-lao3shi1", "meaning", "2026-01-01", at(1)), Rating.Good, at(1));
  const held = rateCard(freshCard("w-好-hao3", "meaning", "2026-01-01", at(1)), Rating.Good, at(1));
  const review = (id: string, itemId: string, daysAgo: number, rating: number) =>
    ({ id, itemId, cardType: "meaning", rating, at: at(daysAgo).toISOString(), source: "practice" });
  return {
    schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en",
    seen: ["w-你-ni3", "w-老师-lao3shi1", "w-好-hao3"].map((id) => ({ id, at: at(5).toISOString(), nodeId: "h25-u01-l1" })),
    cards: [weak, half, held],
    reviews: [
      review("r1", "w-你-ni3", 2, Rating.Again),
      review("r2", "w-老师-lao3shi1", 1, Rating.Good),
      review("r3", "w-好-hao3", 5, Rating.Good),
      review("r4", "w-好-hao3", 3, Rating.Good),
      review("r5", "w-好-hao3", 1, Rating.Good),
    ],
  };
}

async function seed(page: Page) {
  await withChineseVoice(page);
  await page.addInitScript((state) => {
    if (sessionStorage.getItem("hanlu-mastery-seeded")) return;
    sessionStorage.setItem("hanlu-mastery-seeded", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify(state));
  }, seedState());
}

test("the practice list shows each word's mastery and the word page explains it", async ({ page }) => {
  await seed(page);
  await page.goto("/app/practice");
  const row = (hanzi: string) => page.getByRole("listitem").filter({ hasText: hanzi });
  await expect(row("好").getByRole("img", { name: /^Mastered/ })).toBeVisible();
  await expect(row("老师").getByRole("img", { name: /In progress .* 1\/3 days/ })).toBeVisible();
  await row("老师").getByRole("link").click();
  await expect(page.getByRole("heading", { name: "In progress" })).toBeVisible();
  await expect(page.getByText(/Right on 1 of 3 different days/)).toBeVisible();
});

test("review my weakest starts with the weakest word and skips mastered ones", async ({ page }) => {
  await seed(page);
  await page.goto("/app/practice");
  await page.getByRole("link", { name: "Review my weakest" }).click();
  await expect(page).toHaveURL(/weakest=1/);
  await expect(page.getByText("你", { exact: true }).first()).toBeVisible();
  await expect(page.getByText("好", { exact: true })).toHaveCount(0);
});
