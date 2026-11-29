"use client";

import { Check, Flame, X } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { OfflineLesson } from "@/components/OfflineLesson";
import { trackById } from "@/lib/content";
import { dailyCultureFact } from "@/lib/culture";
import { useT } from "@/lib/i18n";
import { queueOptions } from "@/lib/practice-options";
import { practiceQueue } from "@/lib/practice-queue";
import { useProgress } from "@/lib/progress";
import { canOpenOffline } from "@/lib/saved-here";
import { openOffline } from "@/lib/warm-shell";
import { resumeTarget, unitState } from "@/lib/unlock";

export default function LearnPage() {
  const { ready, track, setTrack, streak, xpToday, dailyGoal, locale, passed, freezeNotice, dismissFreezeNotice, cards, seen, seenItems, practice } = useProgress();
  const t = useT();
  const [blocked, setBlocked] = useState(false);
  const banner = useSyncExternalStore(subscribeBanner, getBannerSnapshot, getBannerServerSnapshot);
  if (!ready) return <LoadingRows />;
  if (blocked) return <OfflineLesson onBack={() => setBlocked(false)} />;
  const units = trackById(track)?.levels[0]?.units ?? [];
  const next = resumeTarget(units, passed);
  const firstTime = Object.keys(passed).length === 0;
  const due = practiceQueue(cards, seenItems, new Date(), queueOptions(practice));
  const cultureFact = dailyCultureFact();
  const nextLabel = next ? next.kind === "lesson" ? t("unit.lesson", { order: next.order ?? 1 }) : next.kind === "talk" ? t("unit.talk") : t("unit.review") : "";
  return (
    <main className="px-5 py-6">
      <header className="flex items-baseline justify-between">
        <h1 className="font-[family-name:var(--font-hanzi)] text-3xl">汉路</h1>
        <p className="text-sm font-semibold text-muted">
          {streak > 0 ? <span className="inline-flex items-center gap-1"><Flame size={16} className="text-primary" aria-hidden /> {streak}</span> : null} {xpToday}/{dailyGoal} XP
        </p>
      </header>
      <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-line">
        <div className="progress-fill h-full rounded-full bg-secondary" style={{ width: `${Math.min(100, dailyGoal ? (xpToday / dailyGoal) * 100 : 0)}%` }} />
      </div>
      {freezeNotice ? (
        <button type="button" className="mt-3 w-full rounded-2xl bg-white px-4 py-3 text-left text-sm font-semibold" onClick={dismissFreezeNotice}>
          {t("streak.freezeUsed")}
        </button>
      ) : null}
      {banner ? (
        <div className="mt-3 flex items-start gap-3 rounded-2xl bg-white px-4 py-3 text-sm text-muted">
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
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" className={`min-h-11 rounded-full font-semibold ${track === "hsk" ? "bg-secondary text-white" : "bg-white"}`} onClick={() => setTrack("hsk")}>
          {t("track.hsk")}
        </button>
        <button type="button" className={`min-h-11 rounded-full font-semibold ${track === "everyday" ? "bg-secondary text-white" : "bg-white"}`} onClick={() => setTrack("everyday")}>
          {t("track.everyday")}
        </button>
      </div>
      <section className="animate-enter mt-4 rounded-3xl bg-ink p-5 text-white shadow-[0_12px_32px_rgb(28_25_23/14%)]" aria-labelledby="today-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#A9BBF5]">{t(firstTime ? "today.startKicker" : "today.kicker")}</p>
        <h2 id="today-title" className="mt-2 text-2xl font-bold">{t(firstTime ? "today.startTitle" : "today.title")}</h2>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-sm text-line">
          <span>{t("today.goal", { done: xpToday, goal: dailyGoal })}</span>
          <span>{t("today.words", { count: seen.size })}</span>
        </div>
        {due.length ? (
          <Link href="/practice/session" onClick={(event) => openOffline(event, "/practice/session")} className="mt-4 flex min-h-12 items-center justify-between pressable rounded-2xl bg-secondary px-4 py-3 font-bold text-white">
            <span>{t("today.review")}</span>
            <span className="text-sm">{t("today.reviewCount", { count: due.length })}</span>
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
            <span className="text-sm font-semibold text-secondary-soft">{t(firstTime ? "today.start" : "today.keepGoing")}</span>
            <span className="mt-1 block text-lg font-bold">{nextLabel}</span>
            {next.hanzi ? <span className="mt-1 block font-[family-name:var(--font-hanzi)] text-[22px] font-medium">{next.hanzi}</span> : null}
          </Link>
        ) : null}
      </section>
      <section className="animate-enter mt-4 rounded-3xl border border-line bg-paper-sunken p-5" aria-labelledby="culture-title">
        <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#9F5B27]">{t("culture.kicker")}</p>
        <h2 id="culture-title" className="mt-2 font-[family-name:var(--font-hanzi)] text-3xl text-ink">{cultureFact.hanzi}</h2>
        <p className="mt-1 text-lg font-bold">{cultureFact.title[locale]}</p>
        <p className="mt-2 leading-6 text-muted">{cultureFact.body[locale]}</p>
      </section>
      <ol className="mx-auto mt-8 flex w-full max-w-xs flex-col items-center">
        {units.map((unit, index) => {
          const state = unitState(unit, passed);
          const locked = state === "locked";
          const done = unit.lessons.filter((lesson) => passed[lesson.id]).length;
          const size = state === "current" ? 96 : 80;
          const node = (
            <span
              className="flex items-center justify-center rounded-full text-3xl shadow-[0_8px_24px_rgb(28_25_23/6%)]"
              style={{
                width: size,
                height: size,
                background: locked ? "var(--color-line)" : "var(--color-secondary)",
                color: locked ? "var(--color-muted)" : "#fff",
                outline: state === "current" ? "4px solid #fff" : undefined,
                boxShadow: state === "current" ? "0 0 0 6px var(--color-secondary)" : undefined,
              }}
            >
              {state === "done" ? <Check size={32} aria-hidden /> : unit.icon}
            </span>
          );
          return (
            <li key={unit.id} className="flex w-full flex-col items-center">
              {index > 0 ? <span className="my-1 h-8 w-px bg-[#D6D3D1]" /> : null}
              {locked ? <div aria-label={t("unit.locked")}>{node}</div> : <Link href={`/unit/${unit.id}`} onClick={(event) => openOffline(event, `/unit/${unit.id}`)}>{node}</Link>}
              <p className="mt-2 text-center text-sm font-semibold">{unit.title[locale]}</p>
              <p className="text-center text-xs text-muted">
                {state === "done" ? t("unit.done") : state === "locked" ? t("unit.locked") : t("unit.progress", { done, total: unit.lessons.length })}
              </p>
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
