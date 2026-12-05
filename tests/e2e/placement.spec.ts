import { expect, test } from "@playwright/test";
import { getLearnable, trackById } from "@/lib/content";
import { levelGateQuestions } from "@/lib/placement";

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
  await expect(page.getByText("Unidad 1 de 18")).toBeVisible();
  await page.getByRole("button", { name: "No lo sé" }).click();
  await page.getByRole("button", { name: "No lo sé" }).click();
  await expect(page.getByRole("heading", { name: "Tu punto de partida" })).toBeVisible();
  await page.getByRole("button", { name: "Ir a la primera lección" }).click();
  await expect(page).toHaveURL(/\/learn$/);
  await expect(page.getByRole("button", { name: "Día a día" })).toHaveAttribute("aria-pressed", "true");
});

test("Learn switches between HSK 1 and HSK 2, soft-locks HSK 2, and unlocks it via the placement gate", async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3,
      curriculumRev: 3,
      onboarded: true,
      locale: "en",
      dailyGoal: 20,
      track: "hsk",
      passed: {},
      seen: [],
      cards: [],
      xpEvents: [],
    }));
  });

  await page.goto("/app/learn");
  await expect(page.getByRole("button", { name: "HSK 1" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('a[href="/app/unit/h25-u01"]')).toBeVisible();
  await expect(page.locator('a[href="/app/unit/h2-u01"]')).toBeHidden();

  await page.getByRole("button", { name: "HSK 2" }).click();
  await expect(page.getByRole("button", { name: "HSK 2" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-hsk2-softlock]")).toBeVisible();
  await expect(page.locator('a[href="/app/unit/h2-u01"]')).toBeVisible();

  await page.locator('[data-hsk2-softlock] a[href="/app/placement?level=2"]').click();
  await expect(page).toHaveURL(/\/app\/placement\?level=2$/);
  await expect(page.getByText("HSK 1 check for HSK 2")).toBeVisible();

  const hsk1Units = trackById("hsk")!.levels[0]!.units;
  const gate = levelGateQuestions(hsk1Units);
  for (const q of gate) {
    const label = getLearnable(q.itemId)!.gloss.en;
    await page.getByRole("button", { name: label, exact: true }).click();
  }

  // Passing the 8-question HSK 1 gate lands directly on Unit 19 (HSK 2 Unit 1).
  await expect(page.getByText(/Unit 19 of \d+/)).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Finish the test here" }).click();
  await expect(page.getByRole("heading", { name: "Your starting point" })).toBeVisible();
  await expect(page.getByText(/You already know 18 units/)).toBeVisible();

  await page.getByRole("button", { name: "Start there" }).click();
  await expect(page).toHaveURL(/\/app\/unit\/h2-u01$/);
  await expect(page.locator("[data-lock-reason]")).toHaveCount(0);

  await page.goto("/app/learn");
  await expect(page.getByRole("button", { name: "HSK 2" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-hsk2-softlock]")).toHaveCount(0);
});

test("failing the HSK 2 placement gate stops early without unlocking HSK 2", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3,
      curriculumRev: 3,
      onboarded: true,
      locale: "en",
      dailyGoal: 20,
      track: "hsk",
      passed: {},
      seen: [],
      cards: [],
      xpEvents: [],
    }));
  });

  await page.goto("/app/placement?level=2");
  await expect(page.getByText("Question 1 of 8")).toBeVisible();
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: "I don't know" }).click();
  }
  await expect(page.getByText("Finish HSK 1 first to open HSK 2")).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Back to Learn" }).click();
  await expect(page).toHaveURL(/\/app\/learn$/);
});

test("Learn switches to HSK 3, shows mock + oral cards and soft-lock, and placement?level=3 opens HSK 3", async ({ page }) => {
  test.setTimeout(60_000);
  await page.addInitScript(() => {
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3,
      curriculumRev: 3,
      onboarded: true,
      locale: "en",
      dailyGoal: 20,
      track: "hsk",
      passed: {},
      seen: [],
      cards: [],
      xpEvents: [],
    }));
  });

  await page.goto("/app/learn");
  await expect(page.getByRole("button", { name: "HSK 3" })).toBeVisible();
  await page.getByRole("button", { name: "HSK 3" }).click();
  await expect(page.getByRole("button", { name: "HSK 3" })).toHaveAttribute("aria-pressed", "true");
  const exams = page.locator("[data-mock-exams]:visible");
  await expect(exams).toContainText("HSK 3 mock exams");
  await expect(exams.locator('a[href="/app/exam/hsk3-mock-01"]')).toBeHidden();
  await exams.locator("summary").click();
  await expect(exams.locator('a[href="/app/exam/hsk3-mock-01"]')).toBeVisible();
  await expect(exams.locator('a[href="/app/oral/hsk3-oral-01"]')).toBeVisible();
  await expect(page.locator("[data-hsk3-softlock]")).toBeVisible();
  await expect(page.locator('a[href="/app/unit/h3-u01"]')).toBeVisible();

  await page.locator('[data-hsk3-softlock] a[href="/app/placement?level=3"]').click();
  await expect(page).toHaveURL(/\/app\/placement\?level=3$/);
  await expect(page.getByText("HSK 2 check for HSK 3")).toBeVisible();

  const hskLevels = trackById("hsk")!.levels;
  const gateUnits = [...hskLevels[0]!.units, ...hskLevels[1]!.units];
  const gate = levelGateQuestions(gateUnits);
  for (const q of gate) {
    const label = getLearnable(q.itemId)!.gloss.en;
    await page.getByRole("button", { name: label, exact: true }).click();
  }

  await expect(page.getByText(/Unit 30 of \d+/)).toBeVisible({ timeout: 10_000 });
  await page.getByRole("button", { name: "Finish the test here" }).click();
  await expect(page.getByText(/You already know 29 units/)).toBeVisible();

  await page.getByRole("button", { name: "Start there" }).click();
  await expect(page).toHaveURL(/\/app\/unit\/h3-u01$/);
  await expect(page.locator("[data-lock-reason]")).toHaveCount(0);

  await page.goto("/app/learn");
  await expect(page.getByRole("button", { name: "HSK 3" })).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator("[data-hsk3-softlock]")).toHaveCount(0);
});

test("failing the HSK 3 placement gate stops early without unlocking HSK 3", async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({
      schemaVersion: 3,
      curriculumRev: 3,
      onboarded: true,
      locale: "en",
      dailyGoal: 20,
      track: "hsk",
      passed: {},
      seen: [],
      cards: [],
      xpEvents: [],
    }));
  });

  await page.goto("/app/placement?level=3");
  await expect(page.getByText("Question 1 of 8")).toBeVisible();
  for (let i = 0; i < 3; i += 1) {
    await page.getByRole("button", { name: "I don't know" }).click();
  }
  await expect(page.getByText("Finish HSK 2 first to open HSK 3")).toBeVisible({ timeout: 10_000 });
});
