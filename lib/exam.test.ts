import assert from "node:assert/strict";
import test from "node:test";
import { allTracks, courseUnits, isName, learnableByHanzi } from "./content";
import { advanceExam, buildUnitExam, examItems, expireExam, HSK1_SECTIONS, mockExams, scoreExam, startExam } from "./exam";
import { emptyProgress, passNode } from "./progress-rules";

test("the two mocks each contain eight original sections of five questions", () => {
  const exams = mockExams();
  assert.equal(exams.length, 2);
  const cues = new Set<string>();
  for (const exam of exams) {
    assert.deepEqual(exam.sections.map(({ type }) => type), [...HSK1_SECTIONS]);
    for (const section of exam.sections) assert.equal(section.items.length, 5);
    for (const { item, choices } of examItems(exam)) {
      assert.ok(choices[item.answer]);
      assert.equal(choices.length, choices.length === 3 ? 3 : 6);
      const cue = item.transcript?.hanzi ?? item.prompt?.hanzi;
      assert.ok(cue && !cues.has(cue), `${exam.id}: ${cue}`);
      cues.add(cue);
    }
  }
  assert.equal(cues.size, 80);
});

test("timed sections enforce the published 12, 3 and 20 minute clocks", () => {
  const exam = mockExams()[0];
  const minute = 60_000;
  let state = startExam(exam, "timed", 0);
  assert.equal(state.deadline, 12 * minute);
  state = advanceExam(exam, state, 12 * minute, 0);
  assert.equal(state.phase, "transfer");
  assert.equal(state.deadline, 15 * minute);
  assert.deepEqual(state.answers, {});
  state = expireExam(exam, state, 15 * minute);
  assert.equal(state.cursor, 20);
  assert.equal(state.phase, "reading");
  assert.equal(state.deadline, 35 * minute);
  state = expireExam(exam, state, 35 * minute);
  assert.equal(state.phase, "finished");
  assert.equal(scoreExam(exam, state).total, 40);
});

test("scores include section and question type and the reading fallback scores 20 answers", () => {
  const exam = mockExams()[1];
  const items = examItems(exam);
  let state = startExam(exam, "reading", 0);
  assert.equal(state.cursor, 20);
  for (const { item } of items.slice(20)) state = advanceExam(exam, state, 0, item.answer);
  const score = scoreExam(exam, state);
  assert.deepEqual(score.sections, { listening: { correct: 0, total: 0 }, reading: { correct: 20, total: 20 } });
  assert.deepEqual(score.byType["read-question"], { correct: 5, total: 5 });
});

test("unit tests use only the vocabulary taught by that point in each track", () => {
  for (const track of allTracks()) {
    for (const unit of track.levels[0].units) {
      const known = new Set<string>();
      for (const row of courseUnits(unit.id)) {
        for (const lesson of row.lessons) for (const id of [...lesson.targetWordIds, ...lesson.supportTargetIds]) known.add(id);
        if (row.id === unit.id) break;
      }
      const rows = examItems(buildUnitExam(unit));
      assert.ok(rows.length >= 3, unit.id);
      for (const { item, choices } of rows) {
        assert.equal(choices.length, 3, unit.id);
        assert.ok(choices[item.answer], unit.id);
        for (const text of [item.transcript, item.prompt, ...choices].filter((choice) => choice !== undefined && "hanzi" in choice)) {
          if (text.tokens?.length) {
            for (const token of text.tokens) {
              const id = token.wordId ?? token.supportId;
              if (id && !isName(token.text)) assert.ok(known.has(id), `${unit.id} has late exam word ${token.text}`);
            }
          } else {
            const id = learnableByHanzi(text.hanzi)?.id;
            assert.ok(id && known.has(id), `${unit.id} has late exam choice ${text.hanzi}`);
          }
        }
      }
    }
  }
});

test("finishing a mock awards XP and records a pass only at 60 percent or above", () => {
  const now = new Date("2026-11-29T12:00:00Z");
  const id = "hsk1-mock-01";
  let state = passNode(emptyProgress(), id, "mock", { ratio: .59, correct: 23, itemIds: [] }, now);
  assert.equal(state.passed[id], undefined);
  assert.equal(state.xpEvents[0].amount, 30);
  state = passNode(state, id, "mock", { ratio: .6, correct: 24, itemIds: [] }, now);
  assert.equal(state.passed[id].ratio, .6);
  assert.equal(state.xpEvents[1].amount, 15);
});
