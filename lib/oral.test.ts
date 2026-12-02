import assert from "node:assert/strict";
import test from "node:test";
import { allOralExams, getOralExam, oralCounts, oralRubricKeys, scoreOralExam, type OralAnswer } from "./oral";

test("hsk3-oral-01 defines 15 HSK 3 speaking items across repeat, describe and respond", () => {
  const oral = getOralExam("hsk3-oral-01");
  assert.ok(oral);
  assert.equal(allOralExams().length, 1);
  assert.equal(oral.hskLevel, 3);
  assert.deepEqual(oralCounts(oral), { repeat: 8, describe: 5, respond: 2, total: 15 });

  for (const item of oral.items) {
    assert.ok(item.wordIds.length > 0, item.id);
    if (item.part === "repeat") {
      assert.equal(item.recordSeconds, 10);
      assert.ok(item.transcript?.tokens?.length);
    } else if (item.part === "describe") {
      assert.equal(item.recordSeconds, 15);
      assert.ok(item.picture && item.model?.tokens?.length);
    } else {
      assert.equal(item.prepSeconds, 180);
      assert.equal(item.recordSeconds, 90);
      assert.ok(item.question?.tokens?.length && item.model?.tokens?.length);
    }
    assert.equal(oralRubricKeys(item.part).length, 3);
  }
});

test("scoreOralExam summarizes pass ratio, 100-point estimate and missed items", () => {
  const oral = getOralExam("hsk3-oral-01")!;
  const answers: Record<string, OralAnswer> = {};
  oral.items.forEach((item, index) => {
    const ok = index < 12;
    answers[item.id] = {
      itemId: item.id,
      method: index % 2 === 0 ? "mic" : "self",
      criteria: [ok, ok, ok],
      passed: ok,
    };
  });
  const score = scoreOralExam(oral, answers);
  assert.equal(score.passed, 12);
  assert.equal(score.total, 15);
  assert.equal(score.ratio, 0.8);
  assert.equal(score.estimatedScore, 80);
  assert.deepEqual(score.byPart, {
    repeat: { passed: 8, total: 8 },
    describe: { passed: 4, total: 5 },
    respond: { passed: 0, total: 2 },
  });
  assert.ok(score.missed.length > 0);
  assert.ok(score.missedGrammar.length > 0);
});
