import { Rating } from "ts-fsrs";
import { allUnits, archivedUnits, trackById, wordsSeen } from "./content";
import { canonicalContentId } from "./content-ids";
import { dailyGoalProgress, localDay, localDayFromIso, type ProgressState } from "./progress-rules";

export const ACHIEVEMENT_CATEGORIES = ["course", "vocab", "habit", "reading", "practice", "writing", "listening"] as const;
type Category = (typeof ACHIEVEMENT_CATEGORIES)[number];

export type Achievement = {
  id: string;
  seal: string;
  category: Category;
  requirement: string;
  value: number;
  max: number;
  unlocked: boolean;
};

const units = allUnits();
const allCourseUnits = [...units, ...archivedUnits()];
const lessonIds = [...new Set(allCourseUnits.flatMap((unit) => unit.lessons.map((lesson) => lesson.id)))];
const talkIds = [...new Set(allCourseUnits.map((unit) => unit.teacherTalk.id))];
const hskUnits = [1, 2, 3].map((level) => trackById("hsk")?.levels.find((row) => row.hskLevel === level)?.units ?? []);
const everydayUnits = units.filter((unit) => unit.trackId === "everyday");

/**
 * Lessons marked done by the placement test. They open the course, but count words and units the
 * learner has not studied here, so milestones skip them (a placement must not unlock 13 badges at once).
 */
function placedLessons(state: ProgressState): Set<string> {
  const placedAt = new Set(state.xpEvents.filter(({ id }) => /^test(-replay)?:placement/.test(id)).map(({ at }) => at));
  // A unit test proves the unit, so its lessons count again.
  const tested = new Set(state.xpEvents.flatMap(({ id }) => /^test(?:-replay)?:unit-test:([^:]+)/.exec(id)?.[1] ?? []));
  const testedLessons = new Set(allCourseUnits.filter((unit) => tested.has(unit.id)).flatMap((unit) => unit.lessons.map((lesson) => lesson.id)));
  return new Set(Object.entries(state.passed)
    .filter(([id, row]) => row.ratio == null && placedAt.has(row.at) && !testedLessons.has(id))
    .map(([id]) => id));
}

function achievementProgress(state: ProgressState) {
  const placed = placedLessons(state);
  const completedUnits = new Set(units.filter((unit) => unit.lessons.every((lesson) => state.passed[lesson.id]) && !unit.lessons.every((lesson) => placed.has(lesson.id))).map((unit) => unit.id));
  const byCourse = (course: typeof units) => course.filter((unit) => completedUnits.has(unit.id)).length;
  const practice = state.reviews.filter((row) => row.source === "practice");
  const practised = new Set(practice.map(({ itemId }) => canonicalContentId(itemId)));
  const recalled = practice.filter(({ rating }) => rating === Rating.Hard || rating === Rating.Good || rating === Rating.Easy);
  const correctWords = (type: "write" | "listen") => new Set(
    recalled.filter(({ cardType }) => cardType === type).map(({ itemId }) => canonicalContentId(itemId)),
  ).size;

  return {
    // Keep the first-step milestone compatible with older saves and placement.
    "first-lesson": Object.keys(state.passed).filter((id) => id.includes("-l")).length,
    lessons: lessonIds.filter((id) => state.passed[id]?.ratio != null).length,
    units: completedUnits.size,
    hsk1: byCourse(hskUnits[0]),
    hsk2: byCourse(hskUnits[1]),
    hsk3: byCourse(hskUnits[2]),
    everyday: byCourse(everydayUnits),
    talks: talkIds.filter((id) => state.passed[id]?.ratio != null).length,
    checkpoints: new Set(state.xpEvents.filter(({ id }) => id.startsWith("test:unit-test:")).map(({ id }) => id)).size,
    // Words from placed lessons count once they have been practised.
    words: wordsSeen(state.seen.filter(({ id, nodeId }) => !nodeId || !placed.has(nodeId) || practised.has(canonicalContentId(id))).map(({ id }) => id)).length,
    streak: state.streak.longest,
    "study-days": new Set(state.streak.activeDays).size,
    readings: Object.keys(state.readings).length,
    reviews: practice.length,
    "practice-days": new Set(practice.map(({ at }) => localDayFromIso(at))).size,
    "write-cards": practice.filter(({ cardType }) => cardType === "write").length,
    "listen-cards": practice.filter(({ cardType }) => cardType === "listen").length,
    "write-words": correctWords("write"),
    "listen-words": correctWords("listen"),
  };
}

