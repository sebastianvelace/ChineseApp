import { expect, test } from "@playwright/test";

/** 14 XP today, 300 yesterday, goal 10: every view must read 14/10, never the total. */
test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-goal-seeded") === "1") return;
    sessionStorage.setItem("hanlu-goal-seeded", "1");
    indexedDB.deleteDatabase("hanlu");
    const now = new Date();
    const yesterday = new Date(now.getTime() - 86_400_000);
    const day = (date: Date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
    localStorage.setItem(
      "hanlu-progress-v1",
      JSON.stringify({
        schemaVersion: 2,
        onboarded: true,
        locale: "en",
        dailyGoal: 10,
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
  });
});

test("today's goal reads the same on Learn, Me, the quests and the desktop side rail", async ({ page }) => {
  await page.setViewportSize({ width: 1400, height: 900 });
  await page.goto("/app/learn");
  await expect(page.getByText("14/10 XP today").first()).toBeVisible();
  await expect(page.getByText("14/10", { exact: true }).first()).toBeVisible();
  // The side rail ring and the Learn summary carry the same label.
  await expect(page.getByRole("img", { name: "14/10 XP today" }).first()).toBeVisible();
  const text = await page.locator("body").innerText();
  expect(text).not.toMatch(/\b31\d\/10\b|\b300\/10\b/);

  await page.goto("/app/me");
  await expect(page.getByRole("img", { name: "14/10 XP today" }).first()).toBeVisible();
});
