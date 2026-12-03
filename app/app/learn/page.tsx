"use client";

import { Check, ChevronRight, CloudUpload, Flame, GraduationCap, Lock, X } from "lucide-react";
import Link from "next/link";
import { AchievementBanner, DailyQuests } from "@/components/Goals";
import { ProgressBar } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { useState, useSyncExternalStore } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { OfflineLesson } from "@/components/OfflineLesson";
import { mockExams } from "@/lib/exam";
import { allOralExams } from "@/lib/oral";
import { trackById } from "@/lib/content";
import { dailyCultureFact } from "@/lib/culture";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { canOpenOffline } from "@/lib/saved-here";
import { openOffline } from "@/lib/warm-shell";
import { activeHskLevelFor, resumeTarget, unitLockReason, unitState, unitUnlocked } from "@/lib/unlock";
import { wordCounts } from "@/lib/word-counts";
import { GoalLine } from "@/components/GoalCard";
import { HskRings } from "@/components/HskRing";
import { WeakWordsCard } from "@/components/WeakWordsCard";

export default function LearnPage() {
  const account = useAccount();
  const { ready, track, setTrack, streak, xpToday, dailyGoal, locale, passed, freezeNotice, dismissFreezeNotice, seenItems, reviewSchedule: { due } } = useProgress();
  const t = useT();
  const [blocked, setBlocked] = useState(false);
  const [pickedLevel, setPickedLevel] = useState<1 | 2 | 3 | null>(null);
  const banner = useSyncExternalStore(subscribeBanner, getBannerSnapshot, getBannerServerSnapshot);
  if (!ready) return <LoadingRows />;
  if (blocked) return <OfflineLesson onBack={() => setBlocked(false)} />;
  const trackData = trackById(track);
  const units = trackData?.levels.flatMap((level) => level.units) ?? [];
  const hskLevels = trackById("hsk")?.levels ?? [];
  const hsk1Units = hskLevels.find((level) => (level.hskLevel ?? 1) === 1)?.units ?? [];
  const hsk2Units = hskLevels.find((level) => level.hskLevel === 2)?.units ?? [];
  const hsk3Units = hskLevels.find((level) => level.hskLevel === 3)?.units ?? [];
  const hsk2Unlocked = hsk2Units[0] ? unitUnlocked(hsk2Units[0], passed) : false;
  const hsk3Unlocked = hsk3Units[0] ? unitUnlocked(hsk3Units[0], passed) : false;
  const activeHskLevel = activeHskLevelFor(passed, pickedLevel);
  const availableHskLevels = ([1, 2, 3] as const).filter((lvl) =>
    lvl === 1 ? hsk1Units.length > 0 : lvl === 2 ? hsk2Units.length > 0 : hsk3Units.length > 0,
  );
  const visibleUnits = track === "hsk"
    ? (activeHskLevel === 3 ? hsk3Units : activeHskLevel === 2 ? hsk2Units : hsk1Units)
    : units;
  const mocks = track === "hsk" ? mockExams(activeHskLevel) : [];
  const orals = track === "hsk" && activeHskLevel === 3 ? allOralExams() : [];
  const next = resumeTarget(units, passed);
  const firstTime = Object.keys(passed).length === 0;
  const cultureFact = dailyCultureFact();
  const counts = wordCounts({ seen: seenItems, passed }, units);
  const nextLabel = next ? next.kind === "lesson" ? t("unit.lesson", { order: next.order ?? 1 }) : next.kind === "talk" ? t("unit.talk") : t("unit.review") : "";
  return (
    <main className="px-5 py-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="font-[family-name:var(--font-hanzi)] text-3xl">汉路</h1>
        <div className="flex items-center gap-3">
          <p className="text-sm font-semibold text-muted">
            {streak > 0 ? <span className="inline-flex items-center gap-1"><Flame size={16} className="text-primary" aria-hidden /> {streak}</span> : null} <GoalLine />
          </p>
          {account.status === "guest" ? (
            <Link href="/app/login" className="pressable inline-flex min-h-10 items-center gap-1.5 rounded-full bg-secondary-soft px-3 text-sm font-semibold text-secondary-strong">
              <CloudUpload size={16} aria-hidden /> {t("login.save")}
            </Link>
          ) : null}
        </div>
      </header>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="progress-fill h-full rounded-full bg-secondary" style={{ width: `${Math.min(100, dailyGoal ? (xpToday / dailyGoal) * 100 : 0)}%` }} />
      </div>
      {freezeNotice ? (
        <button type="button" className="mt-3 w-full rounded-2xl bg-surface px-4 py-3 text-left text-sm font-semibold" onClick={dismissFreezeNotice}>
          {t("streak.freezeUsed")}
        </button>
      ) : null}
      {banner ? (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-surface px-4 py-3 text-sm text-muted">
          <p className="flex-1">{t("local.banner")}</p>
          <button
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            aria-label={t("sheet.close")}
            onClick={() => {
              sessionStorage.setItem("hanlu-local-banner", "off");
              window.dispatchEvent(new Event("hanlu-local-banner"));
            }}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      ) : null}
      <AchievementBanner />
      <section className="animate-enter mt-4 rounded-3xl bg-hero p-5 text-white shadow-raised" aria-labelledby="today-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A9BBF5]">{t(firstTime ? "today.startKicker" : "today.kicker")}</p>
        <h2 id="today-title" className="mt-2 text-2xl font-bold">{t(firstTime ? "today.startTitle" : "today.title")}</h2>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-white/85">
          <span><GoalLine /></span>
          <span>{t("today.words", { count: counts.seen })}</span>
        </div>
        {due ? (
          <Link href="/app/practice/session" onClick={(event) => openOffline(event, "/app/practice/session")} className="mt-4 flex min-h-12 items-center justify-between pressable rounded-2xl bg-secondary px-4 py-3 font-bold text-on-accent">
            <span>{t("today.review")}</span>
            <span className="text-sm">{t("today.reviewCount", { count: due })}</span>
          </Link>
        ) : next ? (
          <Link
            href={next.href}
            className="pressable mt-4 block rounded-2xl bg-secondary px-4 py-3"
            onClick={(event) => {
              const id = next.href.split("/").filter(Boolean).pop() ?? "";
              if (!canOpenOffline(id)) {
                event.preventDefault();
                setBlocked(true);
                return;
              }
              openOffline(event, next.href);
            }}
          >
            <span className="text-sm font-semibold text-on-accent/90">{t(firstTime ? "today.start" : "today.keepGoing")}</span>
            <span className="mt-1 block text-lg font-bold text-on-accent">{nextLabel}</span>
            {next.hanzi ? <span className="mt-1 block font-[family-name:var(--font-hanzi)] text-[22px] font-medium text-on-accent">{next.hanzi}</span> : null}
          </Link>
        ) : null}
      </section>
      <div className="mt-4 grid grid-cols-2 gap-2" role="group" aria-label={t("track.choose")}>
        <button type="button" aria-pressed={track === "hsk"} className={`min-h-11 rounded-full border font-semibold ${track === "hsk" ? "border-secondary bg-secondary text-on-accent" : "border-line bg-surface"}`} onClick={() => setTrack("hsk")}>
          {t("track.hsk")}
        </button>
        <button type="button" aria-pressed={track === "everyday"} className={`min-h-11 rounded-full border font-semibold ${track === "everyday" ? "border-secondary bg-secondary text-on-accent" : "border-line bg-surface"}`} onClick={() => setTrack("everyday")}>
          {t("track.everyday")}
        </button>
      </div>
      {trackById(track)?.description ? <p className="mt-2 px-1 text-sm text-muted">{trackById(track)?.description?.[locale]}</p> : null}
      {track === "hsk" && availableHskLevels.length > 1 ? (
        <div className={`mt-3 grid gap-2 ${availableHskLevels.length === 3 ? "grid-cols-3" : "grid-cols-2"}`} role="group" aria-label={t("hsk.chooseLevel")}>
          {availableHskLevels.map((level) => (
            <button
              key={level}
              type="button"
              aria-pressed={activeHskLevel === level}
              className={`min-h-10 rounded-full border text-sm font-semibold ${activeHskLevel === level ? "border-secondary bg-secondary-soft text-secondary-strong" : "border-line bg-surface text-muted"}`}
              onClick={() => setPickedLevel(level)}
            >
              {t("hsk.levelTab", { level })}
            </button>
          ))}
        </div>
      ) : null}
      {track === "hsk" && activeHskLevel === 2 && !hsk2Unlocked ? (
        <section className="mt-4 rounded-2xl border-2 border-dashed border-secondary/40 bg-surface p-4" data-hsk2-softlock>
          <p className="flex items-center gap-2 font-semibold"><Lock size={16} className="shrink-0 text-secondary" aria-hidden /> {t("hsk2.softLockTitle")}</p>
          <p className="mt-1 text-sm text-muted">{t("hsk2.softLockBody")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/app/placement?level=2" onClick={(event) => openOffline(event, "/app/placement?level=2")} className="btn-primary inline-flex">
              {t("hsk2.softLockCta")}
            </Link>
            <button type="button" className="btn-ghost" onClick={() => setPickedLevel(1)}>
              {t("hsk2.backToHsk1")}
            </button>
          </div>
        </section>
      ) : null}
      {track === "hsk" && activeHskLevel === 3 && !hsk3Unlocked ? (
        <section className="mt-4 rounded-2xl border-2 border-dashed border-secondary/40 bg-surface p-4" data-hsk3-softlock>
          <p className="flex items-center gap-2 font-semibold"><Lock size={16} className="shrink-0 text-secondary" aria-hidden /> {t("hsk3.softLockTitle")}</p>
          <p className="mt-1 text-sm text-muted">{t("hsk3.softLockBody")}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <Link href="/app/placement?level=3" onClick={(event) => openOffline(event, "/app/placement?level=3")} className="btn-primary inline-flex">
              {t("hsk3.softLockCta")}
            </Link>
            <button type="button" className="btn-ghost" onClick={() => setPickedLevel(2)}>
              {t("hsk3.backToHsk2")}
            </button>
          </div>
        </section>
      ) : null}
      {track === "hsk" && (mocks.length || orals.length) ? (
        <section className="mt-4 rounded-2xl border border-line bg-surface p-4 shadow-card">
          <h2 className="font-semibold">{activeHskLevel === 1 ? t("exam.mocks") : t("exam.mocksLevel", { level: activeHskLevel })}</h2>
          <div className="mt-2 flex flex-wrap gap-2">
            {mocks.map((exam) => <Link key={exam.id} href={`/app/exam/${exam.id}`} className="btn-ghost inline-flex">{exam.title[locale]}</Link>)}
            {orals.map((oral) => <Link key={oral.id} href={`/app/oral/${oral.id}`} className="btn-ghost inline-flex">{oral.title[locale]}</Link>)}
          </div>
        </section>
      ) : null}
      {counts.skippableLessons > 0 ? (
        <p className="mt-3 rounded-2xl bg-secondary-soft px-4 py-3 text-sm text-secondary-strong" data-skippable>
          {t("learn.skippable", { count: counts.skippableLessons })}
        </p>
      ) : null}
      {firstTime ? (
        <Link href="/app/placement" onClick={(event) => openOffline(event, "/app/placement")} className="pressable mt-3 flex items-center gap-3 rounded-2xl border-2 border-dashed border-secondary/40 bg-surface px-4 py-3">
          <GraduationCap size={22} className="shrink-0 text-secondary" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold text-secondary-strong">{t("placement.cta")}</span>
            <span className="block text-sm text-muted">{t("placement.ctaBody")}</span>
          </span>
        </Link>
      ) : null}
      <div className="mt-4 grid items-start gap-4 md:grid-cols-2">
        <HskRings className="grid gap-3" />
        <DailyQuests className="mt-0" />
      </div>
      <WeakWordsCard />
      <section className="animate-enter mt-4 rounded-3xl border border-line bg-paper-sunken p-5" aria-labelledby="culture-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-clay">{t("culture.kicker")}</p>
        <h2 id="culture-title" className="mt-2 font-[family-name:var(--font-hanzi)] text-3xl text-ink">{cultureFact.hanzi}</h2>
        <p className="mt-1 text-lg font-bold">{cultureFact.title[locale]}</p>
        <p className="mt-2 leading-6 text-muted">{cultureFact.body[locale]}</p>
      </section>
      {/* The path: one card per unit with what it teaches and how far you are. */}
      <ol className="mt-8 flex flex-col" aria-label={t("path.label")}>
        {visibleUnits.map((unit, index) => {
          const state = unitState(unit, passed);
          const locked = state === "locked";
          const done = unit.lessons.filter((lesson) => passed[lesson.id]).length;
          const total = unit.lessons.length;
          const topics = unit.lessons.map((lesson) => lesson.title[locale]).join(" · ");
          const lock = locked ? unitLockReason(unit, passed) : null;
          const lockText = lock ? t("unit.lockFinish", { order: lock.previous.order }) : null;
          const status = state === "done" ? t("unit.done") : locked ? `${t("unit.locked")}${lockText ? `: ${lockText}` : ""}` : t("unit.progress", { done, total });
          return (
            <li key={unit.id} className="flex flex-col">
              {index > 0 ? <span className={`ml-[2.4rem] h-4 w-0.5 ${state === "locked" ? "bg-line" : "bg-secondary"}`} aria-hidden /> : null}
              <Link
                href={`/app/unit/${unit.id}`}
                aria-label={`${t("path.unit", { order: unit.order })}: ${unit.title[locale]}. ${status}`}
                onClick={(event) => openOffline(event, `/app/unit/${unit.id}`)}
                className={`pressable lift flex items-center gap-4 rounded-[var(--radius-card)] border-2 bg-surface p-4 shadow-card ${state === "current" ? "border-secondary" : "border-transparent"} ${locked ? "opacity-80" : ""}`}
              >
                <span
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-2xl ${state === "done" ? "bg-success text-on-accent" : state === "current" ? "bg-secondary text-on-accent" : "bg-paper-sunken text-muted"}`}
                  aria-hidden
                >
                  {state === "done" ? <Check size={26} strokeWidth={3} /> : unit.icon}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-xs font-semibold uppercase tracking-wide text-muted">{t("path.unit", { order: unit.order })}</span>
                  <span className="block text-lg leading-tight font-bold">{unit.title[locale]}</span>
                  <span className="mt-1 line-clamp-2 block text-sm text-muted">{topics}</span>
                  {lockText ? <span className="mt-2 block text-sm font-semibold text-secondary-strong" data-lock-reason>{lockText}</span> : null}
                  <span className="mt-3 flex items-center gap-3">
                    <ProgressBar value={done} max={total} size="sm" label={status} />
                    <span className="shrink-0 text-xs font-semibold tabular-nums text-muted">
                      {done}/{total}
                    </span>
                  </span>
                </span>
                <span className="shrink-0 text-muted" aria-hidden>
                  {locked ? <Lock size={18} /> : <ChevronRight size={20} className="nudge" />}
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </main>
  );
}

function subscribeBanner(onChange: () => void) {
  window.addEventListener("hanlu-local-banner", onChange);
  return () => window.removeEventListener("hanlu-local-banner", onChange);
}

function getBannerSnapshot() {
  return sessionStorage.getItem("hanlu-local-banner") !== "off";
}

function getBannerServerSnapshot() {
  return true;
}
