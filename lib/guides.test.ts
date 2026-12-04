import assert from "node:assert/strict";
import test from "node:test";
import { learnableByHanzi } from "./content";
import { existsSync } from "node:fs";
import { allGuides, contourPoints, getGuide, guideFolders, guidesForLevel, pageIndex, twinsOf } from "./guides";

const HAN = /^\p{Script=Han}+$/u;
// Whole example sentences may carry Chinese punctuation.
const HAN_TEXT = /^[\p{Script=Han}，。？！]+$/u;
const TONE_MARK = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const squash = (pinyin: string) => pinyin.toLowerCase().replace(/\s+/g, "");

test("every guide has unique ids and complete bilingual text", () => {
  const ids = new Set<string>();
  for (const guide of allGuides()) {
    assert.ok(!ids.has(guide.id), `duplicate guide ${guide.id}`);
    ids.add(guide.id);
    assert.ok(guide.title.en && guide.title.es && guide.summary.en && guide.summary.es, guide.id);
    assert.ok(guide.pages.length > 0, guide.id);
    const pageIds = new Set(guide.pages.map((page) => page.id));
    assert.equal(pageIds.size, guide.pages.length, `${guide.id} page ids`);
    for (const page of guide.pages) {
      assert.ok(page.title.en && page.title.es, `${guide.id}/${page.id}`);
      for (const text of [page.intro, page.tip]) if (text) assert.ok(text.en && text.es, `${guide.id}/${page.id}`);
      const itemIds = new Set(page.items.map((item) => item.id));
      assert.equal(itemIds.size, page.items.length, `${guide.id}/${page.id} item ids`);
      for (const item of page.items) {
        for (const text of [item.title, item.body]) if (text) assert.ok(text.en && text.es, `${page.id}/${item.id}`);
        if (page.layout === "rows") assert.ok(item.title && item.body, `${page.id}/${item.id} needs a title and an explanation`);
      }
    }
  }
});

test("every example is real hanzi the voice can read, with pinyin", () => {
  for (const guide of allGuides()) {
    for (const page of guide.pages) {
      for (const item of page.items) {
        if (item.say) assert.match(item.say, HAN, `${item.id} say`);
        assert.ok(item.examples.length > 0, `${item.id} has no example`);
        for (const example of item.examples) {
          assert.match(example.hanzi, HAN_TEXT, `${item.id} ${example.hanzi}`);
          assert.ok(example.pinyin.trim(), `${item.id} ${example.hanzi} pinyin`);
          if (example.gloss) assert.ok(example.gloss.en && example.gloss.es, `${example.hanzi} gloss`);
          // Tone-change examples must show the change, or they teach nothing.
          if (example.spoken) assert.notEqual(squash(example.spoken), squash(example.pinyin), example.hanzi);
        }
      }
    }
  }
});

test("examples that are course words agree with the course pinyin", () => {
  for (const guide of allGuides()) {
    for (const page of guide.pages) {
      for (const example of page.items.flatMap((item) => item.examples)) {
        const word = learnableByHanzi(example.hanzi);
        if (!word) continue;
        const course = [word.pinyin, word.pinyinSpoken].map(squash);
        const ours = [example.pinyin, example.spoken ?? example.pinyin].map(squash);
        assert.ok(ours.some((value) => course.includes(value)), `${example.hanzi}: guide ${ours.join("/")} vs course ${course.join("/")}`);
      }
    }
  }
});

test("tone rows draw their contour on the 1–5 scale and use the matching tone mark", () => {
  const tones = getGuide("tones-vowels")?.pages.find((page) => page.id === "tones");
  assert.ok(tones);
  const marks: Record<string, string> = { "tone-1": "ā", "tone-2": "á", "tone-3": "ǎ", "tone-4": "à" };
  for (const item of tones.items) {
    if (item.id === "tone-0") {
      assert.equal(item.contour, undefined);
      assert.doesNotMatch(item.label, TONE_MARK);
      continue;
    }
    assert.ok(item.contour?.every((level) => level >= 1 && level <= 5), item.id);
    assert.ok(item.label.includes(marks[item.id]), item.id);
  }
});

test("contour points map level 5 to the top and 1 to the bottom", () => {
  assert.equal(contourPoints([5, 5], 40, 40), "4,4 36,4");
  assert.equal(contourPoints([2, 1, 4], 40, 40), "4,28 20,36 36,12");
  assert.equal(contourPoints([], 40, 40), "");
});

test("the page number from the URL is clamped to the guide", () => {
  const guide = getGuide("tones-vowels");
  assert.ok(guide);
  assert.equal(pageIndex(guide, null), 0);
  assert.equal(pageIndex(guide, "2"), 1);
  assert.equal(pageIndex(guide, "99"), guide.pages.length - 1);
  assert.equal(pageIndex(guide, "-3"), 0);
  assert.equal(pageIndex(guide, "abc"), 0);
});

test("fundamentals go sounds, radicals, strokes, twins, and leave out level sheets", () => {
  const folders = guideFolders();
  assert.deepEqual(folders.map((group) => group.folder.id), ["pronunciation", "radicals", "strokes", "twins"]);
  assert.deepEqual(folders.flatMap((group) => group.guides.map((guide) => guide.number)), ["2.1", "2.2", "1.1", "1.2", "5.1", "4.1", "4.2", "4.3"]);
});

test("level sheets sit under their HSK level", () => {
  assert.deepEqual(guidesForLevel(1).map((guide) => guide.number), ["3.1", "6.1"]);
  assert.deepEqual(guidesForLevel(2), []);
  assert.deepEqual(guidesForLevel(3).map((guide) => guide.number), ["3.2"]);
});

test("animated stroke characters ship offline", () => {
  const chars = allGuides().flatMap((guide) => guide.pages.flatMap((page) => page.items.flatMap((item) => (item.strokes ? [item.strokes] : []))));
  assert.ok(chars.length >= 8);
  for (const char of chars) assert.ok(existsSync(new URL(`../public/strokes/${char}.json`, import.meta.url)), char);
});

test("twin pages compare 2 to 4 single characters, each with its exact difference", () => {
  const twinSheets = allGuides().filter((guide) => guide.folder === "twins");
  assert.deepEqual(twinSheets.map((guide) => guide.number), ["4.1", "4.2", "4.3"]);
  for (const guide of twinSheets) {
    assert.ok(guide.note?.en && guide.note.es, guide.id);
    for (const page of guide.pages) {
      assert.equal(page.layout, "compare", page.id);
      assert.ok(page.items.length >= 2 && page.items.length <= 4, page.id);
      assert.ok(page.tip?.en && page.tip.es, `${page.id} needs its memory trick`);
      for (const item of page.items) {
        assert.equal([...item.label].length, 1, `${page.id}: ${item.label}`);
        assert.equal(item.examples.length, 1, item.label);
        assert.equal(item.examples[0].hanzi, item.label);
        assert.ok(item.body?.en && item.body.es, `${item.label} needs its difference`);
      }
    }
  }
});

test("a character finds its look-alikes and the page that compares them", () => {
  const [group] = twinsOf("人");
  assert.equal(group?.guide.id, "twins-people");
  assert.equal(group?.page, 0);
  assert.deepEqual(group?.others.map((other) => other.hanzi), ["入", "八"]);
  assert.deepEqual(twinsOf("门")[0]?.others.map((other) => other.hanzi), ["问", "间"]);
  assert.deepEqual(twinsOf("你"), []);
});
