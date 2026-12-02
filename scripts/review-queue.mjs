import { writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { contentDirectory, loadContent } from "./content-model.mjs";

const model = loadContent(resolve(fileURLToPath(contentDirectory)));
const units = model.curriculum.tracks.flatMap((track) => track.levels.flatMap((level) => level.units));
const unitOfLesson = new Map(units.flatMap((unit) => unit.lessons.map(({ id }) => [id, unit.id])));
const unitOfSentence = new Map(model.readings.flatMap((reading) => reading.sentences.map(({ id }) => [id, reading.unitIds[0]])));
for (const unit of units) {
  for (const id of [...unit.lessons.flatMap((lesson) => lesson.sentenceIds), ...unit.review.sentenceIds]) {
    if (!unitOfSentence.has(id)) unitOfSentence.set(id, unit.id);
  }
}
for (const point of model.points) {
  const unit = unitOfLesson.get(point.taughtIn?.hsk);
  if (unit) for (const id of point.examples ?? []) unitOfSentence.set(id, unit);
  if (unit) for (const pair of point.aspectPairs ?? []) {
    unitOfSentence.set(pair.completed, unit);
    unitOfSentence.set(pair.change, unit);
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
for (const point of model.points) {
  if (point.review === "pending") enqueue(unitOfLesson.get(point.taughtIn?.hsk) ?? "Unassigned",
    `- Grammar \`${point.id}\` ${point.title.en} (lesson ${point.taughtIn?.hsk})`);
}
for (const unit of units) {
  if (unit.teacherTalk.review === "pending") enqueue(unit.id, `- Culture note \`${unit.teacherTalk.id}\``);
}
for (const reading of model.readings) {
  if (reading.question?.review !== "pending") continue;
  const { prompt, choices } = reading.question;
  enqueue(reading.unitIds[0], `- Reading check \`${reading.id}\` ${prompt.hanzi} (choices: ${choices.map(({ hanzi }) => hanzi).join(" / ")})`);
}
const out = [
  "# Native speaker review queue", "",
  "Check meaning, idiomatic wording, pinyin and the Spanish and English translations. Distractors may contain deliberate errors.", "",
];
for (const unit of [...units.map(({ id }) => id), "Unassigned"]) {
  if (queue.has(unit)) out.push(`## ${unit}`, "", ...queue.get(unit), "");
}
for (const file of ["exams/hsk1-mocks.json", "exams/hsk2-mocks.json", "exams/hsk3-mocks.json"]) {
  for (const exam of model.files[file]?.exams ?? []) {
    out.push(`## ${exam.id}`, "");
    let number = 0;
    for (const block of exam.sections) {
      for (const item of block.items) {
        number += 1;
        if (item.review !== "pending") continue;
        if (block.type.startsWith("write-")) {
          const cue = item.prompt?.hanzi ?? item.meaning?.en ?? item.cueSlot ?? "";
          out.push(`- ${number}. ${cue} (write: ${item.targetChar} · ${item.charPinyin})`);
          continue;
        }
        const cue = item.transcript ?? item.prompt;
        const answer = (item.choices ?? block.pool)[item.answer];
        out.push(`- ${number}. ${cue.hanzi}${item.question ? ` ${item.question.hanzi}` : ""} (answer: ${answer.hanzi ?? answer.label.en})`);
      }
    }
    out.push("");
  }
}
for (const exam of model.files["exams/hsk3-oral.json"]?.exams ?? []) {
  out.push(`## ${exam.id}`, "");
  for (const [index, item] of exam.items.entries()) {
    if (item.review !== "pending") continue;
    const text = item.transcript?.hanzi ?? item.question?.hanzi ?? item.model?.hanzi ?? "";
    out.push(`- ${index + 1}. [${item.part}] ${text}`);
  }
  out.push("");
}
writeFileSync(new URL("../docs/review-queue.md", import.meta.url), out.join("\n"));
