import initialsFinalsJson from "@/content/guides/initials-finals.json";
import measureWordsJson from "@/content/guides/measure-words.json";
import radicalsCoreJson from "@/content/guides/radicals-core.json";
import radicalsMoreJson from "@/content/guides/radicals-more.json";
import strokeOrderJson from "@/content/guides/stroke-order.json";
import structuresBasicJson from "@/content/guides/structures-basic.json";
import structuresHsk3Json from "@/content/guides/structures-hsk3.json";
import tonesVowelsJson from "@/content/guides/tones-vowels.json";
import twinsNatureJson from "@/content/guides/twins-nature.json";
import twinsObjectsJson from "@/content/guides/twins-objects.json";
import twinsPeopleJson from "@/content/guides/twins-people.json";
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
  /** A character whose stroke order is animated next to the rule. */
  strokes?: string;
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
  /** rows: one rule per row with its explanation. grid: compact tiles, one sound each. compare: look-alike characters side by side. */
  layout: "rows" | "grid" | "compare";
  items: GuideItem[];
  tip?: Localized;
};

export type Guide = {
  id: string;
  folder: GuideFolderId;
  /** The sheet number from the source plan, e.g. "2.1". */
  number: string;
  /** Sheets tied to one HSK level are listed under that level, not under Fundamentals. */
  level?: 1 | 2 | 3;
  title: Localized;
  summary: Localized;
  /** A study tip for the whole sheet, shown under its title. */
  note?: Localized;
  pages: GuidePage[];
};

export type GuideFolderId = "pronunciation" | "radicals" | "strokes" | "twins" | "structures" | "classifiers";

export type GuideFolder = { id: GuideFolderId; title: Localized };

const FOLDERS: GuideFolder[] = [
  { id: "pronunciation", title: { en: "Pronunciation, tones and pinyin", es: "Pronunciación, tonos y pinyin" } },
  { id: "radicals", title: { en: "Radicals and picture characters", es: "Radicales y pictogramas" } },
  { id: "strokes", title: { en: "Stroke order and handwriting", es: "Orden de trazos y caligrafía" } },
  { id: "twins", title: { en: "Twin characters", es: "Caracteres gemelos" } },
  { id: "structures", title: { en: "Sentence structures", es: "Estructuras de oración" } },
  { id: "classifiers", title: { en: "Measure words and time", es: "Clasificadores y tiempo" } },
];

// One JSON file per sheet: adding a sheet is one file plus one line here.
const GUIDES: Guide[] = [
  tonesVowelsJson,
  initialsFinalsJson,
  radicalsCoreJson,
  radicalsMoreJson,
  strokeOrderJson,
  twinsPeopleJson,
  twinsNatureJson,
  twinsObjectsJson,
  structuresBasicJson,
  structuresHsk3Json,
  measureWordsJson,
] as Guide[];

export function allGuides(): readonly Guide[] {
  return GUIDES;
}

export function getGuide(id: string): Guide | undefined {
  return GUIDES.find((guide) => guide.id === id);
}

/** Fundamentals: folders of sheets that belong to no HSK level, each with its sheets in plan order. */
export function guideFolders(): { folder: GuideFolder; guides: Guide[] }[] {
  return FOLDERS.map((folder) => ({ folder, guides: GUIDES.filter((guide) => guide.folder === folder.id && !guide.level) })).filter((group) => group.guides.length > 0);
}

/** Review sheets that summarise one HSK level, in plan order. */
export function guidesForLevel(level: number): Guide[] {
  return GUIDES.filter((guide) => guide.level === level);
}

export type TwinGroup = {
  guide: Guide;
  /** 0-based page of the group inside its sheet. */
  page: number;
  /** The look-alikes, without the character asked about. */
  others: GuideExample[];
};

let twinIndex: Map<string, TwinGroup[]> | undefined;

/** Look-alike groups a character belongs to, from the twin-character sheets. */
export function twinsOf(char: string): TwinGroup[] {
  if (!twinIndex) {
    twinIndex = new Map();
    for (const guide of GUIDES) {
      guide.pages.forEach((sheet, page) => {
        if (sheet.layout !== "compare") return;
        const members = sheet.items.flatMap((item) => item.examples);
        for (const member of members) {
          const groups = twinIndex!.get(member.hanzi) ?? [];
          groups.push({ guide, page, others: members.filter((other) => other.hanzi !== member.hanzi) });
          twinIndex!.set(member.hanzi, groups);
        }
      });
    }
  }
  return twinIndex.get(char) ?? [];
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
