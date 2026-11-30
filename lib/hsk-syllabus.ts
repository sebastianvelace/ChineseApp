import type { LexiconItem } from "./types";

type SyllabusItem = Pick<LexiconItem, "id" | "hanzi" | "tags">;

/** Expand the spelling alternatives in one syllabus row without combining distinct rows. */
export function syllabusForms(row: string): string[] {
  const unqualified = row.replace(/\d+$/, "");
  return unqualified.split(/[/／]/).flatMap((form) => {
    const optional = /[（(]([^）)]+)[）)]/.exec(form);
    if (!optional) return [form];
    return [form, ...["", optional[1]].flatMap((part) => syllabusForms(form.replace(optional[0], part)))];
  });
}

export function resolveSyllabusRows(rows: readonly string[], words: readonly SyllabusItem[], level: number) {
  const entries = rows.map((official) => ({ official, canonicalIds: [] as string[], variantIds: [] as string[] }));
  const byCanonicalId = new Map<string, (typeof entries)[number]>();
  for (const { id, hanzi, tags } of words) {
    if (tags.hsk2025Level !== level) continue;
    const entry = entries[(tags.hsk2025Index ?? 0) - 1];
    if (!entry || !syllabusForms(entry.official).includes(hanzi)) {
      throw new Error(`${id} does not match syllabus HSK ${level} word ${tags.hsk2025Index}`);
    }
    entry.canonicalIds.push(id);
    byCanonicalId.set(id, entry);
  }
  for (const { id, hanzi, tags } of words) {
    const entry = byCanonicalId.get(tags.hsk2025VariantOf ?? "");
    if (!entry) continue;
    if (!syllabusForms(entry.official).includes(hanzi)) {
      throw new Error(`${id} is not a spelling of ${entry.official}`);
    }
    entry.variantIds.push(id);
  }
  return entries;
}
