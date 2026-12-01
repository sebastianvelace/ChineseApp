import { expect, test } from "@playwright/test";
import { finishOnboarding } from "./helpers";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-e2e-reset") === "1") return;
    indexedDB.deleteDatabase("hanlu");
    localStorage.clear();
    sessionStorage.setItem("hanlu-e2e-reset", "1");
  });
});

test("read a text: toggle pinyin, add a word to review, mark it read", async ({ page }) => {
  await page.goto("/app");
  await page.waitForLoadState("networkidle");
  await finishOnboarding(page);
  await page.getByRole("link", { name: "Read", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Readings" })).toBeVisible();
  await page.getByRole("button", { name: "Culture" }).click();
  await page.getByRole("link", { name: /Drinking tea/ }).click();

  await expect(page.locator("ruby").first()).toBeVisible();
  await page.getByRole("button", { name: "Pinyin", exact: true }).click();
  await expect(page.locator("ruby")).toHaveCount(0);

  await page.getByRole("button", { name: "Show translation" }).first().click();
  await expect(page.getByText("Chinese people really like drinking tea.")).toBeVisible();

  await page.locator(".reader-word", { hasText: "茶" }).first().click();
  await page.getByRole("button", { name: "Add to my review" }).click();
  await expect(page.getByText("In your review deck")).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();

  await page.getByRole("button", { name: "Mark as read" }).click();
  await expect(page.getByText("You've read this one.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: /^Practice/ }).click();
  await expect(page.getByText("茶", { exact: true }).first()).toBeVisible();
});

test("a graded 2025 reading can check an answer drawn from its story", async ({ page }) => {
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-reading-v25")) return;
    sessionStorage.setItem("hanlu-reading-v25", "1");
    sessionStorage.setItem("hanlu-e2e-reset", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, onboarded: true, locale: "en" }));
  });
  await page.goto("/app/read/read25-01");
  await expect(page.getByRole("heading", { name: "A greeting in the hallway" })).toBeVisible();
  await expect(page.getByText("王兰是老师吗？", { exact: true })).toBeVisible();
  await page.getByRole("group", { name: "Answer options" }).getByRole("button").first().click();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correct" })).toContainText("是");
});

test("HSK 2 reader shows HSK 2 filter and badge without missing-stroke 404s", async ({ page }) => {
  const badResponses: string[] = [];
  page.on("response", (res) => {
    if (res.status() >= 400) badResponses.push(`${res.status()} ${res.url()}`);
  });
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-reading-hsk2")) return;
    sessionStorage.setItem("hanlu-reading-hsk2", "1");
    sessionStorage.setItem("hanlu-e2e-reset", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, onboarded: true, locale: "en" }));
  });
  await page.goto("/app/read");
  await page.getByRole("button", { name: "HSK 2", exact: true }).click();
  const card = page.getByRole("link", { name: /My body/ });
  await expect(card).toContainText("HSK 2");
  await card.click();

  await expect(page).toHaveURL(/\/app\/read\/read2-01$/);
  await expect(page.getByText("HSK 2", { exact: true }).first()).toBeVisible();
  await page.locator(".reader-word", { hasText: "疼" }).first().click();
  await expect(page.getByRole("dialog", { name: "Word" })).toBeVisible();
  await page.getByRole("button", { name: "Close" }).click();
  await expect(page.getByText("妈妈去哪儿买药？", { exact: true })).toBeVisible();
  await page.getByRole("group", { name: "Answer options" }).getByRole("button").first().click();
  await page.getByRole("button", { name: "Check", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Correct" })).toContainText("药店");
  expect(badResponses).toEqual([]);
});
