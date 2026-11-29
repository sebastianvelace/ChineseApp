import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentDirectory, loadContent } from "./content-model.mjs";

const model = loadContent(resolve(fileURLToPath(contentDirectory)));
const units = model.curriculum.tracks.flatMap((track) => track.levels.flatMap((level) => level.units));
const unitOfSentence = new Map();
for (const unit of units) {
  for (const id of [...unit.lessons.flatMap((lesson) => lesson.sentenceIds), ...unit.review.sentenceIds]) {
    if (!unitOfSentence.has(id)) unitOfSentence.set(id, unit.id);
  }
}
const queue = new Map();
function enqueue(unit, note) {
  const rows = queue.get(unit) ?? [];
  rows.push(note);
  queue.set(unit, rows);
}
function sentenceNote(row) {
  return `- \`${row.id}\` ${row.hanzi}${row.acceptedAnswers?.length ? ` (accepted variants: ${row.acceptedAnswers.join(" / ")})` : ""}`;
}
for (const row of model.sentences) {
  if (row.review === "pending") enqueue(unitOfSentence.get(row.id) ?? "Unassigned", sentenceNote(row));
}
for (const dialogue of model.dialogues) {
  for (const row of dialogue.lines) if (row.review === "pending") enqueue(dialogue.unitId, sentenceNote(row));
}
for (const reading of model.readings) {
  for (const row of reading.sentences) if (row.review === "pending") enqueue(reading.unitIds[0] ?? "Unassigned", sentenceNote(row));
}
for (const word of model.words) {
  if (word.review !== "pending") continue;
  const unit = units.find((row) => row.lessons.some((lesson) => [...lesson.targetWordIds, ...lesson.supportTargetIds].includes(word.id)));
  enqueue(unit?.id ?? "Unassigned", `- \`${word.id}\` ${word.hanzi} (${word.pinyin})`);
}
for (const scene of model.situations) {
  for (const [index, turn] of scene.turns.entries()) {
    if (turn.line.review === "pending") enqueue(scene.unitIds[0], `- \`${scene.id}\` turn ${index + 1}, prompt: ${turn.line.zh}`);
    for (const option of turn.options) {
      if (option.review !== "pending") continue;
      const role = option.zh === turn.answer ? "correct option" : "intentional distractor";
      enqueue(scene.unitIds[0], `- \`${scene.id}\` turn ${index + 1}, ${role}: ${option.zh}`);
    }
  }
}
const out = [
  "# Native speaker review queue", "",
  "Check meaning, idiomatic wording, pinyin and the Spanish and English translations. Distractors may contain deliberate errors.", "",
];
for (const unit of [...units.map(({ id }) => id), "Unassigned"]) {
  if (queue.has(unit)) out.push(`## ${unit}`, "", ...queue.get(unit), "");
}
writeFileSync(new URL("../docs/review-queue.md", import.meta.url), out.join("\n"));
