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
