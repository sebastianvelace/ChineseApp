import assert from "node:assert/strict";
import test from "node:test";
import { resolveTheme } from "./theme";

test("system follows the OS, explicit choices win", () => {
  assert.equal(resolveTheme("system", true), "dark");
  assert.equal(resolveTheme("system", false), "light");
  assert.equal(resolveTheme("light", true), "light");
  assert.equal(resolveTheme("dark", false), "dark");
});