type Metric = keyof ReturnType<typeof achievementProgress>;
type Rule = { id: string; seal: string; metric: Metric; category: Category; max: number; requirement: string };

function milestones(category: Category, metric: Metric, seal: string, targets: ReadonlyArray<readonly [string, number, string?]>): Rule[] {
  return targets.map(([id, max, ownSeal]) => ({
    id,
    seal: ownSeal ?? seal,
    max,
    metric,
    category,
    requirement: `achievement.requirement.${metric}`,
  }));
}

function badge(category: Category, metric: Metric, id: string, seal: string, max = 1): Rule {
  return { id, seal, metric, category, max, requirement: `achievement.${id}Body` };
}

// Keep the original IDs so existing badges and dismissals travel with the learner.
const RULES: Rule[] = [
  badge("course", "first-lesson", "first-lesson", "始"),
  ...milestones("course", "lessons", "课", [["lessons-5", 5], ["lessons-15", 15], ["lessons-30", 30], ["lessons-60", 60], ["lessons-100", 100]]),
  badge("course", "units", "first-unit", "元"),
  ...milestones("course", "units", "路", [["units-3", 3], ["units-5", 5], ["units-10", 10], ["units-20", 20]]),
  ...milestones("course", "talks", "闻", [["talks-1", 1], ["talks-5", 5], ["talks-15", 15]]),
  ...milestones("course", "checkpoints", "关", [["checkpoints-1", 1], ["checkpoints-5", 5]]),
  badge("course", "hsk1", "hsk1", "成", hskUnits[0].length),
  badge("course", "hsk2", "hsk2", "进", hskUnits[1].length),
  badge("course", "hsk3", "hsk3", "达", hskUnits[2].length),
  badge("course", "everyday", "everyday-path", "行", everydayUnits.length),

  ...milestones("vocab", "words", "词", [
    ["words-10", 10, "字"], ["words-25", 25], ["words-50", 50], ["words-100", 100], ["words-150", 150, "学"],
    ["words-225", 225], ["words-300", 300], ["words-500", 500], ["words-750", 750],
  ]),

  ...milestones("habit", "streak", "日", [
    ["streak-2", 2], ["streak-3", 3, "三"], ["streak-7", 7, "周"], ["streak-14", 14],
    ["streak-21", 21], ["streak-30", 30, "月"], ["streak-60", 60],
  ]),
  ...milestones("habit", "study-days", "勤", [["study-days-10", 10], ["study-days-25", 25], ["study-days-50", 50], ["study-days-100", 100]]),

  badge("reading", "readings", "first-reading", "读"),
  ...milestones("reading", "readings", "书", [
    ["readings-3", 3], ["readings-5", 5], ["readings-10", 10], ["readings-20", 20], ["readings-40", 40], ["readings-75", 75],
  ]),

  ...milestones("practice", "reviews", "习", [
    ["reviews-10", 10], ["reviews-25", 25], ["reviews-50", 50], ["reviews-100", 100, "百"], ["reviews-250", 250], ["reviews-500", 500, "记"],
  ]),
  ...milestones("practice", "practice-days", "练", [["practice-days-3", 3], ["practice-days-10", 10], ["practice-days-25", 25]]),

  badge("writing", "write-cards", "writer-10", "写", 10),
  ...milestones("writing", "write-words", "笔", [["write-words-1", 1], ["write-words-5", 5], ["write-words-15", 15], ["write-words-30", 30]]),

  badge("listening", "listen-cards", "listener-20", "听", 20),
  ...milestones("listening", "listen-words", "耳", [["listen-words-1", 1], ["listen-words-5", 5], ["listen-words-15", 15], ["listen-words-30", 30]]),
];

