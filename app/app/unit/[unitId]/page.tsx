"use client";

import { Check, ChevronLeft, ChevronRight, GraduationCap, Lock } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { OfflineLesson } from "@/components/OfflineLesson";
import { getLearnable, getUnit } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { canOpenOffline } from "@/lib/saved-here";
import { openOffline } from "@/lib/warm-shell";
import { readingsForUnit } from "@/lib/readings";
import { canTestLesson, extraStatus, lessonLockOrder, lessonStatus, unitLockReason, unitState } from "@/lib/unlock";

/** Units share the secondary blue; the tint keeps the page light enough to read. */
const UNIT_TINT = "color-mix(in srgb, var(--color-secondary) 12%, transparent)";

export default function UnitPage() {
  const params = useParams<{ unitId: string }>();
  const unit = getUnit(params.unitId);
  const { ready, locale, passed, readings, seen } = useProgress();
  const t = useT();
  const [blocked, setBlocked] = useState(false);
  function guard(event: { preventDefault: () => void; defaultPrevented?: boolean }, id: string, href: string) {
    if (!canOpenOffline(id)) {
      event.preventDefault();
      setBlocked(true);
      return;
    }
    openOffline(event, href);
  }
  if (!ready) return <LoadingRows />;
  if (!unit) return <p className="p-6 text-base">{t("missing.unit")}</p>;
  if (blocked) return <OfflineLesson onBack={() => setBlocked(false)} />;
  const lastOrder = unit.lessons.at(-1)?.order ?? 1;
  return (
    <main className="px-5 py-6" style={{ background: UNIT_TINT }}>
      <Link href="/app/learn" aria-label={t("lesson.back")} onClick={(event) => openOffline(event, "/app/learn")} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <ChevronLeft size={22} aria-hidden />
      </Link>
      <h1 className="mt-2 text-3xl font-bold">{unit.title[locale]}</h1>
      {unitLockReason(unit, passed) ? (() => {
        const lock = unitLockReason(unit, passed)!;
        return (
          <div className="mt-4 rounded-2xl bg-surface px-4 py-3" data-lock-reason>
            <p className="flex items-center gap-2 font-semibold"><Lock size={18} aria-hidden /> {t("unit.locked")}</p>
            <p className="mt-1">
              <Link href={`/app/unit/${lock.previous.id}`} className="font-semibold text-secondary underline" onClick={(event) => openOffline(event, `/app/unit/${lock.previous.id}`)}>{t("unit.lockFinish", { order: lock.previous.order })}</Link>
              {lock.open ? <> {t("unit.lockOr")} <Link href={`/app/test/${lock.previous.id}`} className="font-semibold text-secondary underline" onClick={(event) => openOffline(event, `/app/test/${lock.previous.id}`)}>{t("unit.lockExam", { order: lock.previous.order })}</Link></> : null}
              {unit.id === "h2-u01" ? <> · <Link href="/app/placement?level=2" className="font-semibold text-secondary underline" onClick={(event) => openOffline(event, "/app/placement?level=2")}>{t("hsk2.softLockCta")}</Link></> : null}
              {unit.id === "h3-u01" ? <> · <Link href="/app/placement?level=3" className="font-semibold text-secondary underline" onClick={(event) => openOffline(event, "/app/placement?level=3")}>{t("hsk3.softLockCta")}</Link></> : null}
            </p>
          </div>
        );
      })() : null}
      {unitState(unit, passed) !== "done" ? (
        <Link
          href={`/app/test/${unit.id}`}
          onClick={(event) => openOffline(event, `/app/test/${unit.id}`)}
          className="pressable mt-4 flex items-center gap-3 rounded-2xl border-2 border-dashed border-secondary/40 bg-surface px-4 py-3"
        >
          <GraduationCap size={22} className="shrink-0 text-secondary" aria-hidden />
          <span className="flex-1">
            <span className="block font-semibold text-secondary-strong">{t("test.cta")}</span>
            <span className="block text-sm text-muted">{t("test.ctaBody")}</span>
          </span>
          <ChevronRight size={20} className="text-muted" aria-hidden />
        </Link>
      ) : null}
      <ul className="mt-6 flex flex-col gap-3">
        {unit.lessons.map((lesson) => {
          const status = lessonStatus(unit, lesson, passed);
          const hanzi = [...lesson.targetWordIds, ...lesson.supportTargetIds].map((id) => getLearnable(id)?.hanzi).filter(Boolean).join("、");
          const skip = canTestLesson(unit, lesson, passed, seen);
          const href = skip ? `/app/test/${lesson.id}` : `/app/lesson/${lesson.id}`;
          const wait = lessonLockOrder(unit, lesson, passed);
          return <Row key={lesson.id} href={status === "locked" ? undefined : href} title={`${t("unit.lesson", { order: lesson.order })} · ${lesson.title[locale]}`}
            subtitle={wait ? t("lesson.lockFinish", { order: wait }) : skip ? t("test.skipLesson") : hanzi} hanzi={!skip && !wait} status={status}
            onNavigate={(event) => skip ? openOffline(event, href) : guard(event, lesson.id, href)} />;
        })}
      </ul>
      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-secondary">{t("unit.further")}</h2>
      <ul className="mt-3 flex flex-col gap-3">
        <Row href={extraStatus(unit, unit.teacherTalk.id, passed) === "locked" ? undefined : `/app/talk/${unit.teacherTalk.id}`} title={t("unit.talk")} subtitle={extraStatus(unit, unit.teacherTalk.id, passed) === "locked" ? t("lesson.lockFinish", { order: lastOrder }) : unit.teacherTalk.title[locale]} status={extraStatus(unit, unit.teacherTalk.id, passed)} onNavigate={(event) => guard(event, unit.teacherTalk.id, `/app/talk/${unit.teacherTalk.id}`)} />
        <Row href={extraStatus(unit, unit.review.id, passed) === "locked" ? undefined : `/app/lesson/${unit.review.id}`} title={t("unit.review")} subtitle={extraStatus(unit, unit.review.id, passed) === "locked" ? t("lesson.lockFinish", { order: lastOrder }) : unit.review.title[locale]} status={extraStatus(unit, unit.review.id, passed)} onNavigate={(event) => guard(event, unit.review.id, `/app/lesson/${unit.review.id}`)} />
        {readingsForUnit(unit.id).map((reading) => (
          <Row
            key={reading.id}
            href={extraStatus(unit, unit.review.id, passed) === "locked" ? undefined : `/app/read/${reading.id}`}
            title={`${t("unit.reading")} · ${reading.title.zh}`}
            subtitle={reading.title[locale]}
            status={readings[reading.id] ? "passed" : extraStatus(unit, unit.review.id, passed) === "locked" ? "locked" : "available"}
            onNavigate={(event) => openOffline(event, `/app/read/${reading.id}`)}
          />
        ))}
      </ul>
    </main>
  );
}

function Row({ href, title, subtitle, status, onNavigate, hanzi = false }: { href?: string; title: string; subtitle: string; status: string; onNavigate?: (event: { preventDefault: () => void; defaultPrevented?: boolean }) => void; hanzi?: boolean }) {
  const t = useT();
  const statusLabel = status === "passed" ? t("unit.done") : status === "locked" ? t("unit.locked") : "";
  const body = (
    <span className="flex items-center justify-between gap-3 rounded-2xl bg-surface px-4 py-4">
      <span>
        <span className="block font-semibold">{title}</span>
        <span className={`mt-1 block text-muted ${hanzi ? "font-[family-name:var(--font-hanzi)] text-[22px]" : "text-sm"}`}>{subtitle}</span>
      </span>
      <span className="text-muted">
        {status === "passed" ? <Check size={20} aria-hidden /> : status === "locked" ? <Lock size={20} aria-hidden /> : <ChevronRight size={20} className="nudge" aria-hidden />}
        {statusLabel ? <span className="sr-only">{statusLabel}</span> : null}
      </span>
    </span>
  );
  if (!href) return <li>{body}</li>;
  return <li><Link href={href} onClick={onNavigate}>{body}</Link></li>;
}
