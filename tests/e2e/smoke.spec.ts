import { expect, test } from "@playwright/test";
import { finishOnboarding } from "./helpers";

/*
 * A smoke suite on purpose: it only proves the app boots, a learner gets into a lesson, every tab renders
 * and the installed app opens offline. Behaviour lives in the unit tests next to lib/.
 * Run it before pushing, not while iterating.
 */

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("the landing leads into the app", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("main").locator('a[href="/app/onboarding"]').first().click();
  await expect(page).toHaveURL(/\/app\/onboarding$/, { timeout: 10_000 });
});

test("a new learner reaches the first lesson and every tab opens", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  for (const path of ["/app/practice", "/app/grammar", "/app/read", "/app/me", "/app/lesson/h25-u01-l1"]) {
    await page.goto(path);
    await expect(page.getByRole("heading", { level: 1 }).first()).toBeVisible();
  }
  await expect(page.getByRole("button", { name: "Start", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("the installed app reopens the learning page offline", async ({ page, context }) => {
  test.skip(process.env.E2E_PRODUCTION !== "1", "requires the production service worker");
  await page.goto("/app");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), undefined, { timeout: 10_000 });
  await finishOnboarding(page);
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForFunction(async () => Boolean(await caches.match("/app/learn")));
  await context.setOffline(true);
  await page.goto("/app/learn");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});
