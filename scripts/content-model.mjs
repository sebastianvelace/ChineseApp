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
  const tracks = files["tracks.json"].tracks.map(({ levelIds, ...track }) => ({
    ...track,
    levels: levelIds.map((id) => {
      const level = files[`levels/${id}/curriculum.json`];
      if (!level || level.id !== id || level.trackId !== track.id) throw new Error(`Invalid curriculum ${id} for track ${track.id}`);
      return level;
    }),
  }));
  const readLevelFiles = (key) => tracks.flatMap(({ levels }) => levels.flatMap(({ id }) => files[`levels/${id}/${key}.json`][key]));
  return {
    files,
    curriculum: { tracks },
    words: files["lexicon/words.json"].words,
    characters: files["lexicon/characters.json"].characters,
    names: files["lexicon/names.json"].names,
    points: files["grammar/points.json"].points,
    situations: files["situations.json"].situations,
    sentences: readLevelFiles("sentences"),
    dialogues: readLevelFiles("dialogues"),
    readings: readLevelFiles("readings"),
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
