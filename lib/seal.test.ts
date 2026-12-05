import { test } from "node:test";
import assert from "node:assert/strict";
import { sealCharacter } from "./seal";
import { allReadings } from "./readings";

test("a seal skips pronouns and particles to the first meaningful hanzi", () => {
  assert.equal(sealCharacter("我家有五口人"), "家");
  assert.equal(sealCharacter("我的同学"), "同");
  assert.equal(sealCharacter("你好"), "好");
});

test("a seal falls back to the first hanzi, and to nothing without hanzi", () => {
  assert.equal(sealCharacter("我们"), "我");
  assert.equal(sealCharacter("hello"), "");
});

test("every reading gets a seal from its Chinese title", () => {
  for (const reading of allReadings()) assert.ok(sealCharacter(reading.title.zh), reading.id);
});
