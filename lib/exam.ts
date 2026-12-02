import hsk1Mocks from "@/content/exams/hsk1-mocks.json";
import hsk2Mocks from "@/content/exams/hsk2-mocks.json";
import hsk3Mocks from "@/content/exams/hsk3-mocks.json";
import { allUnits, contentTokens, findLesson, getDialogue, getLearnable, getSentence, learnableByHanzi, teachingLocations } from "./content";
import { getGrammarPoint } from "./grammar";
import { shuffle } from "./shuffle";
import type { Localized, MandarinText, Unit } from "./types";

export const HSK1_SECTIONS = [
  "listen-image", "listen-text", "listen-dialogue", "listen-question",
  "read-image", "read-reply", "read-gap", "read-question",
] as const;
export const WRITING_SECTIONS = ["write-gap", "write-word"] as const;
export const HSK2_SECTIONS = [...HSK1_SECTIONS, ...WRITING_SECTIONS] as const;
export type SectionType = typeof HSK2_SECTIONS[number];
/** A listening choice shown as text in the learner's language; the Chinese is revealed only in the review. */
export type LabelChoice = { label: Localized; reveal: MandarinText };
export type Choice = MandarinText | { picture: string; label: Localized } | LabelChoice;

/** Share of a unit exam that must be right to pass it. */
export const UNIT_EXAM_PASS = 0.8;

/** Correct answers still needed to pass, or 0 once passed. */
export function answersToPass(correct: number, total: number, passMark = UNIT_EXAM_PASS): number {
  return Math.max(0, Math.ceil(total * passMark) - correct);
}

export type ReviewRow = {
  index: number;
  type: SectionType;
  item: ExamItem;
  choices: Choice[];
  picked: number | undefined;
  written: WrittenAnswer | undefined;
  correct: boolean;
};

/** Every question with the learner's pick and the right answer, for the review after the exam. */
export function reviewExam(exam: Exam, state: Pick<Attempt, "answers" | "mode" | "written">) {
  return examItems(exam)
    .flatMap(({ type, item, choices }, index): ReviewRow[] => {
      if ((isListening(type) || isWriting(type)) && state.mode === "reading") return [];
      if (isWriting(type)) {
        const written = state.written?.[index];
        return [{ index, type, item, choices, picked: undefined, written, correct: written?.correct ?? false }];
      }
      const picked = state.answers[index];
      return [{ index, type, item, choices, picked, written: undefined, correct: picked === item.answer }];
    })
    .map((row, position) => ({ ...row, position: position + 1 }));
}

/** 1-based position within the questions active in the learner's chosen mode. */
export function examPosition(exam: Exam, state: Pick<Attempt, "cursor" | "mode">): { current: number; total: number } {
  const lCount = listeningCount(exam);
  const offset = state.mode === "reading" ? lCount : 0;
  const total = state.mode === "reading" ? readingCount(exam) : examItems(exam).length;
  return { current: state.cursor - offset + 1, total };
}

export type WrittenAnswer = { value: string; method: "stroke" | "ime"; correct: boolean };
export type ExamTimings = { listening?: number; transfer?: number; reading?: number; writing?: number };
export type ExamItem = {
  transcript?: MandarinText;
  prompt?: MandarinText;
  question?: MandarinText;
  choices?: Choice[];
  answer: number;
  blankAt?: number;
  charIndex?: number;
  charPinyin?: string;
  targetChar?: string;
  cueSlot?: string;
  meaning?: Localized;
  difficulty?: 1 | 2 | 3;
  grammarIds?: string[];
  wordIds?: string[];
};
export type Section = { type: SectionType; pool?: Choice[]; items: ExamItem[] };
export type Exam = { id: string; hskLevel?: 1 | 2 | 3; title: Localized; timings?: ExamTimings; sections: Section[] };
export type ExamMode = "timed" | "practice" | "reading";
export type ExamPhase = "listening" | "transfer" | "reading" | "writing" | "finished";
export type Attempt = {
  mode: ExamMode;
  phase: ExamPhase;
  cursor: number;
  answers: Record<number, number>;
  written?: Record<number, WrittenAnswer>;
  beganAt: number;
  finishedAt?: number;
  deadline: number | null;
};

/** Mock exams for a single HSK level (defaults to HSK 1 for existing callers). */
export function mockExams(hskLevel = 1): readonly Exam[] {
  if (hskLevel === 3) return hsk3Mocks.exams as Exam[];
  if (hskLevel === 2) return hsk2Mocks.exams as Exam[];
  if (hskLevel === 1) return hsk1Mocks.exams as Exam[];
  return [];
}

