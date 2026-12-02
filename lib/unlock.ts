import { getLearnable, getUnit, nextCourseUnit, trackById } from "./content";
import type { Lesson, Unit } from "./types";

export type Resume = {
  href: string;
  kind: "lesson" | "talk" | "review";
  order?: number;
  hanzi: string;
};

export function unitUnlocked(unit: Unit, passed: Record<string, unknown>): boolean {
  if (!unit.requiresUnitId) return true;
  const previous = getUnit(unit.requiresUnitId);
  if (!previous) return true;
  return previous.lessons.every((lesson) => passed[lesson.id]);
}

/** Why a unit is closed: the unit before it is not finished. `open` says that unit can be entered, so its exam is an option. */
export function unitLockReason(unit: Unit, passed: Record<string, unknown>): { previous: Unit; open: boolean } | null {
  if (unitUnlocked(unit, passed) || !unit.requiresUnitId) return null;
  const previous = getUnit(unit.requiresUnitId);
  return previous ? { previous, open: unitUnlocked(previous, passed) } : null;
}

/** The lesson to finish first to open this one, or null if it is not locked by a lesson. */
export function lessonLockOrder(unit: Unit, lesson: Lesson, passed: Record<string, unknown>): number | null {
  if (passed[lesson.id] || !unitUnlocked(unit, passed) || lesson.order === 1) return null;
  const previous = unit.lessons.find((item) => item.order === lesson.order - 1);
  return previous && !passed[previous.id] ? previous.order : null;
}

export function lessonStatus(unit: Unit, lesson: Lesson, passed: Record<string, unknown>): "locked" | "available" | "passed" {
  if (passed[lesson.id]) return "passed";
  if (!unitUnlocked(unit, passed)) return "locked";
  if (lesson.order === 1) return "available";
  const previous = unit.lessons.find((item) => item.order === lesson.order - 1);
  return previous && passed[previous.id] ? "available" : "locked";
}

export function canTestLesson(unit: Unit, lesson: Lesson, passed: Record<string, unknown>, seen: ReadonlySet<string>): boolean {
  return lessonStatus(unit, lesson, passed) === "available" &&
    [...lesson.targetWordIds, ...lesson.supportTargetIds].every((id) => seen.has(id));
}

export function nextLessonStep(unit: Unit, lessonId: string, passed: Record<string, unknown>): { href: string; kind: "lesson" | "talk" } | null {
  const lesson = unit.lessons.find((item) => item.id === lessonId);
  if (!lesson) return null;
  const following = unit.lessons.find((item) => item.order === lesson.order + 1);
  if (following) return { href: `/app/lesson/${following.id}`, kind: "lesson" };
  const withThis = { ...passed, [lesson.id]: passed[lesson.id] ?? true };
  const nextUnit = nextCourseUnit(unit.id);
  const first = nextUnit?.lessons[0];
  if (nextUnit && first && lessonStatus(nextUnit, first, withThis) === "available") {
    return { href: `/app/lesson/${first.id}`, kind: "lesson" };
  }
  return { href: `/app/talk/${unit.teacherTalk.id}`, kind: "talk" };
}

export function extraStatus(unit: Unit, nodeId: string, passed: Record<string, unknown>): "locked" | "available" | "passed" {
  if (passed[nodeId]) return "passed";
  const last = unit.lessons[unit.lessons.length - 1];
  return last && passed[last.id] ? "available" : "locked";
}

function hanziList(ids: string[]): string {
  return ids.map((id) => getLearnable(id)?.hanzi).filter(Boolean).join("、");
}

function lessonResume(unit: Unit, lesson: Lesson): Resume {
  return {
    href: `/app/lesson/${lesson.id}`,
    kind: "lesson",
    order: lesson.order,
    hanzi: hanziList([...lesson.targetWordIds, ...lesson.supportTargetIds]),
  };
}

export function resumeTarget(units: Unit[], passed: Record<string, unknown>): Resume | null {
  const open: Unit[] = [];
  for (const unit of units) {
    if (!unitUnlocked(unit, passed)) break;
    open.push(unit);
    for (const lesson of unit.lessons) {
      if (lessonStatus(unit, lesson, passed) === "available") return lessonResume(unit, lesson);
    }
  }
  for (const unit of open) {
    if (extraStatus(unit, unit.teacherTalk.id, passed) === "available") {
      return { href: `/app/talk/${unit.teacherTalk.id}`, kind: "talk", hanzi: "" };
    }
    if (extraStatus(unit, unit.review.id, passed) === "available") {
      return { href: `/app/lesson/${unit.review.id}`, kind: "review", hanzi: "" };
    }
  }
  return null;
}

export function resumeHref(units: Unit[], passed: Record<string, unknown>): string | null {
  return resumeTarget(units, passed)?.href ?? null;
}

export function unitState(unit: Unit, passed: Record<string, unknown>): "locked" | "current" | "done" {
  if (!unitUnlocked(unit, passed)) return "locked";
  if (unit.lessons.every((lesson) => passed[lesson.id])) return "done";
  return "current";
}

/** Default HSK level shown on Learn: highest level unlocked, unless the learner picked a tab. */
export function activeHskLevelFor(passed: Record<string, unknown>, picked?: 1 | 2 | 3 | null): 1 | 2 | 3 {
  if (picked) return picked;
  const levels = trackById("hsk")?.levels ?? [];
  const hsk3First = levels.find((level) => level.hskLevel === 3)?.units[0];
  if (hsk3First && unitUnlocked(hsk3First, passed)) return 3;
  const hsk2First = levels.find((level) => level.hskLevel === 2)?.units[0];
  if (hsk2First && unitUnlocked(hsk2First, passed)) return 2;
  return 1;
}
