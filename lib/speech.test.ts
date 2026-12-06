import assert from "node:assert/strict";
import test from "node:test";
import { isChineseVoice, pickChineseVoice } from "./speech";

test("Mandarin voices are recognised by language tag", () => {
  assert.equal(isChineseVoice({ lang: "zh-CN" }), true);
  assert.equal(isChineseVoice({ lang: "zh_TW" }), true);
  assert.equal(isChineseVoice({ lang: "cmn-Hans-CN" }), true);
  assert.equal(isChineseVoice({ lang: "es-ES" }), false);
  assert.equal(isChineseVoice({ lang: "zh-HK" }), false);
  assert.equal(isChineseVoice({ lang: "yue-HK" }), false);
});

test("a mainland voice wins over other Chinese voices", () => {
  const voices = [{ lang: "en-US" }, { lang: "zh-TW" }, { lang: "zh-CN" }];
  assert.equal(pickChineseVoice(voices)?.lang, "zh-CN");
  assert.equal(pickChineseVoice([{ lang: "zh-Hant-TW" }])?.lang, "zh-Hant-TW");
  assert.equal(pickChineseVoice([{ lang: "fr-FR" }]), undefined);
});

test("browser Mandarin takes priority over every bundled clip, even with an explicit reading", async () => {
  const { currentPlayback, playMandarin, stopIfPlaying } = await import("./speech");
  class FakeUtterance extends EventTarget {
    voice: unknown;
    constructor(public text: string) { super(); }
  }
  const files: FakeAudio[] = [];
  class FakeAudio extends EventTarget {
    paused = false;
    constructor(public src: string) {
      super();
      files.push(this);
    }
    play() { return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const voice = { lang: "zh-CN", localService: true };
  let voices = [voice];
  const spoke: FakeUtterance[] = [];
  const g = globalThis as Record<string, unknown>;
  g.Audio = FakeAudio;
  g.SpeechSynthesisUtterance = FakeUtterance;
  g.window = {
    SpeechSynthesisUtterance: FakeUtterance,
    speechSynthesis: { getVoices: () => voices, cancel: () => undefined, speak: (utterance: FakeUtterance) => spoke.push(utterance) },
  };
  try {
    let failures = 0;
    const playback = playMandarin("你好", { onError: () => failures++ });
    assert.equal(spoke[0], playback);
    assert.equal(spoke[0].voice, voice);
    assert.equal(files.length, 0);
    playback?.dispatchEvent(new Event("error"));
    assert.equal(failures, 1);
    assert.equal(files.length, 0);
    assert.equal(currentPlayback(), null);

    const homograph = playMandarin("得", { pronunciation: "děi" });
    assert.equal(spoke[1], homograph);
    assert.equal(files.length, 0);
    stopIfPlaying(homograph);

    voices = [];
    assert.equal(playMandarin("得", { pronunciation: "děi" }), files[0]);
    assert.match(files[0].src, /\/course-v1\//);
    assert.equal(spoke.length, 2);
  } finally {
    stopIfPlaying(currentPlayback());
    delete g.Audio;
    delete g.SpeechSynthesisUtterance;
    delete g.window;
  }
});

test("one utterance plays at a time and the shared state follows it", async () => {
  const { currentPlayback, speakChinese, stopIfPlaying } = await import("./speech");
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
    assert.equal(currentPlayback(), first);
    const second = speakChinese("谢谢");
    // A new tap cancels the previous audio and takes over.
    assert.equal(cancels, 2);
    assert.equal(currentPlayback(), second);
    // A late end event from the cut utterance must not clear the new one.
    first?.dispatchEvent(new Event("end"));
    assert.equal(currentPlayback(), second);
    // Closing a screen only stops its own audio.
    stopIfPlaying(first);
    assert.equal(currentPlayback(), second);
    second?.dispatchEvent(new Event("end"));
    assert.equal(currentPlayback(), null);
  } finally {
    delete g.SpeechSynthesisUtterance;
    delete g.speechSynthesis;
    delete g.window;
  }
});


test("bundled clips play without a system voice, stop on replacement, and report media failures", async () => {
  const { currentPlayback, playMandarin, stopIfPlaying } = await import("./speech");
  class FakeAudio extends EventTarget {
    paused = false;
    playbackRate = 1;
    constructor(public src: string) {
      super();
    }
    play() { return Promise.resolve(); }
    pause() { this.paused = true; }
  }
  const g = globalThis as Record<string, unknown>;
  g.Audio = FakeAudio;
  let failures = 0;
  let cancellations = 0;
  let completed = 0;
  try {
    const first = playMandarin("你好", { rate: 0.75, onError: () => failures++, onCancel: () => cancellations++ }) as unknown as FakeAudio;
    assert.equal(first.src, "/audio/mandarin/starter-v2/ni-hao.mp3");
    assert.equal(first.playbackRate, 0.75);
    assert.equal(currentPlayback(), first);
    const second = playMandarin("好", { onError: () => failures++ }) as unknown as FakeAudio;
    assert.equal(first.paused, true);
    assert.equal(cancellations, 1);
    first.dispatchEvent(new Event("error"));
    assert.equal(failures, 0);
    assert.equal(currentPlayback(), second);
    second.dispatchEvent(new Event("error"));
    assert.equal(failures, 1);
    assert.equal(currentPlayback(), null);
    const third = playMandarin("您", { onEnd: () => completed++ });
    third?.dispatchEvent(new Event("ended"));
    assert.equal(completed, 1);
    assert.equal(currentPlayback(), null);
    assert.equal(playMandarin("没有录音"), null);
  } finally {
    stopIfPlaying(currentPlayback());
    delete g.Audio;
  }
});
