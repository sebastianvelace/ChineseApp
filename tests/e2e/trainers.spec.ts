import { expect, test } from "@playwright/test";
import { courseUnits } from "../../lib/content";
import { finishOnboarding } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("grammar practice explains why a wrong option is wrong", async ({ page }) => {
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await expect(page.getByRole("heading", { name: "Today's quests" })).toBeVisible();
  await page.getByRole("link", { name: /^Practice/ }).click();
  await page.getByRole("link", { name: /Grammar/ }).click();
  await page.getByRole("link", { name: /Saying no: 不 and 没/ }).click();
  await page.getByRole("button", { name: /Practice \(4 questions\)/ }).click();

  for (let i = 0; i < 4; i += 1) {
    const prompt = (await page.locator("p.text-3xl").first().textContent()) ?? "";
    // 有 and past events take 没; 是 and the future take 不. Pick the wrong one on purpose.
    const right = prompt.includes("有") || prompt.includes("昨天") ? "没" : "不";
    const wrong = right === "没" ? "不" : "没";
    await page.getByRole("button", { name: wrong, exact: true }).click();
    await page.getByRole("button", { name: "Check" }).click();
    await expect(page.getByRole("status")).toBeVisible();
    await expect(page.getByRole("status")).not.toHaveText(/^Correct$/);
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByRole("heading", { name: "Round complete" })).toBeVisible();
  await expect(page.getByText("0 of 4 correct")).toBeVisible();
});

test("the grammar point shows six minimal pairs with one label for each use of 了", async ({ page }) => {
  await page.addInitScript(() => {
    sessionStorage.setItem("hanlu-e2e-reset", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ onboarded: true, locale: "es" }));
  });
  await page.goto("/app/grammar/g25-1-6.1.2-1");
  const chapter = page.getByRole("region", { name: "Seis contrastes entre 了 verbal y 了 final" });
  await expect(chapter.getByRole("listitem")).toHaveCount(6);
  await expect(chapter.getByText("了 verbal · acción concluida", { exact: true })).toHaveCount(6);
  await expect(chapter.getByText("了 final · situación nueva", { exact: true })).toHaveCount(6);
});

test("a situation is locked until the learner reaches its vocabulary", async ({ page }) => {
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await page.goto("/app/situations/taxi");
  await expect(page.getByText(/Complete the course through/)).toBeVisible();
  await expect(page.getByText("你好，去哪儿？")).toHaveCount(0);
});

test("a situation walks through a conversation", async ({ page }) => {
  const units = courseUnits("hsk1-u11");
  const taxiUnit = units.findIndex((unit) => unit.id === "hsk1-u11");
  const lessonIds = units.slice(0, taxiUnit + 1).flatMap((unit) => unit.lessons.map((lesson) => lesson.id));
  await page.addInitScript((ids) => {
    if (sessionStorage.getItem("hanlu-taxi-progress")) return;
    sessionStorage.setItem("hanlu-taxi-progress", "1");
    sessionStorage.setItem("hanlu-e2e-reset", "1");
    const passed = Object.fromEntries(ids.map((id) => [id, { at: new Date().toISOString(), ratio: 1 }]));
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ onboarded: true, locale: "en", passed }));
  }, lessonIds);
  await page.goto("/app/situations/taxi");
  await expect(page.getByText("你好，去哪儿？")).toBeVisible();
  await page.getByRole("button", { name: "我在北京饭店。", exact: true }).click();
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("在 says where you are", { exact: false })).toBeVisible();
});
