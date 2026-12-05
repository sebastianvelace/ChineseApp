import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("the landing explains Hanlu and leads to the app and to sign-in", async ({ page }, testInfo) => {
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Aprende chino paso a paso" })).toBeVisible();
  await expect(page.locator("main .btn-primary").first()).toHaveCSS("background-color", "rgb(150, 53, 43)");
  await expect(page.getByText("La Gran Muralla", { exact: true })).toHaveCount(0);
  await expect.poll(() => page.locator(".landing-landscape img").evaluate((img: HTMLImageElement) => img.naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByRole("region", { name: "Hanlu en cifras" }).getByText("300", { exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Ya tengo cuenta" }).click();
  await expect(page).toHaveURL(/\/app\/login$/);
  await expect(page.getByRole("heading", { name: "Inicia sesión" })).toBeVisible();
  const google = page.getByRole("button", { name: "Continuar con Google" });
  if (testInfo.config.metadata.accountsConfigured) {
    await expect(google).toBeVisible();
  } else {
    await expect(google).toHaveCount(0);
  }
  await expect(page.getByRole("link", { name: "Seguir sin cuenta" })).toHaveAttribute("href", "/app/onboarding");

  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("link", { name: "Empieza gratis" }).first().click();
  await expect(page).toHaveURL(/\/app\/onboarding$/, { timeout: 10_000 });
});

test("old app links redirect to /app", async ({ page }) => {
  const response = await page.goto("/practice");
  expect(response?.url()).toMatch(/\/app\/practice$/);
});

test("the dark landing stays dark with reduced motion", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Aprende chino paso a paso" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".landing-scroll")).toHaveCSS("background-color", "rgb(56, 37, 26)");
});

test("the gallery fits the viewport and the dragon follows scroll preferences", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto("/");
  const gallery = page.locator('[aria-labelledby="shots-title"] > ul');
  await expect(gallery.locator("img")).toHaveCount(4);
  expect(await gallery.evaluate((element) => element.scrollWidth === element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);

  const dragon = page.locator(".landing-dragon-body");
  const drawing = dragon.locator("canvas");
  const art = dragon.locator("img");
  await expect(drawing).toBeVisible();
  const initial = await drawing.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL());
  const top = (await dragon.boundingBox())!.y;
  await page.evaluate(() => window.scrollTo(0, 640));
  await expect.poll(async () => (await dragon.boundingBox())?.y ?? 0).toBeGreaterThan(top + 10);
  await expect.poll(() => drawing.evaluate((canvas: HTMLCanvasElement) => canvas.toDataURL())).not.toBe(initial);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(dragon).toHaveCSS("transform", "none");
  await expect(drawing).toBeHidden();
  await expect(art).toBeVisible();

  await page.setViewportSize({ width: 320, height: 760 });
  await page.evaluate(async () => {
    await new Promise<void>((resolve, reject) => {
      const clear = indexedDB.deleteDatabase("hanlu");
      clear.onsuccess = () => resolve();
      clear.onerror = () => reject(clear.error);
    });
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, curriculumRev: 3, onboarded: true, locale: "es", track: "hsk" }));
    localStorage.setItem("hanlu-landing-lang", "es");
  });
  await page.reload();
  await expect(page.getByRole("banner").getByRole("link", { name: "Seguir", exact: true })).toHaveAttribute("href", "/app/learn");
  expect(await gallery.evaluate((element) => element.scrollWidth === element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);
  const lane = await page.locator(".landing-dragon").boundingBox();
  const panorama = await page.locator(".landing-landscape").boundingBox();
  expect(lane!.x + lane!.width).toBeLessThan(panorama!.x);
});
