import { curricula, levelText } from "@/content/levels";

/**
 * The course's sentences, dialogues and readings, loaded one level at a time.
 * Lists, progress and navigation only need the curricula; screens that show Chinese text
 * (lessons, the reader, exams, word pages) wait for their levels with `useCourseText` (lib/use-course-text.ts).
 */
export type LevelText = { id: string; sentences: unknown[]; dialogues: unknown[]; readings: unknown[] };

export const COURSE_LEVEL_IDS: readonly string[] = curricula.map(({ id }) => id);

const loaded = new Map<string, LevelText>();
const pending = new Map<string, Promise<void>>();
const listeners = new Set<() => void>();
let version = 0;

/** Loaded levels in course order, whatever order they arrived in. */
export function loadedLevelText(): LevelText[] {
  return COURSE_LEVEL_IDS.flatMap((id) => loaded.get(id) ?? []);
}

/** Changes every time a level arrives, so derived indexes know to rebuild. */
export function courseTextVersion(): number {
  return version;
}

export function hasCourseText(ids: readonly string[] = COURSE_LEVEL_IDS): boolean {
  return ids.every((id) => loaded.has(id) || !(id in levelText));
}

export function loadCourseText(ids: readonly string[] = COURSE_LEVEL_IDS): Promise<void> {
  return Promise.all(ids.map((id) => {
    if (loaded.has(id) || !(id in levelText)) return Promise.resolve();
    const running = pending.get(id);
    if (running) return running;
    const task = levelText[id]().then(([{ sentences }, { dialogues }, { readings }]) => {
      pending.delete(id);
      registerLevelText({ id, sentences, dialogues, readings });
    }, (error: unknown) => {
      pending.delete(id);
      throw error;
    });
    pending.set(id, task);
    return task;
  })).then(() => undefined);
}

/** Adds one level's text. Tests and scripts that read files directly use it instead of loading. */
export function registerLevelText(text: LevelText): void {
  loaded.set(text.id, text);
  version += 1;
  for (const listener of listeners) listener();
}

export function subscribeCourseText(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
