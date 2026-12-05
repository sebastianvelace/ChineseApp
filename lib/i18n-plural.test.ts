import assert from "node:assert/strict";
import { test } from "node:test";
import { messagesFor, plural, translate } from "./i18n";
import type { Locale } from "./types";

const LOCALES: Locale[] = ["es", "en"];

/** Strings that read right with any count, so they need no singular form. */
const SAME_FOR_ANY_COUNT: Record<Locale, string[]> = {
  en: ["achievements.all", "achievements.more", "grammar.allPoints", "intro.minutes", "lesson.streak", "lesson.xp", "library.more", "nav.dueBadge", "pass.goalClose", "practice.due", "practice.missed", "practice.remembered", "quest.goal", "streak.days", "today.reviewCount"],
  es: ["achievements.all", "achievements.more", "grammar.allPoints", "lesson.streak", "lesson.xp", "library.more", "nav.dueBadge", "pass.goalClose", "practice.missed", "quest.goal"],
};

function countKeys(locale: Locale): string[] {
  return Object.entries(messagesFor(locale))
    .filter(([key, text]) => !key.includes("#") && text.includes("{count}"))
    .map(([key]) => key);
}

test("every {count} string has a singular form or reads right with any count", () => {
  for (const locale of LOCALES) {
    for (const key of countKeys(locale)) {
      const hasOne = `${key}#one` in messagesFor(locale);
      assert.ok(hasOne || SAME_FOR_ANY_COUNT[locale].includes(key), `${locale} ${key} needs a "#one" form or an entry in SAME_FOR_ANY_COUNT`);
    }
  }
});

test("count strings render for 0, 1 and 2 with no placeholder left", () => {
  for (const locale of LOCALES) {
    for (const key of countKeys(locale)) {
      for (const count of [0, 1, 2]) {
        const text = translate(locale, key, { count, total: count, done: count, score: count, need: count });
        assert.ok(!text.includes("{count}"), `${locale} ${key} ${count}: ${text}`);
        assert.ok(text.includes(String(count)), `${locale} ${key} ${count}: ${text}`);
      }
    }
  }
});

test("singular and plural pick the right form", () => {
  assert.equal(translate("es", "streak.days", { count: 1 }), "Racha de 1 día");
  assert.equal(translate("es", "streak.days", { count: 2 }), "Racha de 2 días");
  assert.equal(translate("es", "streak.days", { count: 0 }), "Racha de 0 días");
  assert.equal(translate("en", "today.words", { count: 1 }), "1 word seen");
  assert.equal(translate("en", "today.words", { count: 3 }), "3 words seen");
  assert.equal(plural("es", 1, { one: "día", other: "días" }), "día");
  assert.equal(plural("en", 0, { one: "day", other: "days" }), "days");
});
