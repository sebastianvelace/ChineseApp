import assert from "node:assert/strict";
import test from "node:test";
import { allGrammarHubs, allGrammarPoints, allGrammarVideos, getGrammarPoint, grammarCategory, GRAMMAR_LEVELS, hubsForLevel, parseGrammarLevel, pointsByCategory, videoFor, videoUrl } from "./grammar";

test("every syllabus point belongs to a named category of its level", () => {
  for (const point of allGrammarPoints()) assert.ok(grammarCategory(point), `${point.id} section ${point.section}`);
});

test("each level lists all of its points once, grouped in syllabus order", () => {
  for (const level of GRAMMAR_LEVELS) {
    const groups = pointsByCategory(level);
    const listed = groups.flatMap((group) => group.points.map((point) => point.id));
    const expected = allGrammarPoints().filter((point) => point.level === level && point.title).map((point) => point.id);
    assert.equal(new Set(listed).size, listed.length, `HSK ${level} duplicates`);
    assert.deepEqual([...listed].sort(), [...expected].sort(), `HSK ${level}`);
  }
  assert.equal(pointsByCategory(1)[0]?.category, "morphemes");
  assert.ok(pointsByCategory(2).some((group) => group.category === "fixedFormats"));
  assert.ok(!pointsByCategory(1).some((group) => group.category === "fixedFormats"));
});

test("practice topics are split by level with none left out", () => {
  const split = GRAMMAR_LEVELS.flatMap((level) => hubsForLevel(level));
  assert.equal(split.length, allGrammarHubs().length);
  assert.deepEqual(hubsForLevel(3).map((hub) => hub.id), ["ba", "bei"]);
});

test("the level in the URL falls back to HSK 1", () => {
  assert.equal(parseGrammarLevel("2"), 2);
  assert.equal(parseGrammarLevel("7"), 1);
  assert.equal(parseGrammarLevel(null), 1);
});

test("curated videos point at real grammar points, one each, with a stored title", () => {
  const seen = new Set<string>();
  for (const video of allGrammarVideos()) {
    assert.ok(getGrammarPoint(video.point), `unknown point ${video.point}`);
    assert.ok(!seen.has(video.point), `two videos for ${video.point}`);
    seen.add(video.point);
    assert.match(video.youtube, /^[\w-]{11}$/, video.point);
    assert.ok(video.lang === "es" || video.lang === "en", video.point);
    assert.ok(video.title && video.channel, `${video.youtube} needs scripts/check-videos.mjs --update`);
    assert.equal(videoUrl(video), `https://www.youtube.com/watch?v=${video.youtube}`);
  }
  assert.ok(seen.size >= 15);
  // Spanish first: English only where no good Spanish explanation was found.
  assert.ok(allGrammarVideos().filter((video) => video.lang === "es").length > allGrammarVideos().length * 0.75);
  assert.equal(videoFor("g25-2-6.3.4-1")?.lang, "es");
  assert.equal(videoFor("g25-1-1.1.1-1"), undefined);
});
