import assert from "node:assert/strict";
import test from "node:test";
import { checkMeaning, checkPinyin, editDistance, meaningVariants, splitPinyin } from "./answer-check";

test("pinyin accepts tone marks, tone numbers, spaces and mixed input", () => {
  for (const input of ["nǐ hǎo", "nǐhǎo", "ni3 hao3", "ni3hao3", "NI3 HAO3", "nǐ hao3"]) {
    assert.deepEqual(checkPinyin(input, "ni3hao3"), { ok: true, kind: "exact" }, input);
  }
});

test("pinyin lets the neutral tone be left out or written as 5", () => {
  for (const input of ["duōshao", "duo1shao", "duo1shao5", "duo1 shao5"]) {
    assert.equal(checkPinyin(input, "duo1shao5").ok, true, input);
  }
});

test("pinyin accepts v and u: for ü", () => {
  assert.equal(checkPinyin("nv3", "nü3").ok, true);
  assert.equal(checkPinyin("nu:3", "nü3").ok, true);
  assert.equal(checkPinyin("nǚ", "nü3").ok, true);
});

test("pinyin tells wrong tones apart from wrong syllables", () => {
  assert.deepEqual(checkPinyin("ni2 hao3", "ni3hao3"), { ok: false, kind: "tones" });
  assert.deepEqual(checkPinyin("ni hao", "ni3hao3"), { ok: false, kind: "tones" });
  assert.deepEqual(checkPinyin("ni3 hen3", "ni3hao3"), { ok: false, kind: "wrong" });
  assert.deepEqual(checkPinyin("  ", "ni3hao3"), { ok: false, kind: "empty" });
});

test("splitPinyin keeps letters and tones in order", () => {
  assert.deepEqual(splitPinyin("dǎ diànhuà"), { letters: "dadianhua", tones: [3, 4, 4] });
});

test("meaning accepts any listed gloss, ignoring case, accents, articles and notes", () => {
  const glosses = ["to look; to watch", "to read"];
  for (const input of ["look", "To Watch", "read", "to look; to watch"]) {
    assert.equal(checkMeaning(input, glosses).ok, true, input);
  }
  assert.equal(checkMeaning("médico", ["médico; doctor"]).ok, true);
  assert.equal(checkMeaning("medico", ["médico; doctor"]).ok, true);
  assert.equal(checkMeaning("el año", ["año"]).ok, true);
  assert.equal(checkMeaning("conocer", ["conocer (a alguien)"]).ok, true);
});

test("meaning allows a small typo on longer words only", () => {
  assert.deepEqual(checkMeaning("comprr", ["comprar"]), { ok: true, kind: "typo" });
  assert.deepEqual(checkMeaning("compañro de clase", ["compañero de clase"]), { ok: true, kind: "typo" });
  assert.deepEqual(checkMeaning("sol", ["año"]), { ok: false, kind: "wrong" });
  assert.deepEqual(checkMeaning("ano", ["año"]), { ok: false, kind: "wrong" });
  assert.deepEqual(checkMeaning("", ["año"]), { ok: false, kind: "empty" });
});

test("variants split on semicolons, commas and slashes", () => {
  assert.deepEqual(meaningVariants(["how many; how much"]), ["how many how much", "how many", "how much"]);
});

test("edit distance", () => {
  assert.equal(editDistance("kitten", "sitting"), 3);
  assert.equal(editDistance("", "abc"), 3);
});
