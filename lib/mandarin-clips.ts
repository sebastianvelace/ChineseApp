import starter from "@/public/audio/mandarin/starter-v2/index.json";
import course from "./mandarin-course-index.json";
import { mandarinCue, mandarinKey, normalizeMandarinText } from "./mandarin-key";

const courseKeys = new Set(course);
export const hasBundledMandarin = courseKeys.size > 0 || Object.keys(starter).length > 0;

export function mandarinClip(text: string, pronunciation?: string): string | undefined {
  const normalized = normalizeMandarinText(text);
  if (!normalized) return undefined;
  if (pronunciation) {
    const variant = mandarinKey(mandarinCue(normalized, pronunciation));
    if (courseKeys.has(variant)) return `/audio/mandarin/course-v1/${variant}.mp3`;
  }
  if (Object.hasOwn(starter, normalized)) {
    return `/audio/mandarin/starter-v2/${starter[normalized as keyof typeof starter]}`;
  }
  const key = mandarinKey(normalized);
  if (courseKeys.has(key)) return `/audio/mandarin/course-v1/${key}.mp3`;
}
