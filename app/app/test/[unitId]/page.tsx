"use client";

import { CourseText } from "@/components/CourseText";
import { textLevelsForUnit } from "@/lib/content";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { ExamPlayer } from "@/components/ExamPlayer";
import { Player } from "@/components/Player";
import { assembleLesson, assembleUnitTest, lessonTargets, unitTargets } from "@/lib/assemble";
import { buildUnitExam, UNIT_EXAM_PASS } from "@/lib/exam";
import { completionXp } from "@/lib/xp";
import { findLesson, getLearnable, getUnit, nextCourseUnit } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { useChineseVoice } from "@/lib/speech";
import { canTestLesson, nextLessonStep, unitState } from "@/lib/unlock";
import { isGraded } from "@/lib/types";
import { assignIfOffline } from "@/lib/warm-shell";

/** Test out of a unit: pass 80% and the whole unit counts as done. */
function UnitTestPageContent() {
  const params = useParams<{ unitId: string }>();
  const router = useRouter();
  const t = useT();
  const { ready, passed, passNode, passUnits, seen, locale, state, today } = useProgress();
  const voice = useChineseVoice();
  const unit = getUnit(params.unitId);
  // Decide once, so passing the test does not flip this screen to "already done".
  const [doneAtStart] = useState(() => (unit ? unitState(unit, passed) === "done" : false));
  function go(href: string) {
    if (!assignIfOffline(href)) router.push(href);
  }
  if (!ready) return <LoadingRows />;
  if (!unit) {
    const hit = findLesson(params.unitId);
    if (!hit) return <p className="p-6">{t("missing.unit")}</p>;
    if (!canTestLesson(hit.unit, hit.lesson, passed, seen) && !passed[hit.lesson.id]) {
      return <main className="p-6">
        <p>{t("test.skipRequiresWords")}</p>
        <button type="button" className="btn-primary mt-4" onClick={() => go(`/app/unit/${hit.unit.id}`)}>{t("lesson.unit")}</button>
      </main>;
    }
    const next = nextLessonStep(hit.unit, hit.lesson.id, passed);
    return <Player key={hit.lesson.id} variant="test"
      title={t("test.skipLesson")} items={assembleLesson(hit.lesson.id, [...seen]).filter(isGraded)}
      xpFor={(result) => completionXp(state.xpEvents, "lesson", hit.lesson.id, today, result)}
      onPass={(result) => passNode(hit.lesson.id, "lesson", { ...result, itemIds: lessonTargets(hit.lesson) })}
      onExit={() => go(`/app/unit/${hit.unit.id}`)}
      onNext={next ? () => go(next.href) : undefined} nextLabel={t("lesson.next")}
    />;
  }
  if (unit.levelId.endsWith("-2025")) {
    const following = nextCourseUnit(unit.id);
    return <ExamPlayer key={unit.id} exam={buildUnitExam(unit)} checkpoint passMark={UNIT_EXAM_PASS}
      unlocks={following ? { order: following.order, title: following.title } : null}
      onComplete={(score, mode) => {
        if ((mode !== "reading" || voice !== "available") && score.ratio >= UNIT_EXAM_PASS) {
          passUnits([unit], `unit-test:${unit.id}`, [], score.ratio);
        }
      }}
      onExit={() => go(`/app/unit/${unit.id}`)} />;
  }
  if (doneAtStart) {
    return (
      <main className="px-6 py-16">
        <p className="text-lg">{t("test.done")}</p>
        <button type="button" className="btn-primary mt-8" onClick={() => go(`/app/unit/${unit.id}`)}>
          {t("lesson.unit")}
        </button>
      </main>
    );
  }
  const next = nextCourseUnit(unit.id);
  return (
    <Player
      key={unit.id}
      title={`${t("test.title")} · ${unit.title[locale]}`}
      items={assembleUnitTest(unit)}
      learned={unitTargets(unit).filter((id) => !!getLearnable(id))}
      minutes={4}
      variant="test"
      xpFor={(result) => completionXp(state.xpEvents, "test", `unit-test:${unit.id}`, today, result)}
      onPass={(result) => passUnits([unit], `unit-test:${unit.id}`, result.ratings, result.ratio)}
      onExit={() => go(`/app/unit/${unit.id}`)}
      onNext={next ? () => go(`/app/unit/${next.id}`) : undefined}
      nextLabel={t("lesson.nextUnit")}
    />
  );
}

export default function UnitTestPage() {
  const params = useParams<{ unitId: string }>();
  return <CourseText levels={textLevelsForUnit(params.unitId)}><UnitTestPageContent /></CourseText>;
}
