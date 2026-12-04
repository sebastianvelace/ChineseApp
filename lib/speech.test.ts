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

test("one utterance plays at a time and the shared state follows it", async () => {
  const { currentUtterance, speakChinese, stopIfPlaying } = await import("./speech");
  class FakeUtterance extends EventTarget {
    lang = "";
    rate = 1;
    voice: unknown = null;
    constructor(public text: string) {
      super();
    }
  }
  let cancels = 0;
  const g = globalThis as Record<string, unknown>;
  g.SpeechSynthesisUtterance = FakeUtterance;
  g.window = Object.assign(globalThis, {
    speechSynthesis: { getVoices: () => [{ lang: "zh-CN" }], cancel: () => cancels++, speak: () => undefined },
  });
  try {
    const first = speakChinese("你好");
    assert.equal(currentUtterance(), first);
    const second = speakChinese("谢谢");
    // A new tap cancels the previous audio and takes over.
    assert.equal(cancels, 2);
    assert.equal(currentUtterance(), second);
    // A late end event from the cut utterance must not clear the new one.
    first?.dispatchEvent(new Event("end"));
    assert.equal(currentUtterance(), second);
    // Closing a screen only stops its own audio.
    stopIfPlaying(first);
    assert.equal(currentUtterance(), second);
    second?.dispatchEvent(new Event("end"));
    assert.equal(currentUtterance(), null);
  } finally {
    delete g.SpeechSynthesisUtterance;
    delete g.speechSynthesis;
    delete g.window;
  }
});
