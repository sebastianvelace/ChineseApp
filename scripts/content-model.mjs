import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

export const contentDirectory = new URL("../content/", import.meta.url);

export function walk(node, path, visit) {
  if (!node || typeof node !== "object") return;
  if (Array.isArray(node)) {
    node.forEach((item, index) => walk(item, `${path}[${index}]`, visit));
    return;
  }
  visit(node, path);
  for (const [key, value] of Object.entries(node)) walk(value, `${path}.${key}`, visit);
}

function jsonPaths(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true })
    .filter((entry) => entry.isFile() && entry.name.endsWith(".json"))
    .map((entry) => join(entry.parentPath, entry.name).slice(dir.length + 1).replaceAll("\\", "/"))
    .sort();
}

export function loadContent(dir) {
  const files = Object.fromEntries(jsonPaths(dir).filter((name) => name !== "id-index.json")
    .map((name) => [name, JSON.parse(readFileSync(join(dir, name), "utf8"))]));
  const metadata = files["tracks.json"].tracks;
  const readLevel = (trackId, id) => {
    const level = files[`levels/${id}/curriculum.json`];
    if (!level || level.id !== id || level.trackId !== trackId) throw new Error(`Invalid curriculum ${id} for track ${trackId}`);
    return level;
  };
  const tracks = metadata.map(({ id, title, description, levelIds }) => ({
    id, title, description,
    levels: levelIds.map((levelId) => readLevel(id, levelId)),
  }));
  for (const track of metadata) {
    if (!track.archivedLevelIds?.length) continue;
    tracks.push({ id: `${track.id}-archive`, levels: track.archivedLevelIds.map((id) => readLevel(track.id, id)) });
  }
  const readLevelFiles = (key) => tracks.flatMap(({ levels }) => levels.flatMap(({ id }) => files[`levels/${id}/${key}.json`][key]));
  const readings = readLevelFiles("readings");
  return {
    files,
    curriculum: { tracks },
    words: files["lexicon/words.json"].words,
    characters: files["lexicon/characters.json"].characters,
    names: files["lexicon/names.json"].names,
    points: files["grammar/points.json"].points,
    situations: files["situations.json"].situations,
    sentences: [...readLevelFiles("sentences"), ...readings.flatMap((reading) => reading.sentences)],
    dialogues: readLevelFiles("dialogues"),
    readings,
  };
}

export function indexContent(files) {
  const ids = new Map();
  const aliases = new Map();
  const problems = [];
  for (const [name, file] of Object.entries(files)) {
    walk(file, name, (node, path) => {
      if ("id" in node) {
        if (typeof node.id !== "string" || !node.id) problems.push(`${path} requires an id`);
        else if (ids.has(node.id)) problems.push(`duplicate id ${node.id} at ${ids.get(node.id)} and ${path}`);
        else ids.set(node.id, path);
      }
      for (const alias of node.legacyIds ?? []) {
        if (typeof alias !== "string" || !alias || aliases.has(alias)) problems.push(`${path} has invalid or duplicate alias ${alias}`);
        else aliases.set(alias, node.id);
      }
    });
  }
  for (const id of aliases.keys()) if (ids.has(id)) problems.push(`alias ${id} collides with a canonical id`);
  const sort = (values) => Object.fromEntries([...values].sort(([a], [b]) => a < b ? -1 : Number(a > b)));
  return { problems, idIndex: { ids: sort(ids), aliases: sort(aliases) } };
}
