import { keepsCards } from "./content";
import { completionEvent, completionXp, XP } from "./xp";
import { DEFAULT_DAILY_GOAL, type DailyGoal } from "./goal";
import { deferExtraNewCards } from "./practice-queue";
import { defaultPracticeSettings, type PracticeSettings } from "./practice-settings";
import type { PinyinMode } from "./pinyin-fade";
import { applyLessonRatings, cardKey, freshCard, rateCard, type CardType, type LessonRating, type SavedCard } from "./srs";
import type { Grade } from "ts-fsrs";

export type Locale = "en" | "es";
export type Motive = "travel" | "work" | "hsk" | "culture";
export type StartLevel = "new" | "some" | "hsk1" | "hsk2";
/** Answers from onboarding, used to suggest a path and a starting point. */
export type Profile = { motive: Motive | null; level: StartLevel | null };
/** Reader display choices, kept with progress so they follow an export. */
export type ReaderPrefs = { pinyin: boolean; traditional: boolean; spaces: boolean; size: number; speed: number };
export const READER_SIZES = [22, 26, 30, 36, 42] as const;
export const READER_SPEEDS = [0.5, 0.75, 1, 1.25, 1.5] as const;
export function defaultReaderPrefs(): ReaderPrefs {
  return { pinyin: true, traditional: false, spaces: false, size: 1, speed: 0.75 };
}
export const PROGRESS_SCHEMA_VERSION = 3;
/** Revision 2 reordered HSK 1, and revision 3 introduced the independent Everyday route. */
export const CURRICULUM_REVISION = 3;
export type XpEvent = { id: string; amount: number; at: string };
export type Passed = { ratio: number | null; at: string };
export type ReviewRow = { id: string; itemId: string; cardType: CardType; rating: number; at: string; source: "lesson" | "review" | "practice" };
export type Streak = { current: number; longest: number; lastActive: string | null; freezes: number; granted: number[]; freezeNotice: string | null; activeDays: string[] };

export type ProgressState = {
  schemaVersion: number;
  curriculumRev: number;
  onboarded: boolean;
  locale: Locale;
  /** Kept for old saves and exports: true unless pinyinMode is "never". */
  pinyin: boolean;
  pinyinMode: PinyinMode;
  dailyGoal: DailyGoal;
  track: "hsk" | "everyday";
  practice: PracticeSettings;
  profile: Profile;
  /** Reading id → when it was first finished. */
  readings: Record<string, string>;
  reader: ReaderPrefs;
  /** Achievement ids already celebrated. */
  achievementsSeen: string[];
  seen: { id: string; at: string; nodeId: string }[];
  passed: Record<string, Passed>;
  xpEvents: XpEvent[];
  cards: SavedCard[];
  reviews: ReviewRow[];
  streak: Streak;
  streakBurst: number | null;
};

export type PassKind = "lesson" | "review" | "talk" | "mock";

