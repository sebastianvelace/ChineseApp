import assert from "node:assert/strict";
import { test } from "node:test";
import { copyProblems } from "../scripts/validate/copy.mjs";
import { messagesFor } from "./i18n";

test("interface copy: tú not vos, ¿¡ openers, no doubled spaces or punctuation", () => {
  const found: string[] = [];
  for (const locale of ["es", "en"] as const) {
    for (const [key, text] of Object.entries(messagesFor(locale))) {
      for (const problem of copyProblems(text, locale) as string[]) found.push(`${locale} ${key}: ${problem}`);
    }
  }
  assert.deepEqual(found, []);
});

test("the copy rules catch voseo, missing openers and stray dots", () => {
  assert.ok((copyProblems("Seguí así, podés hacerlo", "es") as string[]).some((problem) => problem.startsWith("voseo")));
  assert.ok((copyProblems("Cómo estás?", "es") as string[]).length > 0);
  assert.ok((copyProblems("son bloques. . enteros", "es") as string[]).length > 0);
  assert.deepEqual(copyProblems("¿Cómo estás? ¡Bien!", "es"), []);
});
