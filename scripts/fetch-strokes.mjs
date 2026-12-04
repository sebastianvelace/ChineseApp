import { access, readFile, readdir, writeFile } from "node:fs/promises";

const source = "https://raw.githubusercontent.com/chanind/hanzi-writer-data/68d10a4b21150cae5e1ebbd223eed289cf32d90c/data";
const official = new URL("../data/official/hsk2025/", import.meta.url);
const directory = new URL("../public/strokes/", import.meta.url);
const lexiconPath = new URL("../content/lexicon/characters.json", import.meta.url);
const required = new Set();
for (const list of ["handwriting-L1-2.txt", "handwriting-L3.txt"]) {
  for (const char of (await readFile(new URL(list, official), "utf8")).trim().split(/\s+/u)) {
    if (!/^\p{Script=Han}$/u.test(char)) throw new Error(`Invalid writing character in ${list}: ${char}`);
    required.add(char);
  }
}
// Characters the visual guides animate are kept offline too.
const guides = new URL("../content/guides/", import.meta.url);
for (const file of await readdir(guides)) {
  const guide = JSON.parse(await readFile(new URL(file, guides), "utf8"));
  for (const item of guide.pages.flatMap((page) => page.items)) if (item.strokes) required.add(item.strokes);
}

const pending = [];
for (const char of required) {
  try {
    await access(new URL(`${encodeURIComponent(char)}.json`, directory));
  } catch (error) {
    if (error.code !== "ENOENT") throw error;
    pending.push(char);
  }
}

const results = await Promise.allSettled(Array.from({ length: Math.min(8, pending.length) }, async () => {
  for (let char = pending.pop(); char; char = pending.pop()) {
    const filename = `${encodeURIComponent(char)}.json`;
    const response = await fetch(`${source}/${filename}`, { signal: AbortSignal.timeout(20_000) });
    if (!response.ok) throw new Error(`${char}: HTTP ${response.status}`);
    const data = await response.json();
    if (!data.strokes?.length || data.strokes.length !== data.medians?.length) throw new Error(`Invalid stroke data for ${char}`);
    await writeFile(new URL(filename, directory), JSON.stringify(data) + "\n", { flag: "wx" });
  }
}));
const failures = results.filter((result) => result.status === "rejected");
if (failures.length) throw new AggregateError(failures.map(({ reason }) => reason), "Some strokes could not be downloaded");

const files = await readdir(directory);
const glyphs = files.flatMap((file) => /^\p{Script=Han}\.json$/u.test(file) ? [file.slice(0, -5)] : []).sort();
const available = new Set(glyphs);
const catalog = JSON.parse(await readFile(lexiconPath, "utf8"));
for (const row of catalog.characters) row.strokeData = available.has(row.hanzi);
await writeFile(lexiconPath, JSON.stringify(catalog, null, 2) + "\n");
await writeFile(new URL("index.json", directory), JSON.stringify(glyphs, null, 2) + "\n");
console.log(`Stroke index contains ${glyphs.length} characters and all ${required.size} required HSK 1–3 writing characters.`);