export function localDay(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function localDayFromIso(iso: string): string {
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso.slice(0, 10);
  return localDay(parsed);
}

export function addDays(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(y ?? 1970, (m ?? 1) - 1, d ?? 1);
  date.setDate(date.getDate() + days);
  return localDay(date);
}

export function emptyProgress(): ProgressState {
  return {
    schemaVersion: PROGRESS_SCHEMA_VERSION,
    curriculumRev: CURRICULUM_REVISION,
    onboarded: false,
    locale: "en",
    pinyin: true,
    pinyinMode: "auto",
    dailyGoal: DEFAULT_DAILY_GOAL,
    track: "hsk",
    practice: defaultPracticeSettings(),
    profile: { motive: null, level: null },
    readings: {},
    reader: defaultReaderPrefs(),
    achievementsSeen: [],
    seen: [],
    passed: {},
    xpEvents: [],
    cards: [],
    reviews: [],
    streak: { current: 0, longest: 0, lastActive: null, freezes: 0, granted: [], freezeNotice: null, activeDays: [] },
    streakBurst: null,
  };
}

/** The one source for "today's goal": XP earned on a local day against the learner's goal. */
export function dailyGoalProgress(state: Pick<ProgressState, "xpEvents" | "dailyGoal">, day: string): { done: number; goal: number } {
  return { done: xpOnDay(state.xpEvents, day), goal: state.dailyGoal };
}

export function xpOnDay(events: XpEvent[], day: string): number {
  return events.filter((event) => localDayFromIso(event.at) === day).reduce((sum, event) => sum + event.amount, 0);
}

function rememberDay(streak: Streak, day: string): string[] {
  return streak.activeDays.includes(day) ? streak.activeDays : [...streak.activeDays, day];
}

function bumpStreak(streak: Streak, day: string): Streak {
  if (streak.lastActive === day) return { ...streak, activeDays: rememberDay(streak, day) };
  let current = 1;
  let freezes = streak.freezes;
  let freezeNotice = streak.freezeNotice;
  if (streak.lastActive === null) current = 1;
  else if (streak.lastActive === addDays(day, -1)) current = streak.current + 1;
  else if (streak.lastActive === addDays(day, -2) && freezes > 0) {
    freezes -= 1;
    current = streak.current + 1;
    freezeNotice = day;
  }
  const granted = [...streak.granted];
  for (const mark of [7, 14, 30]) {
    if (current >= mark && !granted.includes(mark) && freezes < 2) {
      freezes += 1;
      granted.push(mark);
    }
  }
  return { current, longest: Math.max(streak.longest, current), lastActive: day, freezes, granted, freezeNotice, activeDays: rememberDay(streak, day) };
}

/** A day counts after a lesson, review, or talk, or once that day's XP reaches the goal. */
export function daysThatCount(state: ProgressState): string[] {
  const days = new Set(state.streak.activeDays);
  const xpByDay = new Map<string, number>();
  for (const event of state.xpEvents) {
    const day = localDayFromIso(event.at);
    xpByDay.set(day, (xpByDay.get(day) ?? 0) + event.amount);
    if (/^(lesson|review|talk)(-replay)?:/.test(event.id)) days.add(day);
  }
  for (const [day, xp] of xpByDay) {
    if (xp >= state.dailyGoal) days.add(day);
  }
  return [...days].sort();
}

function ensureCards(cards: SavedCard[], itemIds: string[], day: string, now: Date): SavedCard[] {
  const next = [...cards];
  const have = new Set(next.map(cardKey));
  for (const itemId of itemIds) {
    for (const cardType of ["meaning", "pinyin", "hanzi"] as CardType[]) {
      const key = `${itemId}:${cardType}`;
      if (have.has(key)) continue;
      next.push(freshCard(itemId, cardType, day, now));
      have.add(key);
    }
  }
  return next;
}

function lessonReviewRows(nodeId: string, ratings: LessonRating[], at: string, existing: ReviewRow[], source: "lesson" | "review" = "lesson"): ReviewRow[] {
  const have = new Set(existing.map((row) => row.id));
  const added: ReviewRow[] = [];
  ratings.forEach((rating, index) => {
    for (const cardType of ["meaning", "pinyin", "hanzi"] as CardType[]) {
      const id = `${source}:${nodeId}:${index}:${rating.itemId}:${cardType}`;
      if (have.has(id)) continue;
      added.push({ id, itemId: rating.itemId, cardType, rating: rating.rating, at, source });
      have.add(id);
    }
  });
  return added;
}

export function passNode(
  state: ProgressState,
  nodeId: string,
  kind: PassKind,
  info: { ratio: number; correct: number; itemIds: string[]; ratings?: LessonRating[] } | undefined,
  now: Date,
): ProgressState {
  const dayNow = localDay(now);
  const already = state.passed[nodeId];
  const amount = completionXp(state.xpEvents, kind, nodeId, dayNow, { correct: info?.correct, ratio: info?.ratio });
  const xpEvents = [...state.xpEvents, completionEvent(state.xpEvents, kind, nodeId, now, amount)];
  const passed = kind === "mock" && (info?.ratio ?? 0) < 0.6
    ? state.passed
    : { ...state.passed, [nodeId]: { ratio: kind === "mock" ? Math.max(already?.ratio ?? 0, info?.ratio ?? 1) : info?.ratio ?? 1, at: already?.at ?? now.toISOString() } };
  const seen = [...state.seen];
  const seenIds = new Set(seen.map((row) => row.id));
  for (const id of info?.itemIds ?? []) {
    if (!seenIds.has(id)) {
      seen.push({ id, at: now.toISOString(), nodeId });
      seenIds.add(id);
    }
  }
  let cards = state.cards;
  let reviews = state.reviews;
  if (kind === "lesson" && info) {
    cards = ensureCards(cards, info.itemIds.filter((id) => keepsCards(id)), dayNow, now);
    const rated = new Set(cards.map((card) => card.itemId));
    const ratings = (info.ratings ?? []).filter((row) => rated.has(row.itemId));
    if (!already && ratings.length) {
      cards = applyLessonRatings(cards, ratings, state.practice.retention);
      reviews = [...reviews, ...lessonReviewRows(nodeId, ratings, now.toISOString(), reviews)];
    }
    cards = deferExtraNewCards(cards, seen, dayNow, state.practice.newPerDay);
  }
  if (kind === "review" && info && !already) {
    const rated = new Set(cards.map((card) => card.itemId));
    const ratings = (info.ratings ?? []).filter((row) => rated.has(row.itemId));
    if (ratings.length) {
      cards = applyLessonRatings(cards, ratings, state.practice.retention);
      reviews = [...reviews, ...lessonReviewRows(nodeId, ratings, now.toISOString(), reviews, "review")];
    }
  }
  if (kind === "mock" && info?.ratings?.length) {
    cards = ensureCards(cards, info.ratings.map((row) => row.itemId).filter((id) => keepsCards(id)), dayNow, now);
    const rated = new Set(cards.map((card) => card.itemId));
    const ratings = info.ratings.filter((row) => rated.has(row.itemId));
    if (ratings.length) cards = applyLessonRatings(cards, ratings, state.practice.retention);
  }
  const streak = bumpStreak(state.streak, dayNow);
  const streakBurst = streak.lastActive === dayNow && state.streak.lastActive !== dayNow ? streak.current : null;
  return { ...state, xpEvents, passed, seen, cards, reviews, streak, streakBurst };
}

/**
 * Mark whole units as known after a unit test or the placement test.
 * Lessons, the culture note and the review count as passed; the words enter
 * Practice with the answers from the test. One small XP event, not lesson XP,
 * so skipping does not inflate levels.
 */
export function passUnits(
  state: ProgressState,
  units: readonly { lessons: readonly { id: string; targetWordIds: string[]; supportTargetIds: string[] }[]; teacherTalk: { id: string }; review: { id: string } }[],
  testId: string,
  ratings: LessonRating[],
  now: Date,
  ratio = 0,
): ProgressState {
  if (units.length === 0) return state;
  const dayNow = localDay(now);
  const at = now.toISOString();
  const passed = { ...state.passed };
  const seen = [...state.seen];
  const seenIds = new Set(seen.map((row) => row.id));
  let cards = state.cards;
  for (const unit of units) {
    for (const lesson of unit.lessons) {
      if (!passed[lesson.id]) passed[lesson.id] = { ratio: null, at };
      const ids = [...lesson.targetWordIds, ...lesson.supportTargetIds];
      for (const id of ids) {
        if (!seenIds.has(id)) {
          seen.push({ id, at, nodeId: lesson.id });
          seenIds.add(id);
        }
      }
      cards = ensureCards(cards, ids.filter((id) => keepsCards(id)), dayNow, now);
    }
    for (const id of [unit.teacherTalk.id, unit.review.id]) {
      if (!passed[id]) passed[id] = { ratio: null, at };
    }
  }
  const rated = new Set(cards.map((card) => card.itemId));
  const usable = ratings.filter((row) => rated.has(row.itemId));
  let reviews = state.reviews;
  if (usable.length) {
    cards = applyLessonRatings(cards, usable, state.practice.retention);
    reviews = [...reviews, ...lessonReviewRows(testId, usable, at, reviews, "review")];
  }
  cards = deferExtraNewCards(cards, seen, dayNow, state.practice.newPerDay);
  const amount = completionXp(state.xpEvents, "test", testId, dayNow, { ratio });
  const xpEvents = [...state.xpEvents, completionEvent(state.xpEvents, "test", testId, now, amount)];
  const streak = bumpStreak(state.streak, dayNow);
  return { ...state, passed, seen, cards, reviews, xpEvents, streak };
}

/** Reading finished: remember it and count the day as active. */
export function markReadingDone(state: ProgressState, readingId: string, now: Date): ProgressState {
  const amount = completionXp(state.xpEvents, "reading", readingId, localDay(now), {});
  const xpEvents = [...state.xpEvents, completionEvent(state.xpEvents, "reading", readingId, now, amount)];
  const readings = state.readings[readingId] ? state.readings : { ...state.readings, [readingId]: now.toISOString() };
  return { ...state, readings, xpEvents, streak: bumpStreak(state.streak, localDay(now)) };
}

/** "Add to my review" from the reader: the word joins Practice like a lesson word. */
export function addWordToReview(state: ProgressState, itemId: string, source: string, now: Date): ProgressState {
  if (!keepsCards(itemId) || state.seen.some((row) => row.id === itemId)) return state;
  const seen = [...state.seen, { id: itemId, at: now.toISOString(), nodeId: source }];
  const cards = deferExtraNewCards(ensureCards(state.cards, [itemId], localDay(now), now), seen, localDay(now), state.practice.newPerDay);
  return { ...state, seen, cards };
}

export function answerCard(
  state: ProgressState,
  card: SavedCard,
  rating: Grade,
  review: { id: string; sessionId: string },
  now: Date,
): ProgressState {
  if (state.reviews.some((row) => row.id === review.id)) return state;
  const dayNow = localDay(now);
  const nextCard = rateCard(card, rating, now, state.practice.retention);
  const key = cardKey(card);
  // Listen and write cards are created on first answer, so they may not be stored yet.
  const cards = state.cards.some((saved) => cardKey(saved) === key)
    ? state.cards.map((saved) => (cardKey(saved) === key ? nextCard : saved))
    : [...state.cards, nextCard];
  const sessionCount = state.xpEvents.filter((event) => event.id.startsWith(`practice:${review.sessionId}:`)).length;
  const xpEvents =
    sessionCount >= 20 ? state.xpEvents : [...state.xpEvents, { id: `practice:${review.sessionId}:${review.id}`, amount: XP.practiceCard, at: now.toISOString() }];
  const streak = xpOnDay(xpEvents, dayNow) >= state.dailyGoal ? bumpStreak(state.streak, dayNow) : state.streak;
  return {
    ...state,
    cards,
    xpEvents,
    streak,
    reviews: [...state.reviews, { id: review.id, itemId: card.itemId, cardType: card.cardType, rating, at: now.toISOString(), source: "practice" }],
  };
}

export function setPracticeSettings(state: ProgressState, practice: PracticeSettings): ProgressState {
  return { ...state, practice };
}

export function dismissFreezeNotice(state: ProgressState): ProgressState {
  return { ...state, streak: { ...state.streak, freezeNotice: null } };
}
