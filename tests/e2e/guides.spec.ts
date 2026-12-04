import { expect, test, type Page } from "@playwright/test";
import { withChineseVoice } from "./helpers";

async function seed(page: Page) {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    // Record what the voice is asked to read, after the helper installed its fake.
    const synth = window.speechSynthesis;
    synth.speak = (utterance) => sessionStorage.setItem("hanlu-guide-spoken", utterance.text);
    if (sessionStorage.getItem("hanlu-guides-seeded")) return;
    sessionStorage.setItem("hanlu-guides-seeded", "1");
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en", seen: [], cards: [], reviews: [] }));
  });
}

const spoken = (page: Page) => page.evaluate(() => sessionStorage.getItem("hanlu-guide-spoken"));

test("a guide opens from Grammar, turns its pages and reads examples aloud", async ({ page }) => {
  await seed(page);
  await page.goto("/app/grammar");
  await expect(page.getByRole("heading", { name: "Fundamentals" })).toBeVisible();
  await page.getByRole("link", { name: /Tones, tone changes and the 6 simple vowels/ }).click();

  await expect(page.getByRole("heading", { name: "The 4 tones + the neutral tone" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Previous page" })).toBeDisabled();
  await page.getByRole("button", { name: "Hear 妈" }).click();
  await expect.poll(() => spoken(page)).toBe("妈");

  await page.getByRole("button", { name: "Next page" }).click();
  await expect(page.getByRole("button", { name: /Go to page 2/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: /The 6 simple vowels/ })).toBeVisible();
  await expect(page).toHaveURL(/page=2/);

  await page.getByRole("button", { name: /Go to page 3/ }).click();
  await expect(page.getByRole("button", { name: "Next page" })).toBeDisabled();
  // The tone change is spelled out next to the written pinyin, and the voice reads the hanzi.
  await expect(page.getByRole("button", { name: "Hear 你好" })).toContainText("ní hǎo");
  await page.getByRole("button", { name: "Hear 你好" }).click();
  await expect.poll(() => spoken(page)).toBe("你好");
});

test("a guide reopens on the page in the link and turns with the arrow keys", async ({ page }) => {
  await seed(page);
  await page.goto("/app/guides/initials-finals?page=3");
  await expect(page.getByRole("button", { name: /Go to page 3/ })).toHaveAttribute("aria-current", "page");
  await expect(page.getByRole("heading", { name: /Front -n vs back -ng/ })).toBeVisible();
  await page.getByRole("region", { name: /Pinyin initials and finals/ }).locator(".guide-track").focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("heading", { name: "Spelling traps" })).toBeVisible();
  await expect(page.getByRole("button", { name: /Go to page 4/ })).toHaveAttribute("aria-current", "page");
});

test("the pinyin trainer links to its visual guide", async ({ page }) => {
  await seed(page);
  await page.goto("/app/pinyin");
  await page.getByRole("link", { name: "Visual guide to tones and pinyin" }).click();
  await expect(page).toHaveURL(/\/app\/guides\/tones-vowels/);
  await expect(page.getByRole("heading", { name: "The 4 tones + the neutral tone" })).toBeVisible();
});

test("the stroke order sheet animates each rule from the offline stroke files", async ({ page }) => {
  await seed(page);
  const strokeFiles: string[] = [];
  page.on("request", (request) => {
    if (/\/strokes\/|hanzi-writer-data/.test(request.url())) strokeFiles.push(decodeURIComponent(request.url()));
  });
  await page.goto("/app/guides/stroke-order?page=2");
  await expect(page.getByRole("heading", { name: "Outside before inside" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Watch again" }).first()).toBeVisible();
  await expect.poll(() => strokeFiles.some((url) => url.endsWith("/strokes/问.json"))).toBe(true);
  expect(strokeFiles.some((url) => url.includes("cdn.jsdelivr"))).toBe(false);
});

test("a word with a look-alike character warns and opens the comparison", async ({ page }) => {
  await withChineseVoice(page);
  await page.addInitScript(() => {
    if (sessionStorage.getItem("hanlu-twins-seeded")) return;
    sessionStorage.setItem("hanlu-twins-seeded", "1");
    const at = new Date().toISOString();
    localStorage.setItem("hanlu-progress-v1", JSON.stringify({ schemaVersion: 3, curriculumRev: 2, onboarded: true, locale: "en", seen: [{ id: "w-人-ren2", at, nodeId: "h25-u01-l1" }], cards: [], reviews: [] }));
  });
  await page.goto("/app/practice");
  await page.getByRole("button", { name: "Breakdown" }).first().click();
  await expect(page.getByRole("heading", { name: "Don't mix them up" })).toBeVisible();
  await page.getByRole("link", { name: /人 looks like 入 · 八/ }).click();
  await expect(page).toHaveURL(/\/app\/guides\/twins-people/);
  await expect(page.getByRole("heading", { name: "人 · 入 · 八" })).toBeVisible();
  await expect(page.getByText("The right stroke is on top.")).toBeVisible();
  await page.getByRole("button", { name: "Hear 入" }).click();

  await page.goto("/app/word/w-人-ren2");
  await expect(page.getByRole("link", { name: /人 looks like 入 · 八/ })).toBeVisible();
});
