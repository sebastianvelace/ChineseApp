"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { clearDeviceProgress, loadDeviceProgress, saveDeviceProgress } from "./device-store";
import { normalizeProgress, parseProgressExport, serializeProgress, type ImportProgressResult } from "./progress-schema";
import { queueOptions } from "./practice-options";
import { nextReviewAt, practiceQueue, type SeenStamp } from "./practice-queue";
import {
  addDays,
  answerCard as recordAnswer,
  dismissFreezeNotice,
  emptyProgress,
  localDay,
  passNode as recordPass,
  passUnits as recordUnits,
  markReadingDone,
  addWordToReview,
  setPracticeSettings,
  daysThatCount,
  dailyGoalProgress,
  type Locale,
  type PassKind,
  type Passed,
  type Profile,
  type ReaderPrefs,
  type ProgressState,
} from "./progress-rules";
import { showPinyinFor, showSentencePinyin, type PinyinMode } from "./pinyin-fade";
import { type PracticeSettings } from "./practice-settings";
import { type LessonRating, type SavedCard } from "./srs";
import type { Unit } from "./types";
import { type Grade } from "ts-fsrs";
import type { DailyGoal } from "./goal";

export type { Locale };

type ProgressApi = {
  ready: boolean;
  onboarded: boolean;
  locale: Locale;
  pinyin: boolean;
  pinyinMode: PinyinMode;
  setPinyinMode: (mode: PinyinMode) => void;
  /** Whether to show pinyin for this word under the current mode. */
  pinyinFor: (itemId?: string) => boolean;
  /** Whether a sentence with these words shows its pinyin line. */
  sentencePinyin: (itemIds: readonly string[]) => boolean;
  dailyGoal: DailyGoal;
  track: "hsk" | "everyday";
  practice: PracticeSettings;
  setPractice: (practice: PracticeSettings) => void;
  seen: Set<string>;
  seenItems: SeenStamp[];
  passed: Record<string, Passed>;
  xp: number;
  xpToday: number;
  /** Today's local date (YYYY-MM-DD), the same clock every goal and quest view reads. */
  today: string;
  streak: number;
  freezes: number;
  freezeNotice: boolean;
  streakBurst: number | null;
  cards: SavedCard[];
  reviewSchedule: { due: number; nextAt: number | null; now: number };
  activeDays: string[];
  weekDates: string[];
  completeOnboarding: (setup: { locale: Locale; track: "hsk" | "everyday"; dailyGoal: DailyGoal; profile: Profile }) => void;
  profile: Profile;
  setLocale: (locale: Locale) => void;
  setPinyin: (pinyin: boolean) => void;
  setGoal: (goal: DailyGoal) => void;
  setTrack: (track: "hsk" | "everyday") => void;
  saveError: boolean;
  dismissFreezeNotice: () => void;
  passNode: (nodeId: string, kind: PassKind, info?: { ratio: number; correct: number; itemIds: string[]; ratings?: LessonRating[] }) => void;
  /** Mark units as known after a unit test or the placement test. */
  passUnits: (units: Unit[], testId: string, ratings: LessonRating[], ratio?: number) => void;
  readings: Record<string, string>;
  markRead: (readingId: string) => void;
  reader: ReaderPrefs;
  setReader: (prefs: ReaderPrefs) => void;
  /** Add a word met while reading to Practice. */
  addToReview: (itemId: string, source: string) => void;
  /** The whole saved state, for derived views like achievements and quests. */
  state: ProgressState;
  markAchievementsSeen: (ids: string[]) => void;
  /** Replace progress wholesale, e.g. after merging with the cloud copy. */
  replaceState: (next: ProgressState) => void;
  answerCard: (card: SavedCard, rating: Grade, review: { id: string; sessionId: string }) => void;
  exportProgress: () => string;
  importProgress: (raw: string) => ImportProgressResult;
  resetProgress: () => Promise<boolean>;
};

