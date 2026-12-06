import { readdir, readFile } from "node:fs/promises";
import { allUnits } from "../lib/content";
import { loadCourseText } from "../lib/course-text";
import { buildUnitExam } from "../lib/exam";
import { mandarinCue, mandarinKey, normalizeMandarinText } from "../lib/mandarin-key";
import { allReadings, sentenceText } from "../lib/readings";
import { starterAudioTexts } from "../lib/starter-audio-inventory";
import pronunciations from "./mandarin-pronunciations.json";

export const audioRoot = new URL("../public/audio/mandarin/course-v1/", import.meta.url);
export const audioIndex = new URL("../lib/mandarin-course-index.json", import.meta.url);

const contentRoot = new URL("../content/", import.meta.url);
const spokenFields = new Set(["hanzi", "zh", "say", "label", "text", "targetChar", "chars", "shape", "components", "names", "phrase"]);

async function* jsonFiles(root: URL): AsyncGenerator<URL> {
  for (const entry of await readdir(root, { withFileTypes: true })) {
    if (entry.isDirectory()) yield* jsonFiles(new URL(`${entry.name}/`, root));
    else if (entry.name.endsWith(".json")) yield new URL(entry.name, root);
  }
}

export async function courseAudioInventory(): Promise<Map<string, string>> {
  const texts = new Set<string>();
  function add(value: string) {
    const text = normalizeMandarinText(value);
    if (/\p{Unified_Ideograph}/u.test(text)) texts.add(text);
  }
  function visit(value: unknown, field = "") {
    if (typeof value === "string" && spokenFields.has(field)) add(value);
    else if (Array.isArray(value)) for (const item of value) visit(item, field);
    else if (value && typeof value === "object") {
      for (const [key, child] of Object.entries(value)) visit(child, key);
    }
  }

  for (const folder of ["levels", "lexicon", "exams", "grammar", "guides"]) {
    for await (const file of jsonFiles(new URL(`${folder}/`, contentRoot))) visit(JSON.parse(await readFile(file, "utf8")));
  }
  for (const file of ["pinyin-drills.json", "situations.json", "radicals.json", "character-notes.json"]) {
    visit(JSON.parse(await readFile(new URL(file, contentRoot), "utf8")));
  }

  // Capture the exact strings dynamically assembled by the production reader and checkpoint.
  await loadCourseText();
  for (const reading of allReadings()) for (const sentence of reading.sentences) add(sentenceText(sentence));
  for (const unit of allUnits()) {
    for (const section of buildUnitExam(unit).sections) {
      for (const item of section.items) if (item.transcript) add(item.transcript.hanzi);
    }
  }
  starterAudioTexts().forEach(add);
  for (const [text, readings] of Object.entries(pronunciations)) {
    for (const pinyin of Object.keys(readings)) texts.add(mandarinCue(text, pinyin));
  }

  const starter = JSON.parse(await readFile(new URL("../public/audio/mandarin/starter-v2/index.json", import.meta.url), "utf8"));
  const clips = new Map<string, string>();
  for (const text of [...texts].sort()) {
    if (Object.hasOwn(starter, text)) continue;
    const id = mandarinKey(text);
    if (clips.has(id)) throw new Error(`Audio key collision: ${text} and ${clips.get(id)}`);
    clips.set(id, text);
  }
  return clips;
}