/** All published mock exams across HSK levels. */
export function allMockExams(): readonly Exam[] {
  return [...(hsk1Mocks.exams as Exam[]), ...(hsk2Mocks.exams as Exam[]), ...(hsk3Mocks.exams as Exam[])];
}

export function getMockExam(id: string): Exam | undefined {
  return allMockExams().find((exam) => exam.id === id);
}

export function isListening(type: SectionType): boolean {
  return type.startsWith("listen-");
}

export function isReading(type: SectionType): boolean {
  return type.startsWith("read-");
}

export function isWriting(type: SectionType): boolean {
  return type.startsWith("write-");
}

export function examCounts(exam: Exam): { listening: number; reading: number; writing: number; total: number } {
  const listening = listeningCount(exam);
  const reading = readingCount(exam);
  const writing = writingCount(exam);
  return { listening, reading, writing, total: listening + reading + writing };
}

export function examTimedMinutes(exam: Exam): { listening: number; transfer: number; reading: number; writing: number; total: number } {
  const level = exam.hskLevel ?? 1;
  const defaults = level >= 3
    ? { listening: 23, transfer: 3, reading: 30, writing: 20 }
    : level === 2
      ? { listening: 17, transfer: 3, reading: 25, writing: 10 }
      : { listening: 12, transfer: 3, reading: 20, writing: 0 };
  const listening = listeningCount(exam) ? (exam.timings?.listening ?? defaults.listening) : 0;
  const transfer = listeningCount(exam) && readingCount(exam) ? (exam.timings?.transfer ?? defaults.transfer) : 0;
  const reading = readingCount(exam) ? (exam.timings?.reading ?? defaults.reading) : 0;
  const writing = writingCount(exam) ? (exam.timings?.writing ?? defaults.writing) : 0;
  return { listening, transfer, reading, writing, total: listening + transfer + reading + writing };
}

export function examItems(exam: Exam) {
  return exam.sections.flatMap((section) => section.items.map((item) => ({
    type: section.type,
    item,
    choices: item.choices ?? section.pool ?? [],
  })));
}

function listeningCount(exam: Exam): number {
  return exam.sections.filter((section) => isListening(section.type)).reduce((count, section) => count + section.items.length, 0);
}

function readingCount(exam: Exam): number {
  return exam.sections.filter((section) => isReading(section.type)).reduce((count, section) => count + section.items.length, 0);
}

function writingCount(exam: Exam): number {
  return exam.sections.filter((section) => isWriting(section.type)).reduce((count, section) => count + section.items.length, 0);
}

function deadline(exam: Exam, mode: ExamMode, phase: ExamPhase, now: number): number | null {
  if (mode !== "timed" || phase === "finished") return null;
  const timings = examTimedMinutes(exam);
  const minutes = timings[phase];
  return minutes ? now + minutes * 60_000 : null;
}

export function startExam(exam: Exam, mode: ExamMode, now: number): Attempt {
  const lCount = listeningCount(exam);
  const rCount = readingCount(exam);
  const phase: ExamPhase = mode === "reading" || lCount === 0
    ? (rCount > 0 ? "reading" : "writing")
    : "listening";
  const cursor = phase === "listening" ? 0 : lCount;
  return { mode, phase, cursor, answers: {}, beganAt: now, deadline: deadline(exam, mode, phase, now) };
}

function enter(exam: Exam, state: Attempt, phase: ExamPhase, cursor: number, now: number): Attempt {
  return { ...state, phase, cursor, deadline: deadline(exam, state.mode, phase, now) };
}

function finish(state: Attempt, cursor: number, now: number): Attempt {
  return { ...state, phase: "finished", cursor, deadline: null, finishedAt: now };
}

