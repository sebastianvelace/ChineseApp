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
  await expect(page.getByRole("region", { name: "Hanlu en cifras" }).getByText("1011", { exact: true })).toBeVisible();
  await expect(page.getByRole("banner").locator("[inert]")).toContainText("Iniciar sesión");
  await page.getByRole("main").getByRole("link", { name: "Iniciar sesión" }).click();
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

test("old links keep working", async ({ page }) => {
  const response = await page.goto("/practice");
  expect(response?.url()).toMatch(/\/app\/practice$/);
  const guides = await page.goto("/app/guides");
  expect(guides?.url()).toMatch(/\/app\/grammar$/);
});

test("a dark system stays light until dark is picked, which then sticks with reduced motion", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark", reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForLoadState("networkidle");
  await expect(page.locator("html")).toHaveAttribute("data-theme", "light");

  await page.evaluate(() => localStorage.setItem("hanlu-theme", "dark"));
  await page.reload();
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: "ES", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Aprende chino paso a paso" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("data-theme", "dark");
  await expect(page.locator(".landing-scroll")).toHaveCSS("background-color", "rgb(37, 33, 29)");
});

test("the gallery fits the viewport and the header dragon flies sideways with the scroll", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto("/");
  const gallery = page.locator('[aria-labelledby="shots-title"] > ul');
  await expect(gallery.locator("img")).toHaveCount(4);
  expect(await gallery.evaluate((element) => element.scrollWidth === element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);

  const dragon = page.getByRole("banner").locator(".site-dragon");
  const x = async () => (await dragon.boundingBox())?.x ?? 0;
  await expect(dragon).toBeVisible();
  const start = (await dragon.boundingBox())!;
  expect(start.width).toBeGreaterThan(start.height * 2);
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(x).toBeGreaterThan(start.x + 200);
  await expect(dragon).toHaveAttribute("data-facing", "right");
  await page.evaluate(() => window.scrollTo(0, 0));
  await expect(dragon).toHaveAttribute("data-facing", "left");
  await expect.poll(x).toBeLessThan(start.x + 2);

  await page.emulateMedia({ reducedMotion: "reduce" });
  const still = await x();
  await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
  await page.waitForTimeout(400);
  expect(await x()).toBe(still);
  await page.emulateMedia({ reducedMotion: "no-preference" });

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
  await page.evaluate(() => window.scrollTo(0, innerHeight));
  await expect(page.getByRole("banner").getByRole("link", { name: "Seguir", exact: true })).toHaveAttribute("href", "/app/learn");
  expect(await gallery.evaluate((element) => element.scrollWidth === element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth === innerWidth)).toBe(true);
  await expect(dragon).toBeHidden();
});
