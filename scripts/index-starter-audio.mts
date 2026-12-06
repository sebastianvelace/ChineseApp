import { createHash } from "node:crypto";
import { readFile, writeFile } from "node:fs/promises";
import { loadCourseText } from "../lib/course-text";
import { starterAudioTexts } from "../lib/starter-audio-inventory";

const file = new URL("../public/audio/mandarin/starter-v2/index.json", import.meta.url);
await loadCourseText();
const current = JSON.parse(await readFile(file, "utf8")) as Record<string, string>;

// Keep released URLs and append new text with stable, punctuation-sensitive keys.
for (const text of starterAudioTexts()) {
  if (!Object.hasOwn(current, text)) {
    const key = createHash("sha256").update(text).digest("hex").slice(0, 12);
    current[text] = `line-${key}.mp3`;
  }
}
await writeFile(file, JSON.stringify(current, null, 2) + "\n");
console.log(`${Object.keys(current).length} starter audio cues`);
