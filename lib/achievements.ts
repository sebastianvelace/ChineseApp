import { allUnits, keepsCards, trackById } from "./content";
import { dailyGoalProgress, localDay, localDayFromIso, type ProgressState } from "./progress-rules";

/** `seal` is the hanzi stamped on the badge. */
export type Achievement = { id: string; seal: string; value: number; max: number; unlocked: boolean };

type Rule = { id: string; seal: string; max: number; value: (state: ProgressState) => number };

function wordsKnown(state: ProgressState): number {
  return state.seen.filter((row) => keepsCards(row.id)).length;
}

function unitsDone(state: ProgressState, trackId?: string): number {
  return allUnits().filter((unit) => (!trackId || unit.trackId === trackId) && unit.lessons.every((lesson) => state.passed[lesson.id])).length;
}

const HSK1_UNITS = trackById("hsk")?.levels.find((level) => level.hskLevel === 1)?.units ?? [];

function hsk1UnitsDone(state: ProgressState): number {
  return HSK1_UNITS.filter((unit) => unit.lessons.every((lesson) => state.passed[lesson.id])).length;
}

function practiceCount(state: ProgressState, cardType?: string): number {
  return state.reviews.filter((row) => row.source === "practice" && (!cardType || row.cardType === cardType)).length;
}

/** Milestones, ordered roughly by when a learner reaches them. */
const RULES: Rule[] = [
  { id: "first-lesson", seal: "始", max: 1, value: (state) => Object.keys(state.passed).filter((id) => id.includes("-l")).length },
  { id: "words-10", seal: "字", max: 10, value: wordsKnown },
  { id: "streak-3", seal: "三", max: 3, value: (state) => state.streak.longest },
  { id: "first-unit", seal: "元", max: 1, value: (state) => unitsDone(state) },
  { id: "first-reading", seal: "读", max: 1, value: (state) => Object.keys(state.readings).length },
  { id: "reviews-100", seal: "百", max: 100, value: (state) => practiceCount(state) },
  { id: "writer-10", seal: "写", max: 10, value: (state) => practiceCount(state, "write") },
  { id: "listener-20", seal: "听", max: 20, value: (state) => practiceCount(state, "listen") },
  { id: "words-50", seal: "词", max: 50, value: wordsKnown },
  { id: "streak-7", seal: "周", max: 7, value: (state) => state.streak.longest },
  { id: "units-5", seal: "路", max: 5, value: (state) => unitsDone(state) },
  { id: "readings-5", seal: "书", max: 5, value: (state) => Object.keys(state.readings).length },
  { id: "reviews-500", seal: "记", max: 500, value: (state) => practiceCount(state) },
  { id: "streak-30", seal: "月", max: 30, value: (state) => state.streak.longest },
  { id: "words-150", seal: "学", max: 150, value: wordsKnown },
  { id: "hsk1", seal: "成", max: HSK1_UNITS.length, value: hsk1UnitsDone },
];

export function achievements(state: ProgressState): Achievement[] {
  return RULES.map((rule) => {
    const value = Math.min(rule.max, rule.value(state));
    return { id: rule.id, seal: rule.seal, value, max: rule.max, unlocked: value >= rule.max };
  });
}

/** Unlocked achievements the learner hasn't been shown yet. */
export function newAchievements(state: ProgressState, seenIds: readonly string[]): Achievement[] {
  return achievements(state).filter((row) => row.unlocked && !seenIds.includes(row.id));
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

/**
 * The short list Me shows before "See all": every earned badge, then the locked ones closest to done.
 * Keeps the order of the full list so badges do not jump when it opens.
 */
export function achievementsPreview(rows: readonly Achievement[], next = 2): Achievement[] {
  const closest = rows
    .filter((row) => !row.unlocked)
    .sort((a, b) => b.value / b.max - a.value / a.max)
    .slice(0, next);
  return rows.filter((row) => row.unlocked || closest.includes(row));
}
