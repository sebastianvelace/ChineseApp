import { expect, type Page } from "@playwright/test";

/** Go through onboarding in English as a new HSK learner. */
export async function finishOnboarding(page: Page) {
  // A click that lands before hydration is lost, so retry until the mini-lesson shows.
  await expect(async () => {
    await page.getByRole("button", { name: "Start", exact: true }).click();
    await expect(page.getByRole("heading", { name: "Say hello in Chinese" })).toBeVisible({ timeout: 1_000 });
  }).toPass({ timeout: 20_000 });
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "hello", exact: true }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: /To pass the HSK/ }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: /I'm new/ }).click();
  await page.getByRole("button", { name: "Continue", exact: true }).click();
  await page.getByRole("button", { name: "Start learning" }).click();
  await expect(page).toHaveURL(/\/learn$/);
}

/** Headless Chrome has no voices; give it a Chinese one so listening questions behave as on a phone. */
export async function withChineseVoice(page: Page) {
  await page.addInitScript(() => {
    const synth = {
      getVoices: () => [{ lang: "zh-CN", name: "Chinese", localService: true, default: false, voiceURI: "zh" }],
      speak() {},
      cancel() {},
      pause() {},
      resume() {},
      addEventListener() {},
      removeEventListener() {},
      speaking: false,
      pending: false,
      paused: false,
    };
    Object.defineProperty(window, "speechSynthesis", { value: synth, configurable: true });
    // The real utterance rejects the plain-object voice above, so use a plain one too.
    // Like the real one it is an EventTarget: the app listens for "end" and "error" on it.
    class FakeUtterance extends EventTarget {
      voice: unknown = null;
      lang = "";
      rate = 1;
      onend: (() => void) | null = null;
      onerror: (() => void) | null = null;
      constructor(public text: string) {
        super();
      }
    }
    Object.defineProperty(window, "SpeechSynthesisUtterance", { value: FakeUtterance, configurable: true });
  });
}
