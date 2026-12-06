import assert from "node:assert/strict";
import { statSync } from "node:fs";
import test from "node:test";
import { mandarinClip } from "./mandarin-clips";
import { starterAudioTexts } from "./starter-audio-inventory";

test("every audio cue used by the first unit has a bundled MP3", () => {
  const texts = starterAudioTexts();
  assert.ok(texts.length > 0);
  for (const text of texts) {
    const clip = mandarinClip(text);
    assert.ok(clip, `missing pronunciation: ${text}`);
    assert.ok(statSync(`./public${clip}`).size > 0, `empty MP3: ${text}`);
  }
});
