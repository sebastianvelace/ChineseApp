import initialsFinalsJson from "@/content/guides/initials-finals.json";
import tonesVowelsJson from "@/content/guides/tones-vowels.json";
import type { Localized } from "./types";

/** A tappable example: the hanzi is what the voice reads, so tone changes come out right. */
export type GuideExample = {
  hanzi: string;
  /** Written (citation) pinyin, as dictionaries and textbooks print it. */
  pinyin: string;
  /** How it is actually said when a tone change applies, e.g. 你好 → ní hǎo. */
  spoken?: string;
  /** The sound this example illustrates, e.g. "an" or "qu = qü". */
  label?: string;
  gloss?: Localized;
};

export type GuideItem = {
  id: string;
  /** The headline sound or rule: "mā", "b p m f", "3 + 3". */
  label: string;
  /** Hanzi the voice reads when the label itself is tapped (mā → 妈). */
  say?: string;
  /** Pitch path on the 1–5 scale used by Chao tone letters, e.g. [2, 1, 4]. */
  contour?: number[];
  /** No equivalent in the learner's own language: flag it. */
  tricky?: boolean;
  title?: Localized;
  body?: Localized;
  examples: GuideExample[];
};

export type GuidePage = {
  id: string;
  title: Localized;
  intro?: Localized;
  /** rows: one rule per row with its explanation. grid: compact tiles, one sound each. */
  layout: "rows" | "grid";
  items: GuideItem[];
  tip?: Localized;
};

export type Guide = {
  id: string;
  folder: GuideFolderId;
  /** The sheet number from the source plan, e.g. "2.1". */
  number: string;
  title: Localized;
  summary: Localized;
  pages: GuidePage[];
};

export type GuideFolderId = "pronunciation";

export type GuideFolder = { id: GuideFolderId; title: Localized };

const FOLDERS: GuideFolder[] = [
  { id: "pronunciation", title: { en: "Pronunciation, tones and pinyin", es: "Pronunciación, tonos y pinyin" } },
];

// One JSON file per sheet: adding a sheet is one file plus one line here.
const GUIDES: Guide[] = [tonesVowelsJson, initialsFinalsJson] as Guide[];

export function allGuides(): readonly Guide[] {
  return GUIDES;
}

export function getGuide(id: string): Guide | undefined {
  return GUIDES.find((guide) => guide.id === id);
}

/** Folders that have at least one sheet, each with its sheets in plan order. */
export function guideFolders(): { folder: GuideFolder; guides: Guide[] }[] {
  return FOLDERS.map((folder) => ({ folder, guides: GUIDES.filter((guide) => guide.folder === folder.id) })).filter((group) => group.guides.length > 0);
}

/** Clamp a page number read from the URL to the guide's pages (0-based). */
export function pageIndex(guide: Guide, raw: string | null | undefined): number {
  const value = Number.parseInt(raw ?? "", 10);
  if (!Number.isFinite(value)) return 0;
  return Math.min(guide.pages.length - 1, Math.max(0, value - 1));
}

/** SVG points for a tone contour inside a width × height box; level 5 is the top. */
export function contourPoints(contour: readonly number[], width: number, height: number, pad = 4): string {
  if (contour.length === 0) return "";
  const step = contour.length > 1 ? (width - pad * 2) / (contour.length - 1) : 0;
  const y = (level: number) => pad + ((5 - level) / 4) * (height - pad * 2);
  return contour.map((level, index) => `${round(pad + step * index)},${round(y(level))}`).join(" ");
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
