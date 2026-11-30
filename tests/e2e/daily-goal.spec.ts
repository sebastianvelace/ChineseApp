import { expect, test, type Page } from "@playwright/test";

/** Seed 14 XP today and 300 yesterday, with the given goal. */
async function seed(page: Page, goal: number) {
  await page.addInitScript((dailyGoal) => {
    if (sessionStorage.getItem("hanlu-goal-seeded") === "1") return;
    sessionStorage.setItem("hanlu-goal-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    const now = new Date();
    const yesterday = new Date(now.getTime() - 86_400_000);
    const day = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    localStorage.setItem(
      "hanlu-progress-v1",
      JSON.stringify({
        schemaVersion: 3,
        curriculumRev: 2,
        onboarded: true,
        locale: "en",
        dailyGoal,
        track: "hsk",
        passed: {},
        seen: [],
        cards: [],
        xpEvents: [
          { id: "lesson:old", amount: 300, at: yesterday.toISOString() },
          { id: "lesson:a", amount: 9, at: now.toISOString() },
          { id: "lesson:b", amount: 5, at: now.toISOString() },
        ],
        streak: { current: 2, longest: 2, lastActive: day(now), freezes: 0, granted: [], freezeNotice: null, activeDays: [day(yesterday), day(now)] },
      }),
    );
  }, goal);
}

test("below the goal, every view reads the same done/goal and the ring is partial", async ({ page }) => {
  await seed(page, 20);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/app/learn");
  await expect(page.getByText("14/20 XP today").first()).toBeVisible();
  await expect(page.getByRole("img", { name: "14/20 XP today" }).first()).toBeVisible();
  await expect(page.locator("[data-goal-celebration]")).toHaveCount(0);
  await page.goto("/app/me");
  await expect(page.getByRole("img", { name: "14/20 XP today" }).first()).toBeVisible();
  expect(await page.locator("body").innerText()).not.toMatch(/\b31\d\/20\b|\b300\/20\b/);
});

test("past the goal, views say it was reached with the extra XP, never 14/10, and the ring stays full", async ({ page }) => {
  await seed(page, 10);
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/app/learn");
  await expect(page.locator("[data-goal-line]").first()).toHaveText("Goal reached");
  await expect(page.locator("[data-goal-card]")).toContainText("Goal reached!");
  await expect(page.locator("[data-goal-card]")).toContainText("+4 XP extra");
  expect(await page.locator("body").innerText()).not.toMatch(/14\/10/);
  const ring = page.locator("[data-goal-card] circle.progress-ring");
  const circumference = Number(await ring.getAttribute("stroke-dasharray"));
  expect(Number(await ring.getAttribute("stroke-dashoffset"))).toBeCloseTo(0, 5);
  expect(circumference).toBeGreaterThan(0);

  // A notice shows once, and not again after a reload on the same day.
  await expect(page.locator("[data-goal-celebration]")).toContainText("+4 XP extra");
  await page.reload();
  await expect(page.locator("[data-goal-line]").first()).toHaveText("Goal reached");
  await expect(page.locator("[data-goal-celebration]")).toHaveCount(0);

  await page.goto("/app/me");
  await expect(page.locator("[data-goal-card]")).toContainText("+4 XP extra");
});

test("the goal notice dismisses even when its storage write fails", async ({ page }) => {
  await page.clock.install();
  await seed(page, 10);
  await page.addInitScript(() => {
    const setItem = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      if (key.startsWith("hanlu-goal-celebrated-")) throw new DOMException("Storage is full", "QuotaExceededError");
      setItem.call(this, key, value);
    };
  });
  await page.goto("/app/learn");
  const notice = page.locator("[data-goal-celebration]");
  await expect(notice).toContainText("+4 XP extra");
  await page.clock.fastForward(6_000);
  await expect(notice).toHaveCount(0);
});
