import assert from "node:assert/strict";
import test from "node:test";
import { parseTheme, resolveTheme } from "./theme";

test("light is the default; dark and system are opt-in", () => {
  assert.equal(parseTheme(null), "light");
  assert.equal(parseTheme("something-old"), "light");
  assert.equal(parseTheme("dark"), "dark");
  assert.equal(parseTheme("system"), "system");
});

test("system follows the OS, explicit choices win", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});