const ProgressContext = createContext<ProgressApi | null>(null);

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<ProgressState | null>(null);
  const [now, setNow] = useState(0);
  const [persist, setPersist] = useState(false);
  const [saveError, setSaveError] = useState(false);
  const replaceState = useCallback((next: ProgressState) => setData(normalizeProgress(next)), []);

  useEffect(() => {
    const syncClock = () => setNow(Date.now());
    syncClock();
    document.addEventListener("visibilitychange", syncClock);
    const timer = window.setInterval(syncClock, 60_000);
    let cancelled = false;
    loadDeviceProgress<ProgressState>()
      .then((loaded) => {
        if (cancelled) return;
        if (!loaded.ok) {
          setPersist(false);
          setSaveError(true);
          setData(emptyProgress());
          return;
        }
        try {
          setPersist(true);
          setData(normalizeProgress(loaded.data));
        } catch {
          setPersist(false);
          setSaveError(true);
          setData(emptyProgress());
        }
      })
      .catch(() => {
        if (!cancelled) {
          setPersist(false);
          setSaveError(true);
          setData(emptyProgress());
        }
      });
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", syncClock);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (!data || !persist) return;
    void saveDeviceProgress(data).then((ok) => setSaveError(!ok));
  }, [data, persist]);

  const api = useMemo<ProgressApi>(() => {
    const current = data ?? emptyProgress();
    const at = new Date(now);
    const day = now ? localDay(at) : "1970-01-01";
    const seenItems = current.seen.map(({ id, at }) => ({ id, at }));
    const seen = new Set(seenItems.map(({ id }) => id));
    const options = queueOptions(current.practice);
    const reviewSchedule = {
      due: data ? practiceQueue(current.cards, seenItems, at, { ...options, sessionSize: Infinity }).length : 0,
      nextAt: data ? nextReviewAt(current.cards, seenItems, at, options) : null,
      now,
    };
    const xp = current.xpEvents.reduce((sum, event) => sum + event.amount, 0);
    const xpToday = dailyGoalProgress(current, day).done;
    const activeDays = daysThatCount(current);
    const weekDates = [6, 5, 4, 3, 2, 1, 0].map((offset) => addDays(day, -offset));
    return {
      ready: data !== null,
      onboarded: current.onboarded,
      locale: current.locale,
      pinyin: current.pinyinMode !== "never",
      pinyinMode: current.pinyinMode,
      setPinyinMode: (pinyinMode) => setData((prev) => ({ ...normalizeProgress(prev), pinyinMode, pinyin: pinyinMode !== "never" })),
      pinyinFor: (itemId) => showPinyinFor(current.pinyinMode, current.cards, itemId),
      sentencePinyin: (itemIds) => showSentencePinyin(current.pinyinMode, current.cards, itemIds),
      dailyGoal: current.dailyGoal,
      track: current.track,
      practice: current.practice,
      setPractice: (practice) => setData((prev) => setPracticeSettings(normalizeProgress(prev), practice)),
      seen,
      seenItems,
      passed: current.passed,
      xp,
      xpToday,
      today: day,
      streak: current.streak.current,
      freezes: current.streak.freezes,
      freezeNotice: current.streak.freezeNotice === day,
      streakBurst: current.streakBurst,
      saveError,
      cards: current.cards,
      reviewSchedule,
      activeDays,
      weekDates,
      completeOnboarding: (setup) => setData((prev) => ({ ...normalizeProgress(prev), onboarded: true, ...setup })),
      profile: current.profile,
      setLocale: (locale) => setData((prev) => ({ ...normalizeProgress(prev), locale })),
      setPinyin: (pinyin) => setData((prev) => ({ ...normalizeProgress(prev), pinyin, pinyinMode: pinyin ? "auto" : "never" })),
      setGoal: (dailyGoal) => setData((prev) => ({ ...normalizeProgress(prev), dailyGoal })),
      setTrack: (track) => setData((prev) => ({ ...normalizeProgress(prev), track })),
      dismissFreezeNotice: () => setData((prev) => dismissFreezeNotice(normalizeProgress(prev))),
      passNode: (nodeId, kind, info) => setData((prev) => recordPass(normalizeProgress(prev), nodeId, kind, info, new Date())),
      passUnits: (units, testId, ratings, ratio) => setData((prev) => recordUnits(normalizeProgress(prev), units, testId, ratings, new Date(), ratio)),
      readings: current.readings,
      markRead: (readingId) => setData((prev) => markReadingDone(normalizeProgress(prev), readingId, new Date())),
      reader: current.reader,
      setReader: (reader) => setData((prev) => ({ ...normalizeProgress(prev), reader })),
      addToReview: (itemId, source) => setData((prev) => addWordToReview(normalizeProgress(prev), itemId, source, new Date())),
      state: current,
      replaceState,
      markAchievementsSeen: (ids) => setData((prev) => {
        const base = normalizeProgress(prev);
        return { ...base, achievementsSeen: [...new Set([...base.achievementsSeen, ...ids])] };
      }),
      answerCard: (card, rating, review) => setData((prev) => recordAnswer(normalizeProgress(prev), card, rating, review, new Date())),
      exportProgress: () => serializeProgress(current),
      importProgress: (raw) => {
        const result = parseProgressExport(raw);
        if (result.ok) {
          setData(result.data);
          setPersist(true);
          setSaveError(false);
        }
        return result;
      },
      resetProgress: async () => {
        const cleared = await clearDeviceProgress();
        if (!cleared) {
          setSaveError(true);
          return false;
        }
        setData(emptyProgress());
        setPersist(true);
        setSaveError(false);
        return true;
      },
    };
  }, [data, now, replaceState, saveError]);

  return <ProgressContext.Provider value={api}>{children}</ProgressContext.Provider>;
}

export function useProgress(): ProgressApi {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error("useProgress outside provider");
  return ctx;
}
