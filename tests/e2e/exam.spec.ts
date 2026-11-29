import { expect, test } from "@playwright/test";
import { examItems, getMockExam } from "../../lib/exam";

test.beforeEach(async ({ page }) => {
  await page.addInitScript(() => {
    if (!sessionStorage.getItem("hanlu-exam-start")) {
      sessionStorage.setItem("hanlu-exam-start", "1");
      localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, onboarded: true, locale: "en" }));
    }
  });
});

test("a timed HSK 1 mock plays each listening prompt twice, grades 40 answers and credits completion", async ({ page }) => {
  test.setTimeout(120_000);
  await page.addInitScript(() => {
    class TestUtterance {
      constructor(public text: string) {}
    }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: TestUtterance, configurable: true });
    const synth = {
      getVoices: () => [{ lang: "zh-CN", name: "Chinese", localService: true }],
      speak(utterance: SpeechSynthesisUtterance) {
        const key = "e2e-spoken-lines";
        sessionStorage.setItem(key, String(Number(sessionStorage.getItem(key)) + 1));
        queueMicrotask(() => utterance.onend?.({} as SpeechSynthesisEvent));
      },
      cancel() {},
      addEventListener() {},
      removeEventListener() {},
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
  });
  await page.goto("/app/exam/hsk1-mock-01");
  await expect(page.getByRole("navigation")).toHaveCount(0);
  await page.getByRole("button", { name: "Start timed exam" }).click();
  const exam = getMockExam("hsk1-mock-01")!;
  for (const [index, { item }] of examItems(exam).entries()) {
    if (index === 20) {
      await expect(page.getByRole("heading", { name: /Listening is over/ })).toBeVisible();
      await page.getByRole("button", { name: "Start reading" }).click();
    }
    await expect(page.getByText(`Question ${index + 1} of 40`, { exact: true })).toBeVisible();
    if (item.transcript) await page.getByRole("button", { name: "Play audio" }).click();
    await page.getByRole("group", { name: "Answer options" }).getByRole("button").nth(item.answer).click();
    await page.getByRole("button", { name: "Continue", exact: true }).click();
  }
  await expect(page.getByText("40 / 40", { exact: true })).toBeVisible();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("e2e-spoken-lines"))).toBe("40");
  await expect.poll(() => page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("hanlu-progress-v1") ?? "{}");
    return state.xpEvents?.some((event: { id: string }) => event.id === "mock:hsk1-mock-01");
  })).toBe(true);
});

test("a browser without Mandarin can take reading practice from either mock", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "speechSynthesis", { value: { getVoices: () => [] }, configurable: true });
  });
  await page.goto("/app/exam/hsk1-mock-02");
  await expect(page.getByRole("button", { name: "Start timed exam" })).toBeDisabled();
  await page.getByRole("button", { name: "Practice reading only" }).click();
  await expect(page.getByText("Question 21 of 40", { exact: true })).toBeVisible();
  await expect(page.getByRole("group", { name: "Answer options" }).getByRole("button")).toHaveCount(6);
});
