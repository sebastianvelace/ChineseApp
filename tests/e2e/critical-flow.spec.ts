import { expect, test, type Page } from "@playwright/test";
import { finishOnboarding } from "./helpers";

async function openStable(page: Page) {
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
}

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("onboarding reaches the first lesson", async ({ page }) => {
  await openStable(page);
  await finishOnboarding(page);
  await page.locator('a[href="/app/unit/h25-u01"]').click();
  await expect(page).toHaveURL(/\/unit\/h25-u01$/);
  await page.locator('a[href="/app/lesson/h25-u01-l1"]').click();
  await expect(page).toHaveURL(/\/lesson\/h25-u01-l1$/);
  await expect(page.getByRole("heading", { name: "In this lesson you'll learn" })).toBeVisible();
});

test("account progress can be exported, imported, and reset", async ({ page }) => {
  test.setTimeout(60_000);
  await openStable(page);
  await finishOnboarding(page);
  await page.getByRole("link", { name: "Me", exact: true }).click();
  await expect(page).toHaveURL(/\/me$/);
  await page.getByRole("button", { name: /Account.*Guest/ }).click();

  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Export progress" }).click();
  expect((await download).suggestedFilename()).toMatch(/^hanlu-progress-\d{4}-\d{2}-\d{2}\.json$/);

  await page.locator('input[type="file"]').setInputFiles("tests/fixtures/progress-v2.json");
  await expect(page.getByRole("status")).toHaveText("Progreso importado.");
  await page.goto("/app/word/hsk1-w072");
  await expect(page.getByText("你", { exact: true }).first()).toBeVisible();
  await page.goto("/app/me");
  await page.getByRole("button", { name: /Cuenta.*Invitado/ }).click();

  page.on("dialog", (dialog) => dialog.accept());
  await page.getByRole("button", { name: "Reiniciar progreso" }).click();
  await expect(page).toHaveURL(/\/onboarding$/);
});

test("production shell reopens the learning page offline", async ({ page, context }) => {
  test.skip(process.env.E2E_PRODUCTION !== "1", "requires the production service worker");
  await openStable(page);
  await page.waitForFunction(() => Boolean(navigator.serviceWorker?.controller), undefined, { timeout: 10_000 });
  await finishOnboarding(page);
  await page.waitForFunction(() => {
    const raw = localStorage.getItem("hanlu-progress-v1");
    return Boolean(raw && JSON.parse(raw).onboarded);
  });
  await page.reload({ waitUntil: "networkidle" });
  await expect(page).toHaveURL(/\/learn$/);
  await page.waitForFunction(async () => Boolean(await caches.match("/app/learn")));

  // Stroke files arrive after activation, in the background, and still end up cached for offline drawing.
  await page.waitForFunction(async () => Boolean(await caches.match(`/strokes/${encodeURIComponent("你")}.json`)));

  await context.setOffline(true);
  await page.goto("/app/learn");
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("heading", { name: "The riverside village" })).toBeVisible();
  await expect(page.locator(".handscroll-scene img")).toHaveJSProperty("complete", true);
  await expect.poll(() => page.locator(".handscroll-scene img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
});
