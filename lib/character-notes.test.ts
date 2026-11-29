import assert from "node:assert/strict";
import test from "node:test";
import notes from "../content/character-notes.json";
import { assembleLesson } from "./assemble";
import { allUnits, characterNote, radicalIsMeaningful } from "./content";

test("every character note has one character, English and Spanish text", () => {
  for (const [char, row] of Object.entries((notes as { characters: Record<string, { note: { en: string; es: string } }> }).characters)) {
    assert.equal([...char].length, 1, char);
    assert.ok(row.note.en.trim() && row.note.es.trim(), char);
  }
});

test("好 is explained as woman + child", () => {
  assert.equal(characterNote("好")?.parts, "女 + 子");
});

test("radical quizzes skip characters whose radical does not hint at the meaning", () => {
  assert.equal(radicalIsMeaningful("是"), false);
  for (const unit of allUnits()) {
    for (const lesson of unit.lessons) {
      for (const item of assembleLesson(lesson.id, [])) {
        if (item.type === "radical") assert.ok(radicalIsMeaningful(item.char), `${lesson.id}: ${item.char}`);
      }
    }
  }
});
