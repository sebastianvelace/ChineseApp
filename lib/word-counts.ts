import { lessonTargets } from "./assemble";
import { wordsSeen } from "./content";
import type { ProgressState } from "./progress-rules";
import { canTestLesson } from "./unlock";
import type { Unit } from "./types";

/**
 * How many words the learner has met, and how that lines up with the course they are following.
 * `seen` is the single count Practice and Learn both show. Words restored from older versions of
 * the course (or added from a reading) count as seen even when their lesson here is not passed yet:
 * those words are `elsewhere`, and the lessons they fill can be skipped with the lesson check.
 */
export function wordCounts(state: { seen: readonly { id: string }[]; passed: ProgressState["passed"] }, units: readonly Unit[]) {
  const seen = new Set(wordsSeen(state.seen.map((row) => row.id)));
  const taught = new Set(units.flatMap((unit) => unit.lessons).filter((lesson) => state.passed[lesson.id]).flatMap(lessonTargets));
  const inPath = [...seen].filter((id) => taught.has(id)).length;
  const skippable = units.flatMap((unit) => unit.lessons.filter((lesson) => canTestLesson(unit, lesson, state.passed, seen)));
  return { seen: seen.size, inPath, elsewhere: seen.size - inPath, skippableLessons: skippable.length };
}
