import assert from "node:assert/strict";
import test from "node:test";
import { allTracks, courseUnits, getUnit, isName, learnableByHanzi } from "./content";
import {
  advanceExam,
  allMockExams,
  answersToPass,
  buildUnitExam,
  examCounts,
  examEstimatedScores,
  examItems,
  examPosition,
  examRecommendations,
  expireExam,
  HSK1_SECTIONS,
  HSK2_SECTIONS,
  isWriting,
  mockExams,
  reviewExam,
  scoreExam,
  startExam,
} from "./exam";
import { emptyProgress, passNode } from "./progress-rules";
import { hasStroke } from "./stroke-pack";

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
    for (const unit of track.levels.flatMap((level) => level.units)) {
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

test("unit exam listening choices are text in the learner's language, with the Chinese held back for the review", () => {
  const exam = buildUnitExam(getUnit("h25-u01")!);
  const listening = exam.sections.find((section) => section.type === "listen-text")!;
  assert.ok(listening.items.length > 0);
  for (const item of listening.items) {
    assert.equal(item.choices!.length, 3);
    for (const choice of item.choices!) {
      assert.ok("label" in choice && "reveal" in choice);
      if (!("label" in choice)) continue;
      assert.doesNotMatch(choice.label.es + choice.label.en, /[㐀-鿿]/);
      assert.doesNotMatch(choice.label.es + choice.label.en, /[āēīōūǎěǐǒǔǖǘǚǜàèìòù]/);
    }
    const right = item.choices![item.answer]!;
    assert.ok("reveal" in right && right.reveal.hanzi === item.transcript!.hanzi);
    assert.equal(new Set(item.choices!.map((choice) => ("label" in choice ? choice.label.es : ""))).size, 3);
  }
});

test("answers to pass counts what is still missing against the pass mark", () => {
  assert.equal(answersToPass(3, 5), 1);
  assert.equal(answersToPass(4, 5), 0);
  assert.equal(answersToPass(0, 5), 4);
  assert.equal(answersToPass(5, 5), 0);
});

test("the review lists every question with the pick and whether it was right", () => {
  const exam = buildUnitExam(getUnit("h25-u01")!);
  const items = examItems(exam);
  const answers = Object.fromEntries(items.map((row, index) => [index, index === 0 ? row.item.answer : (row.item.answer + 1) % row.choices.length]));
  const rows = reviewExam(exam, { answers, mode: "practice" });
  assert.equal(rows.length, items.length);
  assert.equal(rows[0]!.correct, true);
  assert.ok(rows.slice(1).every((row) => !row.correct));
});

test("reading-only mode numbers both active questions and review rows from 1 of reading total", () => {
  const exam = buildUnitExam(getUnit("h2-u01")!);
  const total = examCounts(exam).reading;
  assert.ok(total >= 5);
  let state = startExam(exam, "reading", 0);
  assert.deepEqual(examPosition(exam, state), { current: 1, total });
  const items = examItems(exam);
  for (let i = state.cursor; i < items.length; i += 1) {
    state = advanceExam(exam, state, 0, items[i]!.item.answer);
  }
  const rows = reviewExam(exam, state);
  assert.deepEqual(rows.map((row) => row.position), Array.from({ length: total }, (_, i) => i + 1));
});

test("unit exams include grammar, extra grammar points, listening and every lesson up to HSK 3", () => {
  for (const unitId of ["h25-u01", "h2-u05", "h3-u01", "h3-u16"]) {
    const unit = getUnit(unitId)!;
    const exam = buildUnitExam(unit);
    const counts = examCounts(exam);
    assert.ok(counts.listening >= 4, `${unitId} listening=${counts.listening}`);
    assert.ok(counts.reading >= 6, `${unitId} reading=${counts.reading}`);
    assert.ok(counts.total >= 10, `${unitId} total=${counts.total}`);
  }
  const h3 = buildUnitExam(getUnit("h3-u01")!);
  assert.equal(h3.hskLevel, 3);
  const h2u05Grammar = new Set(examItems(buildUnitExam(getUnit("h2-u05")!)).flatMap((r) => r.item.grammarIds ?? []));
  assert.ok(h2u05Grammar.size >= 5, "h2-u05 unit exam should cover both primary and extra grammar points");
});

test("the three HSK 2 mocks each have 60 tagged items across listening, reading and writing", () => {
  const exams = mockExams(2);
  assert.equal(exams.length, 3);
  assert.equal(allMockExams().length, 8);
  const cues = new Set<string>();
  const writtenKeys = new Set<string>();
  for (const exam of exams) {
    assert.equal(exam.hskLevel, 2);
    assert.deepEqual(exam.sections.map(({ type }) => type), [...HSK2_SECTIONS]);
    assert.deepEqual(examCounts(exam), { listening: 25, reading: 25, writing: 10, total: 60 });
    for (const { type, item, choices } of examItems(exam)) {
      assert.ok(item.wordIds && item.wordIds.length > 0, `${exam.id}:${type}`);
      assert.ok(Array.isArray(item.grammarIds), `${exam.id}:${type}`);
      assert.ok(item.difficulty === 1 || item.difficulty === 2 || item.difficulty === 3, `${exam.id}:${type}`);
      if (isWriting(type)) {
        assert.ok(item.targetChar && [...item.targetChar].length === 1 && hasStroke(item.targetChar), `${exam.id}:${item.targetChar}`);
        assert.ok(item.charPinyin && item.charPinyin.length > 0);
        const key = `${type}:${item.targetChar}:${item.prompt?.hanzi ?? item.wordIds[0]}`;
        assert.equal(writtenKeys.has(key), false, key);
        writtenKeys.add(key);
      } else {
        assert.equal(choices.length, 3, `${exam.id}:${type}`);
        assert.ok(choices[item.answer], `${exam.id}:${type}`);
        const cue = item.transcript?.hanzi ?? item.prompt?.hanzi;
        assert.ok(cue && !cues.has(cue), `${exam.id}:${cue}`);
        cues.add(cue);
      }
    }
  }
  assert.equal(cues.size, 150);
  assert.equal(writtenKeys.size, 30);
});

test("HSK 2 timed mode enforces 17, 3, 25 and 10 minute phases across listening, transfer, reading and writing", () => {
  const exam = mockExams(2)[0]!;
  const minute = 60_000;
  let state = startExam(exam, "timed", 0);
  assert.equal(state.phase, "listening");
  assert.equal(state.deadline, 17 * minute);
  const items = examItems(exam);
  for (let i = 0; i < 25; i += 1) {
    state = advanceExam(exam, state, 17 * minute - 1_000, items[i]!.item.answer);
  }
  assert.equal(state.phase, "transfer");
  assert.equal(state.deadline, 20 * minute - 1_000);
  state = advanceExam(exam, state, 20 * minute - 1_000);
  assert.equal(state.phase, "reading");
  assert.equal(state.deadline, 45 * minute - 1_000);
  for (let i = 25; i < 50; i += 1) {
    state = advanceExam(exam, state, 45 * minute - 2_000, items[i]!.item.answer);
  }
  assert.equal(state.phase, "writing");
  assert.equal(state.deadline, 55 * minute - 2_000);
  state = expireExam(exam, state, 55 * minute);
  assert.equal(state.phase, "finished");
  assert.equal(state.finishedAt, 55 * minute - 2_000);
  const score = scoreExam(exam, state);
  assert.deepEqual(score.sections, {
    listening: { correct: 25, total: 25 },
    reading: { correct: 25, total: 25 },
    writing: { correct: 0, total: 10 },
  });
  assert.equal(score.total, 60);
});

test("HSK 2 scoring handles stroke and IME answers, 100-point section estimates, and unit recommendations", () => {
  const exam = mockExams(2)[0]!;
  const items = examItems(exam);
  let state = startExam(exam, "practice", 0);
  for (let i = 0; i < 50; i += 1) {
    // Miss grammar-tagged listening/reading items intentionally to trigger unit recommendations.
    const miss = (items[i]!.item.grammarIds?.length ?? 0) > 0;
    const pick = miss ? (items[i]!.item.answer + 1) % 3 : items[i]!.item.answer;
    state = advanceExam(exam, state, 1_000, pick);
  }
  for (let i = 50; i < 60; i += 1) {
    const method = i % 2 === 0 ? "stroke" : "ime";
    const correct = i < 56;
    const value = correct ? (items[i]!.item.targetChar ?? "") : "";
    state = advanceExam(exam, state, 5_000, undefined, { value, method, correct });
  }
  assert.equal(state.phase, "finished");
  const score = scoreExam(exam, state);
  assert.equal(score.sections.writing?.correct, 6);
  assert.equal(score.sections.writing?.total, 10);
  const estimates = examEstimatedScores(score);
  assert.equal(estimates.maxTotal, 300);
  assert.equal(estimates.parts.find((part) => part.part === "writing")?.score, 60);
  const recs = examRecommendations(score.missed, score.missedGrammar);
  assert.ok(recs.length > 0 && recs.length <= 3);
  assert.ok(recs.every((rec) => rec.href.startsWith("/app/unit/h2-") || rec.href.startsWith("/app/unit/h25-")));
  const rows = reviewExam(exam, state);
  assert.equal(rows.length, 60);
  assert.equal(rows[50]!.written?.method, "stroke");
  assert.equal(rows[51]!.written?.method, "ime");
});

test("HSK 2 reading-only mode runs only the 25 reading items and feeds missed mock words into SRS", () => {
  const exam = mockExams(2)[1]!;
  let state = startExam(exam, "reading", 0);
  assert.deepEqual(examPosition(exam, state), { current: 1, total: 25 });
  const items = examItems(exam);
  for (let i = 25; i < 50; i += 1) {
    state = advanceExam(exam, state, 100, items[i]!.item.answer);
  }
  assert.equal(state.phase, "finished");
  const score = scoreExam(exam, state);
  assert.deepEqual(score.sections, { listening: { correct: 0, total: 0 }, reading: { correct: 25, total: 25 } });
  assert.equal(reviewExam(exam, state).length, 25);

  const now = new Date("2026-11-30T12:00:00Z");
  const prog = passNode(
    emptyProgress(),
    "hsk2-mock-01",
    "mock",
    { ratio: 0.7, correct: 42, itemIds: ["w-疼-teng2"], ratings: [{ itemId: "w-疼-teng2", rating: 1 }] },
    now,
  );
  assert.equal(prog.passed["hsk2-mock-01"]?.ratio, 0.7);
  assert.ok(prog.cards.some((card) => card.itemId === "w-疼-teng2"));
});

test("the three HSK 3 mocks each have 70 tagged items (30/30/10) and timed phases (23/3/30/20)", () => {
  const exams = mockExams(3);
  assert.equal(exams.length, 3);
  const cues = new Set<string>();
  const writtenKeys = new Set<string>();
  const minute = 60_000;

  for (const exam of exams) {
    assert.equal(exam.hskLevel, 3);
    assert.deepEqual(exam.sections.map(({ type }) => type), [...HSK2_SECTIONS]);
    assert.deepEqual(examCounts(exam), { listening: 30, reading: 30, writing: 10, total: 70 });
    for (const { type, item, choices } of examItems(exam)) {
      assert.ok(item.wordIds && item.wordIds.length > 0, `${exam.id}:${type}`);
      assert.ok(Array.isArray(item.grammarIds), `${exam.id}:${type}`);
      assert.ok(item.difficulty === 1 || item.difficulty === 2 || item.difficulty === 3, `${exam.id}:${type}`);
      if (isWriting(type)) {
        assert.ok(item.targetChar && [...item.targetChar].length === 1 && hasStroke(item.targetChar), `${exam.id}:${item.targetChar}`);
        assert.ok(item.charPinyin && item.charPinyin.length > 0);
        const key = `${type}:${item.targetChar}:${item.prompt?.hanzi ?? item.wordIds[0]}`;
        assert.equal(writtenKeys.has(key), false, key);
        writtenKeys.add(key);
      } else {
        assert.equal(choices.length, 3, `${exam.id}:${type}`);
        assert.ok(choices[item.answer], `${exam.id}:${type}`);
        const cue = item.transcript?.hanzi ?? item.prompt?.hanzi;
        assert.ok(cue && !cues.has(cue), `${exam.id}:${cue}`);
        cues.add(cue);
      }
    }
  }
  assert.equal(cues.size, 180);
  assert.equal(writtenKeys.size, 30);

  const first = exams[0]!;
  let state = startExam(first, "timed", 0);
  assert.equal(state.phase, "listening");
  assert.equal(state.deadline, 23 * minute);
  const items = examItems(first);
  for (let i = 0; i < 30; i += 1) {
    state = advanceExam(first, state, 23 * minute - 1_000, items[i]!.item.answer);
  }
  assert.equal(state.phase, "transfer");
  assert.equal(state.deadline, 26 * minute - 1_000);
  state = advanceExam(first, state, 26 * minute - 1_000);
  assert.equal(state.phase, "reading");
  assert.equal(state.deadline, 56 * minute - 1_000);
  for (let i = 30; i < 60; i += 1) {
    state = advanceExam(first, state, 56 * minute - 2_000, items[i]!.item.answer);
  }
  assert.equal(state.phase, "writing");
  assert.equal(state.deadline, 76 * minute - 2_000);
  state = expireExam(first, state, 76 * minute);
  assert.equal(state.phase, "finished");
  assert.equal(scoreExam(first, state).total, 70);

  const readOnly = startExam(first, "reading", 0);
  assert.deepEqual(examPosition(first, readOnly), { current: 1, total: 30 });
});