export function achievements(state: ProgressState): Achievement[] {
  const progress = achievementProgress(state);
  return RULES.filter(({ max }) => max > 0).map(({ id, seal, category, requirement, metric, max }) => {
    const value = Math.min(max, progress[metric]);
    return { id, seal, category, requirement, value, max, unlocked: value >= max };
  });
}

/** Unlocked achievements the learner hasn't been shown yet. */
export function newAchievements(state: ProgressState, seenIds: readonly string[]): Achievement[] {
  const seen = new Set(seenIds);
  return achievements(state).filter((row) => row.unlocked && !seen.has(row.id));
}

export type Quest = { id: string; value: number; max: number; done: boolean };

type QuestRule = { id: string; max: number; value: (state: ProgressState, day: string) => number; when?: (state: ProgressState) => boolean };

function onDay(iso: string, day: string): boolean {
  return localDayFromIso(iso) === day;
}

const QUESTS: QuestRule[] = [
  { id: "lesson", max: 1, value: (state, day) => state.xpEvents.filter((event) => /^(lesson|lesson-replay):/.test(event.id) && onDay(event.at, day)).length },
  { id: "reviews", max: 10, value: (state, day) => state.reviews.filter((row) => row.source === "practice" && onDay(row.at, day)).length, when: (state) => state.cards.length > 0 },
  { id: "write", max: 3, value: (state, day) => state.reviews.filter((row) => row.cardType === "write" && onDay(row.at, day)).length, when: (state) => state.practice.cardTypes.write && state.cards.length > 0 },
  { id: "listen", max: 5, value: (state, day) => state.reviews.filter((row) => row.cardType === "listen" && onDay(row.at, day)).length, when: (state) => state.practice.cardTypes.listen && state.cards.length > 0 },
  { id: "read", max: 1, value: (state, day) => Object.values(state.readings).filter((at) => onDay(at, day)).length },
];

function dayNumber(day: string): number {
  return [...day].reduce((sum, char) => sum * 31 + char.charCodeAt(0), 7) >>> 0;
}

/**
 * Three quests a day: always the daily XP goal, plus two that rotate with the
 * date among the ones that make sense for this learner (no review quests
 * before they have cards, no writing quest with writing cards off).
 */
export function dailyQuests(state: ProgressState, now: Date | string = new Date()): Quest[] {
  const day = typeof now === "string" ? now : localDay(now);
  const today = dailyGoalProgress(state, day);
  // Capped like the quest bar: past the goal it simply reads done. The goal card says how much extra.
  const goal = { id: "goal", max: today.goal, value: Math.min(today.goal, today.done) };
  const pool = QUESTS.filter((rule) => !rule.when || rule.when(state));
  const start = dayNumber(day) % Math.max(1, pool.length);
  const picked = [pool[start], pool[(start + 1) % pool.length]].filter((rule, index, list): rule is QuestRule => !!rule && list.indexOf(rule) === index);
  const rows = [goal, ...picked.map((rule) => ({ id: rule.id, max: rule.max, value: Math.min(rule.max, rule.value(state, day)) }))];
  return rows.map((row) => ({ ...row, done: row.value >= row.max }));
}

/** Keep the default view compact even after many milestones have been earned. */
export function achievementsPreview(rows: readonly Achievement[], next = 2): Achievement[] {
  const closest = rows.filter((row) => !row.unlocked)
    .sort((a, b) => b.value / b.max - a.value / a.max || a.max - b.max)
    .slice(0, next);
  const unlocked = rows.filter((row) => row.unlocked).slice(-4);
  return rows.filter((row) => unlocked.includes(row) || closest.includes(row));
}