/** Advance after collecting an answer (choice index or written response), or move to reading from the transfer screen. */
export function advanceExam(exam: Exam, state: Attempt, now: number, choice?: number, writtenInput?: WrittenAnswer): Attempt {
  if (state.phase === "finished") return state;
  if (state.deadline !== null && now >= state.deadline) return expireExam(exam, state, now);
  const lCount = listeningCount(exam);
  const rCount = readingCount(exam);
  const wCount = writingCount(exam);
  if (state.phase === "transfer") {
    if (rCount > 0) return enter(exam, state, "reading", lCount, now);
    if (wCount > 0 && state.mode !== "reading") return enter(exam, state, "writing", lCount, now);
    return finish(state, lCount, now);
  }
  const items = examItems(exam);
  const current = items[state.cursor];
  if (!current) return state;
  const cursor = state.cursor + 1;
  let updated: Attempt;
  if (isWriting(current.type)) {
    if (!writtenInput) return state;
    updated = { ...state, written: { ...state.written, [state.cursor]: writtenInput }, cursor };
  } else {
    if (choice === undefined || !current.choices[choice]) return state;
    updated = { ...state, answers: { ...state.answers, [state.cursor]: choice }, cursor };
  }
  if (state.mode === "reading" && cursor >= lCount + rCount) return finish(updated, cursor, now);
  if (cursor >= items.length) return finish(updated, cursor, now);
  if (state.phase === "listening" && cursor >= lCount) {
    if (state.mode === "timed") return enter(exam, updated, "transfer", cursor, now);
    return enter(exam, updated, rCount > 0 ? "reading" : "writing", cursor, now);
  }
  if (state.phase === "reading" && cursor >= lCount + rCount && wCount > 0) {
    return enter(exam, updated, "writing", cursor, now);
  }
  return updated;
}

export function expireExam(exam: Exam, state: Attempt, now: number): Attempt {
  if (state.deadline === null || now < state.deadline) return state;
  const lCount = listeningCount(exam);
  const rCount = readingCount(exam);
  const wCount = writingCount(exam);
  const total = examItems(exam).length;
  if (state.phase === "listening") {
    return expireExam(exam, enter(exam, state, "transfer", lCount, state.deadline), now);
  }
  if (state.phase === "transfer") {
    if (rCount > 0) return expireExam(exam, enter(exam, state, "reading", lCount, state.deadline), now);
    if (wCount > 0 && state.mode !== "reading") return expireExam(exam, enter(exam, state, "writing", lCount, state.deadline), now);
    return finish(state, total, state.deadline);
  }
  if (state.phase === "reading" && wCount > 0 && state.mode !== "reading") {
    return expireExam(exam, enter(exam, state, "writing", lCount + rCount, state.deadline), now);
  }
  return finish(state, total, state.deadline);
}

type PartScore = { correct: number; total: number };
export function scoreExam(exam: Exam, state: Attempt) {
  const sections: { listening: PartScore; reading: PartScore; writing?: PartScore } = {
    listening: { correct: 0, total: 0 },
    reading: { correct: 0, total: 0 },
  };
  const writingScore: PartScore = { correct: 0, total: 0 };
  const byType: Partial<Record<SectionType, PartScore>> = {};
  const missed = new Set<string>();
  const missedGrammar = new Set<string>();
  for (const [index, { type, item }] of examItems(exam).entries()) {
    if ((isListening(type) || isWriting(type)) && state.mode === "reading") continue;
    const row = isListening(type) ? sections.listening : isWriting(type) ? writingScore : sections.reading;
    const group = byType[type] ?? { correct: 0, total: 0 };
    byType[type] = group;
    row.total += 1;
    group.total += 1;
    const ok = isWriting(type) ? Boolean(state.written?.[index]?.correct) : state.answers[index] === item.answer;
    if (ok) {
      row.correct += 1;
      group.correct += 1;
    } else {
      for (const id of item.wordIds ?? []) missed.add(id);
      for (const id of item.grammarIds ?? []) missedGrammar.add(id);
    }
  }
  if (writingScore.total > 0) sections.writing = writingScore;
  const correct = sections.listening.correct + sections.reading.correct + writingScore.correct;
  const total = sections.listening.total + sections.reading.total + writingScore.total;
  return { sections, byType, correct, total, ratio: total ? correct / total : 0, missed: [...missed], missedGrammar: [...missedGrammar] };
}

/** Approximate HSK section scores out of 100 each (and total out of 100/200/300). */
export function examEstimatedScores(score: ReturnType<typeof scoreExam>) {
  const parts: { part: "listening" | "reading" | "writing"; score: number }[] = [];
  for (const part of ["listening", "reading", "writing"] as const) {
    const row = score.sections[part];
    if (row && row.total > 0) parts.push({ part, score: Math.round((row.correct / row.total) * 100) });
  }
  const total = parts.reduce((sum, entry) => sum + entry.score, 0);
  const maxTotal = parts.length * 100;
  return { parts, total, maxTotal };
}

export type ExamRecommendation = { unitId: string; order: number; title: Localized; focus?: Localized; href: string };

