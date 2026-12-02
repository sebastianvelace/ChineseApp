import assert from "node:assert/strict";
import test from "node:test";
import { evaluateDescribeSentence, rubricPassed } from "./writing-rubric";

test("evaluateDescribeSentence checks target word inclusion and minimum sentence length", () => {
  const ok = evaluateDescribeSentence("图书馆里面很安静。", "安静");
  assert.equal(ok.usesWord, true);
  assert.equal(ok.completeSentence, true);
  assert.equal(ok.hanCount, 8);
  assert.equal(rubricPassed(ok, true), true);
  assert.equal(rubricPassed(ok, false), false);

  const bareWord = evaluateDescribeSentence("安静", "安静");
  assert.equal(bareWord.usesWord, true);
  assert.equal(bareWord.completeSentence, false);
  assert.equal(rubricPassed(bareWord, true), false);

  const missingWord = evaluateDescribeSentence("我今天很高兴。", "安静");
  assert.equal(missingWord.usesWord, false);
  assert.equal(missingWord.completeSentence, true);
  assert.equal(rubricPassed(missingWord, true), false);
});
