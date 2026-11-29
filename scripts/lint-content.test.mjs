import { mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const script = fileURLToPath(new URL("./lint-content.mjs", import.meta.url));
const dir = mkdtempSync(join(tmpdir(), "hanlu-lint-"));
writeFileSync(join(dir, "hsk1-words.json"), JSON.stringify({ words: [{ id: "only", hskIndex: 1, hanzi: "一" }], support: [] }));
writeFileSync(join(dir, "curriculum.json"), JSON.stringify({ tracks: [] }));
writeFileSync(join(dir, "hsk1-sentences.json"), JSON.stringify({ sentences: [], dialogues: [] }));
writeFileSync(join(dir, "radicals.json"), JSON.stringify({ radicals: [] }));
writeFileSync(join(dir, "id-index.json"), JSON.stringify({ ids: {} }));

const result = spawnSync(process.execPath, [script, dir], { encoding: "utf8" });
if (result.status === 0) {
  console.error("broken fixture was accepted");
  process.exit(1);
}
if (!result.stderr.includes("expected 150 words")) {
  console.error(result.stderr);
  console.error("broken fixture did not report the word count");
  process.exit(1);
}
console.log("broken fixture rejected");

// i+1: a lesson sentence that uses a word taught only in a later lesson is rejected.
const early = mkdtempSync(join(tmpdir(), "hanlu-lint-i1-"));
const lesson = (id, words, sentenceIds) => ({ id, targetWordIds: words, supportTargetIds: [], sentenceIds });
writeFileSync(join(early, "hsk1-words.json"), JSON.stringify({ words: [], support: [] }));
writeFileSync(
  join(early, "curriculum.json"),
  JSON.stringify({ tracks: [{ id: "hsk", levels: [{ id: "hsk1", units: [{ id: "u1", lessons: [lesson("l1", ["w-ni"], ["s1"]), lesson("l2", ["w-hao"], [])] }] }] }] }),
);
writeFileSync(
  join(early, "hsk1-sentences.json"),
  JSON.stringify({ sentences: [{ id: "s1", tokens: [{ kind: "word", text: "你", wordId: "w-ni" }, { kind: "word", text: "好", wordId: "w-hao" }] }], dialogues: [] }),
);
writeFileSync(join(early, "radicals.json"), JSON.stringify({ radicals: [] }));
writeFileSync(join(early, "id-index.json"), JSON.stringify({ ids: {} }));
writeFileSync(join(early, "readings.json"), JSON.stringify({ readings: [] }));
writeFileSync(join(early, "names.json"), JSON.stringify({ names: [] }));
const i1 = spawnSync(process.execPath, [script, early], { encoding: "utf8" });
if (!i1.stderr.includes("l1 sentence s1 uses 好 (w-hao) before it is taught")) {
  console.error(i1.stderr);
  console.error("a word used before it is taught was not reported");
  process.exit(1);
}
console.log("untaught word rejected");
