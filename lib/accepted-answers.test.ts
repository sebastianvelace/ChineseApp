import assert from "node:assert/strict";
import test from "node:test";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { activeSentences, sentenceProblems, translationProblems } from "../scripts/validate/sentences.mjs";
import { contentDirectory, loadContent } from "../scripts/content-model.mjs";
import { alternativeTiles, segmentIntoTiles } from "./assemble";
import { checkSentence } from "./answer-check";
import { buildMatches } from "./lesson-score";
import { contentTokens, getSentence } from "./content";

const model = loadContent(resolve(fileURLToPath(contentDirectory)));

test('"¡Hola!" accepts both 你好 and 您好', () => {
  const sentence = getSentence("h25-intro-1")!;
  assert.equal(sentence.translation.es, "¡Hola!");
  assert.equal(checkSentence("你好！", sentence).ok, true);
  assert.equal(checkSentence("您好", sentence).ok, true);
  assert.equal(checkSentence("再见", sentence).ok, false);
  assert.equal(checkSentence(" ", sentence).ok, false);
});

test("the respectful hello is its own sentence, labelled as such", () => {
  const polite = getSentence("h25-intro-2")!;
  assert.match(polite.translation.es, /respetuoso/);
});

test("tiles are offered for every accepted answer, and any of them is accepted when built", () => {
  const sentence = getSentence("h25-intro-1")!;
  const main = contentTokens(sentence).map((token) => token.text);
  const extra = alternativeTiles(main, sentence.acceptedAnswers ?? [], ["你", "好", "您"]);
  const bank = [...main, ...extra];
  const alt = segmentIntoTiles("您好！", bank);
  assert.equal(alt.join(""), "您好");
  const tokens = main.map((text) => ({ text }));
  const keys = alt.map((tile) => String(bank.indexOf(tile)));
  assert.equal(buildMatches(keys, tokens, extra, sentence.acceptedAnswers ?? []), true);
});

test("a 吗 question can be rebuilt as 是不是 with the extra tiles it needs", () => {
  assert.deepEqual(alternativeTiles(["你", "是", "老师", "吗"], ["你是不是老师？"], ["不", "是"]).sort(), ["不", "是"]);
  assert.deepEqual(alternativeTiles(["今天", "我", "很", "高兴"], ["我今天很高兴。"], []), []);
});

test("the translation rules catch querer without 想/要, usted without 您, and clashing duplicates", () => {
  const row = (id: string, hanzi: string, es: string) => ({ id, hanzi, translation: { es, en: "x" } });
  assert.equal(translationProblems([row("a", "你喝水吗？", "¿Quieres agua?")]).length, 1);
  assert.equal(translationProblems([row("a", "你想喝水吗？", "¿Quieres agua?")]).length, 0);
  assert.equal(translationProblems([row("a", "你很好。", "Es usted muy amable.")]).length, 1);
  assert.equal(translationProblems([{ ...row("a", "你很好。", "Es usted muy amable."), acceptedAnswers: ["您很好。"] }]).length, 0);
  assert.equal(translationProblems([row("a", "再见！", "¡Adiós!"), row("b", "再见！", "¡Hasta luego!")]).length, 1);
});

test("every active sentence passes the translation and tile rules", () => {
  assert.ok(activeSentences(model).length >= 420);
  assert.deepEqual(sentenceProblems(model), []);
});
