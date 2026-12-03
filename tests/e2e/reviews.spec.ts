import { expect, test, type Page } from "@playwright/test";
import { getLearnable } from "@/lib/content";
import { withChineseVoice } from "./helpers";

const WORDS = ["w-你-ni3", "w-好-hao3", "w-我-wo3"];

/** Seed three seen words with their meaning cards due `hours` from now (negative = already due). */
async function seed(page: Page, hours: number, crowded = false) {
  await page.addInitScript(({ dueIn, words, crowded }) => {
    if (sessionStorage.getItem("hanlu-reviews-seeded") === "1") return;
    sessionStorage.setItem("hanlu-reviews-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    const at = new Date().toISOString();
    const due = new Date(Date.now() + dueIn * 3_600_000).toISOString();
    const card = (itemId: string, cardType: string) => ({ itemId, cardType, introducedOn: "2026-11-01", due, stability: 4, difficulty: 5, elapsed_days: 3, scheduled_days: 3, learning_steps: 0, reps: 2, lapses: 0, state: 2, last_review: at });
    const types = crowded ? ["meaning", "pinyin", "hanzi"] : ["meaning"];
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en", dailyGoal: 20, track: "hsk", passed: {},
      practice: crowded ? { sessionSize: 10 } : undefined,
      seen: words.map((id) => ({ id, at, nodeId: "h25-u01-l1" })), cards: words.flatMap((id) => types.map((type) => card(id, type))), xpEvents: [],
    }));
  }, { dueIn: hours, words: crowded ? [...WORDS, "w-是-shi4"] : WORDS, crowded });
}

test.beforeEach(async ({ page }) => {
  await withChineseVoice(page);
});

test("with reviews due the card says how many and starts them", async ({ page }) => {
  await seed(page, -1);
  await page.goto("/app/practice");
  const card = page.locator("[data-review-card]:visible");
  await expect(card).toContainText("3 reviews due");
  const start = card.getByRole("link", { name: "Review" });
  await expect(start).toHaveAttribute("href", "/app/practice/session");
  await start.click();
  await expect(page).toHaveURL(/\/practice\/session$/);
  await expect(page.getByText("What does it mean?")).toBeVisible();
  await expect(page.getByText("0/3")).toBeVisible();
});

test("with none due the card says up to date, when the next one comes, and offers practice anyway", async ({ page }) => {
  await seed(page, 5);
  await page.goto("/app/practice");
  const card = page.locator("[data-review-card]:visible");
  await expect(card).toContainText("Up to date");
  await expect(card).toContainText(/Next review in \d+ h/);
  const anyway = card.getByRole("link", { name: "Practice anyway" });
  await expect(anyway).toHaveAttribute("href", "/app/practice/session?extra=1");
  await anyway.click();
  await expect(page).toHaveURL(/extra=1/);
  // The session has cards to answer even though none were due.
  await expect(page.getByText("What does it mean?")).toBeVisible();
  await expect(page.getByText("0/3")).toBeVisible();
});

test("open Practice updates its review status when cards come due", async ({ page }) => {
  await page.clock.install();
  await seed(page, 30 / 3600);
  await page.goto("/app/practice");
  const card = page.locator("[data-review-card]:visible");
  await expect(card).toContainText("Next review in 1 min");
  await page.clock.fastForward(61_000);
  await expect(card).toContainText("3 reviews due");
  await expect(card.getByRole("link", { name: "Review", exact: true })).toBeVisible();
});

test("the review counter includes pending cards beyond the session limit", async ({ page }) => {
  await seed(page, -1, true);
  await page.goto("/app/practice");
  const card = page.locator("[data-review-card]:visible");
  await expect(card).toContainText("12 reviews due");
  await card.getByRole("link", { name: "Review", exact: true }).click();
  await expect(page.getByText("0/10")).toBeVisible();
});

test("Learn surfaces tricky words from the last 7 days in FSRS and launches a 60s rescue review", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-weak-seeded") === "1") return;
    sessionStorage.setItem("hanlu-weak-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    const at = new Date(Date.now() - 3_600_000).toISOString();
    const due = new Date(Date.now() + 86_400_000).toISOString();
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3,
      curriculumRev: 3,
      onboarded: true,
      locale: "en",
      dailyGoal: 20,
      track: "hsk",
      passed: {},
      seen: ["w-你-ni3", "w-好-hao3", "w-我-wo3", "w-是-shi4"].map((id) => ({ id, at, nodeId: "h25-u01-l1" })),
      cards: [{ itemId: "w-好-hao3", cardType: "meaning", introducedOn: "2026-11-30", due, stability: 4, difficulty: 6, elapsed_days: 1, scheduled_days: 1, learning_steps: 0, reps: 1, lapses: 1, state: 2, last_review: at }],
      reviews: [{ id: "lesson:h25-u01-l1:0:w-好-hao3:meaning", itemId: "w-好-hao3", cardType: "meaning", rating: 1, at, source: "lesson" }],
      xpEvents: [],
    }));
  });

  await page.goto("/app/learn");
  const weakCard = page.locator("[data-weak-words]");
  await expect(weakCard).toBeVisible();
  await expect(weakCard).toContainText("Tricky words this week");
  await expect(weakCard).toContainText("好");
  await expect(weakCard).toContainText("1 miss");

  await weakCard.getByRole("link", { name: "60s quick review" }).click();
  await expect(page).toHaveURL(/\/app\/practice\/session\?weak=1$/);
  await page.getByRole("button", { name: getLearnable("w-好-hao3")!.gloss.en, exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await page.getByRole("button", { name: "Breakdown" }).click();
  const dialog = page.getByRole("dialog", { name: "Word" });
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText("Character breakdown");
  await expect(dialog).toContainText("女");
  await page.getByRole("button", { name: "Close" }).click();
  await page.getByRole("button", { name: "Good", exact: true }).click();
  await page.getByRole("button", { name: "Done" }).click();

  await expect(page).toHaveURL(/\/app\/learn$/);
  await expect(page.locator("[data-weak-words]")).toHaveCount(0);
});
