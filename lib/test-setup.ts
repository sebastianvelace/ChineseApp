// Unit tests read sentences and readings synchronously, so every level is registered before any test runs.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COURSE_LEVEL_IDS, registerLevelText } from "./course-text";

const read = (level: string, kind: string) => JSON.parse(readFileSync(join(__dirname, "../content/levels", level, `${kind}.json`), "utf8"))[kind];
for (const id of COURSE_LEVEL_IDS) {
  registerLevelText({ id, sentences: read(id, "sentences"), dialogues: read(id, "dialogues"), readings: read(id, "readings") });
}
