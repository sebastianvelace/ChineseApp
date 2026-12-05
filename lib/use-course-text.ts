"use client";

import { useEffect, useSyncExternalStore } from "react";
import { COURSE_LEVEL_IDS, hasCourseText, loadCourseText, subscribeCourseText } from "./course-text";

/** True once the given levels (all of them by default) are loaded; starts loading them. */
export function useCourseText(ids?: readonly string[]): boolean {
  const key = (ids ?? COURSE_LEVEL_IDS).join(",");
  const ready = useSyncExternalStore(subscribeCourseText, () => hasCourseText(key.split(",")), () => false);
  useEffect(() => {
    void loadCourseText(key.split(",")).catch(() => undefined);
  }, [key]);
  return ready;
}
