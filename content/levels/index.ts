import hsk25Curriculum from "./hsk1-2025/curriculum.json";
import hsk2Curriculum from "./hsk2-2025/curriculum.json";
import hsk3Curriculum from "./hsk3-2025/curriculum.json";
import ever25Curriculum from "./everyday-2025/curriculum.json";
import situationsCurriculum from "./everyday-situations-2025/curriculum.json";
import everydayCurriculum from "./everyday-1/curriculum.json";
import hsk1Curriculum from "./hsk1/curriculum.json";

/** Units and lessons ship with the app; they are small and every tab needs them. */
export const curricula = [hsk25Curriculum, hsk2Curriculum, hsk3Curriculum, ever25Curriculum, situationsCurriculum, hsk1Curriculum, everydayCurriculum];

export type LevelTextFiles = [{ sentences: unknown[] }, { dialogues: unknown[] }, { readings: unknown[] }];

// A JSON module arrives as { default } from the bundler and as the object itself in some runtimes.
const files = (parts: unknown[]) => parts.map((part) => (part as { default?: unknown }).default ?? part) as LevelTextFiles;

/**
 * Sentences, dialogues and readings are most of the course's weight, so each level is its own chunk,
 * loaded when a screen needs it (lib/course-text.ts). The order here is the course order.
 */
export const levelText: Record<string, () => Promise<LevelTextFiles>> = {
  "hsk1-2025": () => Promise.all([import("./hsk1-2025/sentences.json"), import("./hsk1-2025/dialogues.json"), import("./hsk1-2025/readings.json")]).then(files),
  "hsk2-2025": () => Promise.all([import("./hsk2-2025/sentences.json"), import("./hsk2-2025/dialogues.json"), import("./hsk2-2025/readings.json")]).then(files),
  "hsk3-2025": () => Promise.all([import("./hsk3-2025/sentences.json"), import("./hsk3-2025/dialogues.json"), import("./hsk3-2025/readings.json")]).then(files),
  "everyday-2025": () => Promise.all([import("./everyday-2025/sentences.json"), import("./everyday-2025/dialogues.json"), import("./everyday-2025/readings.json")]).then(files),
  "everyday-situations-2025": () => Promise.all([import("./everyday-situations-2025/sentences.json"), import("./everyday-situations-2025/dialogues.json"), import("./everyday-situations-2025/readings.json")]).then(files),
  hsk1: () => Promise.all([import("./hsk1/sentences.json"), import("./hsk1/dialogues.json"), import("./hsk1/readings.json")]).then(files),
  "everyday-1": () => Promise.all([import("./everyday-1/sentences.json"), import("./everyday-1/dialogues.json"), import("./everyday-1/readings.json")]).then(files),
};
