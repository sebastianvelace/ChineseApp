import assert from "node:assert/strict";
import test from "node:test";
import { isChineseVoice, pickChineseVoice } from "./speech";

test("Chinese voices are recognised by language tag", () => {
  assert.equal(isChineseVoice({ lang: "zh-CN" }), true);
  assert.equal(isChineseVoice({ lang: "zh_TW" }), true);
  assert.equal(isChineseVoice({ lang: "cmn-Hans-CN" }), true);
  assert.equal(isChineseVoice({ lang: "es-ES" }), false);
});

test("a mainland voice wins over other Chinese voices", () => {
  const voices = [{ lang: "en-US" }, { lang: "zh-TW" }, { lang: "zh-CN" }];
  assert.equal(pickChineseVoice(voices)?.lang, "zh-CN");
  assert.equal(pickChineseVoice([{ lang: "zh-HK" }])?.lang, "zh-HK");
  assert.equal(pickChineseVoice([{ lang: "fr-FR" }]), undefined);
});