/** Recommend concrete units/grammar points to review from missed exam items. */
export function examRecommendations(missedWordIds: readonly string[], missedGrammarIds: readonly string[], max = 3): ExamRecommendation[] {
  const byUnit = new Map<string, { unit: Unit; grammarCount: number; wordCount: number; focus?: Localized }>();
  const ensureUnit = (unit: Unit) => {
    let row = byUnit.get(unit.id);
    if (!row) {
      row = { unit, grammarCount: 0, wordCount: 0 };
      byUnit.set(unit.id, row);
    }
    return row;
  };
  for (const gid of missedGrammarIds) {
    const point = getGrammarPoint(gid);
    const lessonId = point?.taughtIn?.hsk;
    const hit = lessonId ? findLesson(lessonId) : undefined;
    if (!point || !hit) continue;
    const row = ensureUnit(hit.unit);
    row.grammarCount += 1;
    row.focus ??= point.title;
  }
  for (const wid of missedWordIds) {
    const lessonId = teachingLocations(wid).hsk;
    const hit = lessonId ? findLesson(lessonId) : allUnits().find((unit) => unit.lessons.some((lesson) => lesson.targetWordIds.includes(wid) || lesson.supportTargetIds.includes(wid)))
      ? { unit: allUnits().find((unit) => unit.lessons.some((lesson) => lesson.targetWordIds.includes(wid) || lesson.supportTargetIds.includes(wid)))! }
      : undefined;
    if (!hit) continue;
    const row = ensureUnit(hit.unit);
    row.wordCount += 1;
  }
  return [...byUnit.values()]
    .sort((a, b) => (b.grammarCount * 3 + b.wordCount) - (a.grammarCount * 3 + a.wordCount) || a.unit.order - b.unit.order)
    .slice(0, max)
    .map(({ unit, focus }) => ({
      unitId: unit.id,
      order: unit.order,
      title: unit.title,
      ...(focus ? { focus } : {}),
      href: `/app/unit/${unit.id}`,
    }));
}

function lexicalChoice(text: string): MandarinText | undefined {
  const word = getLearnable(text) ?? learnableByHanzi(text);
  return word ? { hanzi: word.hanzi, pinyin: word.pinyin } : undefined;
}

/** Unit checkpoints reuse dialogue lines and cloze items from the vocabulary of that unit. */
export function buildUnitExam(unit: Unit): Exam {
  const title = unit.title;
  const lines = getDialogue(unit.review.dialogueId)?.lines ?? [];
  const available = unit.lessons.flatMap((lesson) => lesson.sentenceIds.flatMap((id) => getSentence(id) ?? []));
  // The choices are what the line means, in the learner's language: hanzi and pinyin would let them read the answer.
  const listening: ExamItem[] = lines.slice(0, 2).map((line, index) => {
    const alternatives = [...new Map(available.filter(({ hanzi, translation }) => hanzi !== line.hanzi && translation.es !== line.translation.es && translation.en !== line.translation.en)
      .map((sentence) => [sentence.translation.es, sentence])).values()];
    const asChoice = (sentence: { hanzi: string; pinyin: string; translation: Localized }): LabelChoice => ({ label: sentence.translation, reveal: { hanzi: sentence.hanzi, pinyin: sentence.pinyin } });
    const right = asChoice(line);
    const choices = shuffle([right, ...shuffle(alternatives, line.id).slice(0, 2).map(asChoice)], `${unit.id}:${index}`);
    return { transcript: line, choices, answer: choices.indexOf(right) };
  });
  const reading: ExamItem[] = unit.lessons.flatMap((lesson) => {
    const point = lesson.grammarPointId ? getGrammarPoint(lesson.grammarPointId) : undefined;
    return (point?.exercises ?? []).filter((exercise) => exercise.type === "cloze").slice(0, 1).flatMap((exercise): ExamItem[] => {
      const sentence = getSentence(exercise.sentenceId);
      if (!sentence) return [];
      const target = contentTokens(sentence)[exercise.blankAt];
      const choices = shuffle(exercise.options, exercise.sentenceId).flatMap((option) => {
        const id = contentTokens(sentence).find(({ text }) => text === option);
        const candidate = lexicalChoice(id?.wordId ?? id?.supportId ?? option);
        return [candidate ?? { hanzi: option, pinyin: id?.pinyin ?? "" }];
      });
      return [{ prompt: sentence, blankAt: exercise.blankAt, choices,
        answer: choices.findIndex((choice) => choice.hanzi === target.text), wordIds: [target.wordId ?? target.supportId ?? ""].filter(Boolean) }];
    });
  }).slice(0, 3);

  return { id: `checkpoint-${unit.id}`, title, sections: [
    { type: "listen-text", items: listening },
    { type: "read-gap", items: reading },
  ] };
}
