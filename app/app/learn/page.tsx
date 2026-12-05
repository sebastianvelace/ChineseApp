"use client";

import { ArrowRight, Check, ChevronDown, ChevronRight, ClipboardList, CloudUpload, Flame, GraduationCap, Lock, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { HANDSCROLL_LANDSCAPES, HandscrollUnit, LessonSeal } from "@/components/Handscroll";
import { AchievementBanner, DailyQuests } from "@/components/Goals";
import { Card, ProgressBar, Segmented } from "@/components/ui";
import { useAccount } from "@/lib/account";
import { Suspense, useEffect, useState, useSyncExternalStore } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { OfflineLesson } from "@/components/OfflineLesson";
import { mockExamCatalog } from "@/lib/exam-catalog";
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
import { RailCards, SideRail } from "@/components/SideRail";
import { RailDrawer } from "@/components/RailDrawer";
import { WeakWordsCard } from "@/components/WeakWordsCard";

export default function LearnPage() {
  return <Suspense fallback={<LoadingRows />}><Learn /></Suspense>;
}

function Learn() {
  const account = useAccount();
  const { ready, onboarded, track, setTrack, streak, xpToday, dailyGoal, locale, passed, freezeNotice, dismissFreezeNotice, seenItems, reviewSchedule: { due } } = useProgress();
  const t = useT();
  const searchParams = useSearchParams();
  const requestedTrack = searchParams.get("track");
  useEffect(() => {
    if (!ready || !onboarded || (requestedTrack !== "hsk" && requestedTrack !== "everyday")) return;
    if (track !== requestedTrack) setTrack(requestedTrack);
    const url = new URL(window.location.href);
    url.searchParams.delete("track");
    window.history.replaceState(null, "", url);
  }, [ready, onboarded, requestedTrack, track, setTrack]);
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
  const landscape = HANDSCROLL_LANDSCAPES[track === "hsk" ? activeHskLevel : "everyday"];
  const scrollUnit = visibleUnits.find((unit) => unitState(unit, passed) === "current");
  const exams = track === "hsk" ? <MockExams key={activeHskLevel} level={activeHskLevel} /> : null;
  const next = resumeTarget(units, passed);
  const firstTime = Object.keys(passed).length === 0;
  const cultureFact = dailyCultureFact();
  const counts = wordCounts({ seen: seenItems, passed }, units);
  const nextLabel = next ? next.kind === "lesson" ? t("unit.lesson", { order: next.order ?? 1 }) : next.kind === "talk" ? t("unit.talk") : t("unit.review") : "";
  function resume(event: React.MouseEvent<HTMLAnchorElement>, href: string) {
    const id = href.split("/").filter(Boolean).pop() ?? "";
    if (!canOpenOffline(id)) {
      event.preventDefault();
      setBlocked(true);
      return;
    }
    openOffline(event, href);
  }
  const saveLink = (className: string) => account.status === "guest" ? (
    <Link href="/app/login" className={`pressable min-h-10 items-center gap-1.5 rounded-full bg-secondary-soft px-3 text-sm font-semibold text-secondary-strong ${className}`}>
      <CloudUpload size={16} aria-hidden /> {t("login.save")}
    </Link>
  ) : null;
  const levelLocked = (level: 1 | 2 | 3) => (level === 2 && !hsk2Unlocked) || (level === 3 && !hsk3Unlocked);
  const pathPicker = (
    <Card>
      <p className="font-bold">{t("track.choose")}</p>
      <Segmented
        className="mt-3"
        closesDrawer
        label={t("track.choose")}
        options={(["hsk", "everyday"] as const).map((value) => ({ value, label: t(value === "hsk" ? "track.hsk" : "track.everyday") }))}
        value={track}
        onChange={setTrack}
      />
      {track === "hsk" && availableHskLevels.length > 1 ? (
        <Segmented
          className="mt-2"
          closesDrawer
          label={t("hsk.chooseLevel")}
          options={availableHskLevels.map((level) => ({ value: level, label: t("hsk.levelTab", { level }), locked: levelLocked(level) }))}
          value={activeHskLevel}
          onChange={setPickedLevel}
        />
      ) : null}
      {trackById(track)?.description ? <p className="mt-3 text-sm text-muted">{trackById(track)?.description?.[locale]}</p> : null}
    </Card>
  );
  return (
    <main className="px-5 py-6">
      <header className="flex items-center justify-between gap-3">
        <h1 className="flex items-center gap-2 text-3xl"><LessonSeal />{t("nav.learn")}</h1>
        <div className="flex items-center gap-2">
          <p className="text-sm font-semibold text-muted">
            {streak > 0 ? <span className="inline-flex items-center gap-1"><Flame size={16} className="text-progress-ink" aria-hidden /> {streak}</span> : null} <GoalLine />
          </p>
          {saveLink("hidden xl:inline-flex")}
          <RailDrawer>
            <RailCards top={<>{saveLink("flex")}{pathPicker}</>} afterLevel={exams} review={false} />
          </RailDrawer>
        </div>
      </header>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-track">
        <div className="progress-fill h-full rounded-full bg-progress" style={{ width: `${Math.min(100, dailyGoal ? (xpToday / dailyGoal) * 100 : 0)}%` }} />
      </div>
      {freezeNotice ? (
        <button type="button" className="mt-3 w-full rounded-2xl bg-surface px-4 py-3 text-left text-sm font-semibold" onClick={dismissFreezeNotice}>
          {t("streak.freezeUsed")}
        </button>
      ) : null}
      <section className="handscroll-hero mt-4" aria-labelledby="today-title">
        <div className="handscroll-scene">
          <Image key={landscape.image} className="preview-landscape" src={landscape.image} alt="" fill unoptimized sizes="(min-width: 1024px) 720px, (min-width: 768px) 640px, 100vw" fetchPriority="high" loading="eager" />
          <div className="handscroll-heading">
            {track === "hsk" ? <p className="text-xs font-extrabold tracking-widest text-muted uppercase">{t("hsk.levelTab", { level: activeHskLevel })}</p> : null}
            <h2 id="today-title" className="handscroll-title mt-1 text-3xl md:text-5xl">{t(landscape.title)}</h2>
          </div>
        </div>
        <div className="handscroll-hero-footer">
          <p className="text-sm font-extrabold">{t(firstTime ? "today.startTitle" : "today.title")} <span className="font-semibold text-muted">· {t("today.words", { count: counts.seen })}</span></p>
          <div className="next-actions">
            {due ? (
              <Link href="/app/practice/session" data-lead onClick={(event) => openOffline(event, "/app/practice/session")} aria-label={`${t("today.review")}: ${t("today.reviewCount", { count: due })}`} className="next-action pressable">
                {t("today.review")}
                <span className="next-action-count" aria-hidden>{due}</span>
              </Link>
            ) : null}
            {next ? (
              <Link href={next.href} data-lead={due ? undefined : ""} className="next-action pressable" onClick={(event) => resume(event, next.href)}>
                <span className="whitespace-nowrap">{t(firstTime ? "intro.start" : "lesson.continue")}<span className="hidden font-semibold min-[440px]:inline"> · {nextLabel}</span></span>
                <ArrowRight size={18} className="shrink-0" aria-hidden />
              </Link>
            ) : null}
          </div>
        </div>
      </section>
      {/* Notices sit under the hero: they appear after hydration and must not push the main action down. */}
      {banner ? (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-surface px-4 py-3 text-sm text-muted">
          <p className="flex-1">{t("local.banner")}</p>
          <button
            type="button"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
            aria-label={t("sheet.close")}
            onClick={() => {
              localStorage.setItem("hanlu-local-banner", "off");
              window.dispatchEvent(new Event("hanlu-local-banner"));
            }}
          >
            <X size={16} aria-hidden />
          </button>
        </div>
      ) : null}
      <AchievementBanner />
      {scrollUnit ? <HandscrollUnit unit={scrollUnit} onMissing={() => setBlocked(true)} /> : null}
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
        <HskRings className="grid gap-3" only={[activeHskLevel]} />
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
        {visibleUnits.filter((unit) => unit !== scrollUnit).map((unit, index) => {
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
                  className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full font-[family-name:var(--display-serif)] text-xl ${state === "done" ? "bg-success text-on-accent" : state === "current" ? "bg-secondary text-on-accent" : "bg-paper-sunken text-muted"}`}
                  aria-hidden
                >
                  {state === "done" ? <Check size={24} strokeWidth={2.5} /> : unit.order}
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
      <SideRail top={pathPicker} afterLevel={exams} review={false} />
    </main>
  );
}

function MockExams({ level }: { level: 1 | 2 | 3 }) {
  const t = useT();
  const { locale } = useProgress();
  const links = [
    ...mockExamCatalog(level).map((exam) => ({ href: `/app/exam/${exam.id}`, title: exam.title[locale] })),
    ...(level === 3 ? allOralExams().map((exam) => ({ href: `/app/oral/${exam.id}`, title: exam.title[locale] })) : []),
  ];
  if (!links.length) return null;

  return (
    <details className="mock-exams w-fit max-w-full rounded-xl border border-line bg-surface text-sm xl:w-full" data-mock-exams>
      <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 px-3 py-2.5 font-bold text-secondary-strong">
        <ClipboardList size={16} className="shrink-0" aria-hidden />
        {t("exam.mocksLevel", { level })}
        <ChevronDown size={16} className="mock-exams-chevron ml-auto shrink-0" aria-hidden />
      </summary>
      <ul className="border-t border-line p-1.5">
        {links.map(({ href, title }) => (
          <li key={href}>
            <Link href={href} onClick={(event) => openOffline(event, href)} className="flex min-h-11 items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-semibold text-secondary-strong hover:bg-secondary-soft">
              {title} <ChevronRight size={14} className="shrink-0" aria-hidden />
            </Link>
          </li>
        ))}
      </ul>
    </details>
  );
}

function subscribeBanner(onChange: () => void) {
  window.addEventListener("hanlu-local-banner", onChange);
  return () => window.removeEventListener("hanlu-local-banner", onChange);
}

function getBannerSnapshot() {
  return localStorage.getItem("hanlu-local-banner") !== "off";
}

function getBannerServerSnapshot() {
  return true;
}
