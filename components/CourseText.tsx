"use client";

import type { ReactNode } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { useCourseText } from "@/lib/use-course-text";

/** Renders its children once the course text they read (sentences, dialogues, readings) has loaded. */
export function CourseText({ levels, children }: { levels?: readonly string[]; children: ReactNode }) {
  return useCourseText(levels) ? <>{children}</> : <LoadingRows />;
}
