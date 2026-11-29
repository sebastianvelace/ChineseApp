import lexicon from "@/content/lexicon/words.json";

const canonicalByLegacy = new Map(lexicon.words.flatMap(({ id, legacyIds }) => legacyIds.map((legacyId) => [legacyId, id] as const)));

/** Old links, saved records and callers can still use the identifiers shipped before v3. */
export function canonicalContentId(id: string): string {
  return canonicalByLegacy.get(id) ?? id;
}
