"use client";

import { ArrowUpRight, ChevronRight, Lock } from "lucide-react";
import Link from "next/link";
import { getLearnable } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { canOpenOffline } from "@/lib/saved-here";
import type { Unit } from "@/lib/types";
import { canTestLesson, lessonLockOrder, lessonStatus } from "@/lib/unlock";
import { openOffline } from "@/lib/warm-shell";

export const HANDSCROLL_LANDSCAPES = {
  1: { title: "scroll.village", image: "/art/hsk1-village.webp" },
  2: { title: "scroll.wall", image: "/art/hsk2-wall.webp" },
  3: { title: "scroll.city", image: "/art/hsk3-city.webp" },
} as const;

export function LessonSeal({ className = "" }: { className?: string }) {
  return <span className={`handscroll-seal ${className}`} lang="zh-CN" aria-hidden="true"><span>汉</span><span>路</span></span>;
}

export function HandscrollUnit({ unit, onMissing }: { unit: Unit; onMissing: () => void }) {
  const t = useT();
  const { locale, passed } = useProgress();
  const done = unit.lessons.filter((lesson) => passed[lesson.id]).length;
  const href = `/app/unit/${unit.id}`;

  return (
    <section className="handscroll-unit mt-6" aria-labelledby="scroll-unit-title">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-extrabold tracking-widest text-muted uppercase">{t("path.unit", { order: unit.order })} · {done}/{unit.lessons.length}</p>
          <h2 id="scroll-unit-title" className="handscroll-title mt-1 text-2xl md:text-3xl">{unit.title[locale]}</h2>
        </div>
        <Link className="handscroll-unit-link" href={href} onClick={(event) => openOffline(event, href)}>
          {t("scroll.openUnit")} <ArrowUpRight size={15} aria-hidden />
        </Link>
      </div>
      <LessonTrail unit={unit} onMissing={onMissing} />
    </section>
  );
}

export function LessonTrail({ unit, onMissing }: { unit: Unit; onMissing: () => void }) {
  const t = useT();
  const { locale, passed, seen } = useProgress();
  const next = unit.lessons.find((lesson) => lessonStatus(unit, lesson, passed) === "available");

  return (
    <ol className="handscroll-trail" aria-label={t("path.label")}>
      {unit.lessons.map((lesson) => {
        const state = lessonStatus(unit, lesson, passed);
        const isNext = lesson === next;
        const skip = canTestLesson(unit, lesson, passed, seen);
        const href = `/app/${skip ? "test" : "lesson"}/${lesson.id}`;
        const prerequisite = lessonLockOrder(unit, lesson, passed);
        const hanzi = [...lesson.targetWordIds, ...lesson.supportTargetIds].map((id) => getLearnable(id)?.hanzi).filter(Boolean).join("、");
        const detail = state === "locked"
          ? prerequisite ? t("lesson.lockFinish", { order: prerequisite }) : t("unit.locked")
          : skip ? t("test.skipLesson") : hanzi;
        const body = (
          <>
            <span className="handscroll-stone" aria-hidden="true">
              {state === "passed" ? <LessonSeal /> : state === "locked" ? <Lock size={17} /> : lesson.order}
            </span>
            <span className="min-w-0 grow">
              <span className="block text-xs font-bold text-muted">{t("unit.lesson", { order: lesson.order })}{state === "passed" ? ` · ${t("unit.done")}` : null}</span>
              <span className="block text-base leading-snug font-extrabold">{lesson.title[locale]}</span>
              <span lang={state !== "locked" && !skip ? "zh-CN" : undefined} className="mt-0.5 block text-sm leading-snug text-muted">{detail}</span>
            </span>
            {state === "locked" ? null : <ChevronRight size={18} className="shrink-0 text-secondary" aria-hidden />}
          </>
        );
        return (
          <li className="handscroll-stop" key={lesson.id} data-step={isNext ? "next" : state}>
            {state === "locked" ? <div className="handscroll-step">{body}</div> : (
              <Link href={href} aria-current={isNext ? "step" : undefined} className="handscroll-step pressable" onClick={(event) => {
                if (!skip && !canOpenOffline(lesson.id)) {
                  event.preventDefault();
                  onMissing();
                  return;
                }
                openOffline(event, href);
              }}>{body}</Link>
            )}
          </li>
        );
      })}
    </ol>
  );
}
