import { expect, test } from "@playwright/test";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("a learner who knows some words goes from onboarding to the placement test", async ({ page }) => {
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await expect(async () => {
    await page.getByRole("button", { name: "Español" }).click();
    await page.getByRole("button", { name: "Empezar", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Di hola en chino" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await page.getByRole("button", { name: "Seguir", exact: true }).click();
  await page.getByRole("button", { name: "adiós", exact: true }).click();
  await expect(page.getByRole("status")).toContainText("Significa");
  await page.getByRole("button", { name: "Seguir", exact: true }).click();
  await page.getByRole("button", { name: /Para viajar/ }).click();
  await page.getByRole("button", { name: "Seguir", exact: true }).click();
  await page.getByRole("button", { name: /Sé algunas palabras/ }).click();
  await page.getByRole("button", { name: "Seguir", exact: true }).click();
  await page.getByRole("button", { name: "Hacer la prueba de nivel" }).click();

  await expect(page).toHaveURL(/\/placement$/);
  await expect(page.getByText("Unidad 1 de 20")).toBeVisible();
  await page.getByRole("button", { name: "No lo sé" }).click();
  await page.getByRole("button", { name: "No lo sé" }).click();
  await expect(page.getByRole("heading", { name: "Tu punto de partida" })).toBeVisible();
  await page.getByRole("button", { name: "Ir a la primera lección" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("button", { name: "Día a día" })).toHaveAttribute("aria-pressed", "true");
});
