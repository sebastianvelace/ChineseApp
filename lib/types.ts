export type Locale = "en" | "es";
export type Localized = { en: string; es: string };

export type Token = {
  kind: string;
  text: string;
  pinyin?: string;
  wordId?: string;
  supportId?: string;
  variantOf?: string;
};

export type MandarinText = { hanzi: string; pinyin: string; tokens?: Token[] };

export type Sentence = {
  id: string;
  hanzi: string;
  pinyin: string;
  translation: Localized;
  tokens: Token[];
  speaker?: string;
  level?: string;
  grammarIds?: string[];
  review?: "ok" | "pending";
  audio?: AudioRef | null;
  /** Other correct ways to write the sentence. A build distractor may never appear in one. */
  acceptedAnswers?: string[];
};

export type AudioRef = { normal: string; slow: string };

export type Sense = {
  id: string;
  pos: string;
  level: number;
  gloss: Localized;
  dictionaryExample?: {
    translation: Localized;
    lines: { hanzi: string; pinyin: string; speaker: string | null; tokens?: Token[] }[];
  };
};

export type Syllable = { hanzi: string; pinyin: string; numbered: string; tone: number; erhua: boolean };

export type LexiconItem = {
  id: string;
  legacyIds: string[];
  kind: "hsk" | "support";
  hanzi: string;
  trad: string;
  pinyin: string;
  pinyinNumbered: string;
  pinyinSpoken: string;
  variants?: Record<string, string>;
  syllables: Syllable[];
  pos: string[];
  senses?: Sense[];
  gloss?: Localized;
  srs?: boolean;
  teachSentenceId?: string | null;
  measureWords: unknown[];
  tags: { hsk2025Level?: number; hsk2025Index?: number; hsk20Level?: number; gf2021Level?: number; hsk2025VariantOf?: string };
  audio?: AudioRef | null;
  review?: "ok" | "pending";
};

export type Lesson = {
  id: string;
  kind: "lesson";
  order: number;
  presentation: "standard" | "set";
  title: Localized;
  targetWordIds: string[];
  supportTargetIds: string[];
  grammar: { id: string; pattern: string; title: Localized; body: Localized };
  sentenceIds: string[];
  estimatedMinutes: number;
  writing?: string[];
  grammarPointId?: string;
  /** Further points taught in the same lesson, after the main one. */
  extraGrammarPointIds?: string[];
};

export type Talk = {
  id: string;
  kind: "teacherTalk";
  title: Localized;
  body: Localized;
  checks: { id: string; prompt: Localized; answer: string }[];
  estimatedMinutes: number;
};

export type Review = {
  id: string;
  kind: "review";
  title: Localized;
  sentenceIds: string[];
  dialogueId: string;
  estimatedMinutes: number;
};

export type Unit = {
  id: string;
  slug: string;
  trackId: string;
  levelId: string;
  order: number;
  title: Localized;
  icon: string;
  color: string;
  requiresUnitId: string | null;
  lessons: Lesson[];
  teacherTalk: Talk;
  review: Review;
};

export type Track = {
  id: string;
  title: Localized;
  description?: Localized;
  levels: { id: string; hskLevel: number; title: Localized; wordCount?: number; units: Unit[] }[];
};

export type Learnable = {
  id: string;
  hanzi: string;
  pinyin: string;
  pinyinNumbered: string;
  pinyinSpoken: string;
  gloss: Localized;
  senses: Sense[];
  teachSentenceId: string | null;
};

export type TeachItem = { type: "teach"; itemId: string; showGrammar: boolean; exampleId?: string };
export type TeachSetItem = { type: "teach-set"; itemIds: string[]; showGrammar: boolean; exampleIds: Record<string, string> };
export type MeaningItem = { type: "meaning"; itemId: string; options: string[] };
export type PinyinItem = { type: "pinyin"; itemId: string; options: string[] };
/** order shuffles tile indexes; indexes past the sentence length are the `extras` distractors. */
export type BuildItem = { type: "build"; sentenceId: string; order: number[]; extras: string[] };
export type BlankItem = { type: "blank"; sentenceId: string; blankAt: number; options: string[] };
export type SentenceChoiceItem = { type: "choose-sentence"; sentenceId: string; options: string[] };
export type LineItem = { type: "line"; sentenceId: string };
export type ToneItem = { type: "tone"; itemId: string; tone: number };
export type RadicalItem = { type: "radical"; char: string; radicalId: string; itemId: string; options: string[] };
export type ComponentItem = { type: "component"; char: string; itemId: string; pattern: string; answer: string; options: string[] };
export type StrokeItem = { type: "stroke"; char: string; itemId?: string };
export type WriteSentenceItem = {
  type: "write-sentence";
  sentenceId: string;
  char: string;
  charPinyin: string;
  itemId?: string;
  blankAt: number;
  charIndex: number;
};
export type MatchItem = { type: "match"; itemIds: string[] };
export type DescribeImageItem = {
  type: "describe-image";
  itemId: string;
  sentenceId: string;
  picture: string;
};

export type ExerciseItem =
  | TeachItem
  | TeachSetItem
  | MeaningItem
  | PinyinItem
  | BuildItem
  | BlankItem
  | SentenceChoiceItem
  | LineItem
  | ToneItem
  | RadicalItem
  | ComponentItem
  | StrokeItem
  | WriteSentenceItem
  | DescribeImageItem
  | MatchItem;

export function isGraded(item: ExerciseItem): boolean {
  return (
    item.type === "meaning" ||
    item.type === "pinyin" ||
    item.type === "build" ||
    item.type === "blank" ||
    item.type === "choose-sentence" ||
    item.type === "tone" ||
    item.type === "radical" ||
    item.type === "component" ||
    item.type === "stroke" ||
    item.type === "write-sentence" ||
    item.type === "describe-image" ||
    item.type === "match"
  );
}
