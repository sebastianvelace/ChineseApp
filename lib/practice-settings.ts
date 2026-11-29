import type { CardType } from "./srs";

export type AnswerMode = "quiz" | "type" | "classic";

export type PracticeSettings = {
  /** FSRS target probability of recall at the due date. */
  retention: number;
  /** New cards allowed into Practice per day. */
  newPerDay: number;
  /** Cards shown in one session. */
  sessionSize: number;
  cardTypes: Record<CardType, boolean>;
  /** quiz: pick from choices. type: type the pinyin or meaning. classic: reveal, then grade yourself. */
  answerMode: AnswerMode;
};

export const ALL_CARD_TYPES: CardType[] = ["meaning", "pinyin", "hanzi", "listen", "write"];
export const RETENTION_CHOICES = [0.8, 0.85, 0.9, 0.95] as const;
export const NEW_PER_DAY_CHOICES = [0, 5, 10, 20, 30] as const;
export const SESSION_SIZE_CHOICES = [10, 20, 30, 50] as const;

export function defaultPracticeSettings(): PracticeSettings {
  return {
    retention: 0.9,
    newPerDay: 10,
    sessionSize: 20,
    cardTypes: { meaning: true, pinyin: true, hanzi: true, listen: false, write: false },
    answerMode: "quiz",
  };
}

function pick<T extends number>(value: unknown, choices: readonly T[], fallback: T): T {
  return typeof value === "number" && (choices as readonly number[]).includes(value) ? (value as T) : fallback;
}

export function normalizePracticeSettings(value: unknown): PracticeSettings {
  const base = defaultPracticeSettings();
  if (typeof value !== "object" || value === null) return base;
  const row = value as Record<string, unknown>;
  const types = typeof row.cardTypes === "object" && row.cardTypes !== null ? (row.cardTypes as Record<string, unknown>) : {};
  const cardTypes = Object.fromEntries(
    ALL_CARD_TYPES.map((type) => [type, typeof types[type] === "boolean" ? types[type] : base.cardTypes[type]]),
  ) as Record<CardType, boolean>;
  if (!ALL_CARD_TYPES.some((type) => cardTypes[type])) cardTypes.meaning = true;
  return {
    retention: pick(row.retention, RETENTION_CHOICES, 0.9),
    newPerDay: pick(row.newPerDay, NEW_PER_DAY_CHOICES, 10),
    sessionSize: pick(row.sessionSize, SESSION_SIZE_CHOICES, 20),
    cardTypes,
    answerMode: row.answerMode === "classic" || row.answerMode === "type" ? row.answerMode : "quiz",
  };
}

export function enabledCardTypes(settings: PracticeSettings): CardType[] {
  return ALL_CARD_TYPES.filter((type) => settings.cardTypes[type]);
}
