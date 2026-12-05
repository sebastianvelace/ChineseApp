"use client";

import { CourseText } from "@/components/CourseText";
import { textLevelsFor } from "@/lib/content";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Player } from "@/components/Player";
import { OfflineLesson } from "@/components/OfflineLesson";
import { assembleLesson, assembleReview, lessonTargets, unitTargets } from "@/lib/assemble";
import { completionXp } from "@/lib/xp";
import { findLesson, findReview, getLearnable, nextCourseUnit } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { canOpenOffline, useSavedHere } from "@/lib/saved-here";
import { assignIfOffline } from "@/lib/warm-shell";
import { extraStatus, lessonStatus, nextLessonStep } from "@/lib/unlock";

function LessonPageContent() {
  const params = useParams<{ lessonId: string }>();
  const router = useRouter();
  const t = useT();
  const { ready, seen, passed, passNode, state, today, locale } = useProgress();
  const saved = useSavedHere(params.lessonId);
  const [blocked, setBlocked] = useState(false);
  function go(href: string) {
    const guarded = href.startsWith("/app/lesson/") || href.startsWith("/app/talk/");
    const id = href.split("/").filter(Boolean).pop() ?? "";
    if (guarded && !canOpenOffline(id)) {
      setBlocked(true);
      return;
    }
    if (assignIfOffline(href)) return;
    router.push(href);
  }
  if (!ready || saved === "loading") return <p className="p-6">{t("loading")}</p>;
  if (saved === "missing") return <OfflineLesson />;
  if (blocked) return <OfflineLesson onBack={() => setBlocked(false)} />;

  const lessonHit = findLesson(params.lessonId);
  const reviewHit = findReview(params.lessonId);
  if (!lessonHit && !reviewHit) return <p className="p-6 text-base">{t("missing.lesson")}</p>;

  if (lessonHit) {
    const status = lessonStatus(lessonHit.unit, lessonHit.lesson, passed);
    if (status === "locked") return <Locked back={`/app/unit/${lessonHit.unit.id}`} />;
    const items = assembleLesson(lessonHit.lesson.id, [...seen]);
    return (
      <Player
        key={lessonHit.lesson.id}
        title={t("unit.lesson", { order: lessonHit.lesson.order })}
        heading={lessonHit.lesson.title[locale]}
        items={items}
        grammar={lessonHit.lesson.grammar}
        xpFor={(result) => completionXp(state.xpEvents, "lesson", lessonHit.lesson.id, today, result)}
        onPass={(result) => {
          passNode(lessonHit.lesson.id, "lesson", { ...result, itemIds: lessonTargets(lessonHit.lesson) });
        }}
        onExit={() => go(`/app/unit/${lessonHit.unit.id}`)}
        onNext={() => {
          const step = nextLessonStep(lessonHit.unit, lessonHit.lesson.id, passed);
          if (step) go(step.href);
        }}
        nextLabel={nextLessonStep(lessonHit.unit, lessonHit.lesson.id, passed)?.kind === "talk" ? t("unit.talk") : t("lesson.next")}
        learned={lessonTargets(lessonHit.lesson).filter((id) => !!getLearnable(id))}
        minutes={lessonHit.lesson.estimatedMinutes}
      />
    );
  }

  const status = extraStatus(reviewHit!.unit, reviewHit!.review.id, passed);
  if (status === "locked") return <Locked back={`/app/unit/${reviewHit!.unit.id}`} />;
  return (
    <Player
      key={reviewHit!.review.id}
      title={t("unit.review")}
      items={assembleReview(reviewHit!.unit, reviewHit!.review)}
      xpFor={(result) => completionXp(state.xpEvents, "review", reviewHit!.review.id, today, result)}
      onPass={(result) => {
        passNode(reviewHit!.review.id, "review", { ...result, itemIds: unitTargets(reviewHit!.unit) });
      }}
      onExit={() => go(`/app/unit/${reviewHit!.unit.id}`)}
      onNext={nextUnitHref(reviewHit!.unit.id) ? () => go(nextUnitHref(reviewHit!.unit.id)!) : undefined}
      nextLabel={t("lesson.nextUnit")}
    />
  );
}

function nextUnitHref(unitId: string): string | null {
  const next = nextCourseUnit(unitId);
  return next ? `/app/unit/${next.id}` : null;
}

function Locked({ back }: { back: string }) {
  const t = useT();
  return (
    <main className="px-6 py-16">
      <h1 className="text-2xl font-bold">{t("unit.locked")}</h1>
      <p className="mt-2 text-muted">{t("locked.body")}</p>
      <Link href={back} className="btn-primary mt-8 inline-flex items-center justify-center">{t("lesson.back")}</Link>
    </main>
  );
}

export default function LessonPage() {
  const params = useParams<{ lessonId: string }>();
  return <CourseText levels={textLevelsFor(params.lessonId)}><LessonPageContent /></CourseText>;
}
