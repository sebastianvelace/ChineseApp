import mockData from "@/content/exams/hsk1-mocks.json";
import { contentTokens, getDialogue, getLearnable, getSentence, learnableByHanzi } from "./content";
import { getGrammarPoint } from "./grammar";
import { shuffle } from "./shuffle";
import type { Localized, MandarinText, Unit } from "./types";

export const HSK1_SECTIONS = [
  "listen-image", "listen-text", "listen-dialogue", "listen-question",
  "read-image", "read-reply", "read-gap", "read-question",
] as const;
export type SectionType = typeof HSK1_SECTIONS[number];
export type Choice = MandarinText | { picture: string; label: Localized };
export type ExamItem = {
  transcript?: MandarinText;
  prompt?: MandarinText;
  question?: MandarinText;
  choices?: Choice[];
  answer: number;
  blankAt?: number;
  wordIds?: string[];
};
export type Section = { type: SectionType; pool?: Choice[]; items: ExamItem[] };
export type Exam = { id: string; title: Localized; sections: Section[] };
export type ExamMode = "timed" | "practice" | "reading";
export type ExamPhase = "listening" | "transfer" | "reading" | "finished";
export type Attempt = {
  mode: ExamMode;
  phase: ExamPhase;
  cursor: number;
  answers: Record<number, number>;
  beganAt: number;
  deadline: number | null;
};

export function mockExams(): readonly Exam[] {
  return mockData.exams as Exam[];
}

export function getMockExam(id: string): Exam | undefined {
  return mockExams().find((exam) => exam.id === id);
}

export function isListening(type: SectionType): boolean {
  return type.startsWith("listen-");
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

function deadline(mode: ExamMode, phase: ExamPhase, now: number): number | null {
  const minutes = { listening: 12, transfer: 3, reading: 20, finished: 0 }[phase];
  return mode === "timed" && minutes ? now + minutes * 60_000 : null;
}

export function startExam(exam: Exam, mode: ExamMode, now: number): Attempt {
  const count = listeningCount(exam);
  const phase = mode === "reading" || count === 0 ? "reading" : "listening";
  return { mode, phase, cursor: phase === "reading" ? count : 0, answers: {}, beganAt: now, deadline: deadline(mode, phase, now) };
}

function enter(state: Attempt, phase: ExamPhase, cursor: number, now: number): Attempt {
  return { ...state, phase, cursor, deadline: deadline(state.mode, phase, now) };
}

/** Advance after collecting an answer, or move to reading from the transfer screen. */
export function advanceExam(exam: Exam, state: Attempt, now: number, choice?: number): Attempt {
  if (state.phase === "finished") return state;
  if (state.deadline !== null && now >= state.deadline) return expireExam(exam, state, now);
  const count = listeningCount(exam);
  if (state.phase === "transfer") return enter(state, "reading", count, now);
  const items = examItems(exam);
  if (choice === undefined || !items[state.cursor]?.choices[choice]) return state;
  const cursor = state.cursor + 1;
  const updated = { ...state, answers: { ...state.answers, [state.cursor]: choice }, cursor };
  if (cursor >= items.length) return enter(updated, "finished", cursor, now);
  if (state.phase === "listening" && cursor >= count) {
    return enter(updated, state.mode === "timed" ? "transfer" : "reading", cursor, now);
  }
  return updated;
}

export function expireExam(exam: Exam, state: Attempt, now: number): Attempt {
  if (state.deadline === null || now < state.deadline) return state;
  const count = listeningCount(exam);
  const total = examItems(exam).length;
  if (state.phase === "listening") {
    return expireExam(exam, enter(state, "transfer", count, state.deadline), now);
  }
  if (state.phase === "transfer") {
    return expireExam(exam, enter(state, "reading", count, state.deadline), now);
  }
  return enter(state, "finished", total, now);
}

export function scoreExam(exam: Exam, state: Attempt) {
  const sections = { listening: { correct: 0, total: 0 }, reading: { correct: 0, total: 0 } };
  const byType: Partial<Record<SectionType, { correct: number; total: number }>> = {};
  const missed = new Set<string>();
  for (const [index, { type, item }] of examItems(exam).entries()) {
    if (isListening(type) && state.mode === "reading") continue;
    const row = isListening(type) ? sections.listening : sections.reading;
    const group = byType[type] ?? { correct: 0, total: 0 };
    byType[type] = group;
    row.total += 1;
    group.total += 1;
    if (state.answers[index] === item.answer) {
      row.correct += 1;
      group.correct += 1;
    } else {
      for (const id of item.wordIds ?? []) missed.add(id);
    }
  }
  const correct = sections.listening.correct + sections.reading.correct;
  const total = sections.listening.total + sections.reading.total;
  return { sections, byType, correct, total, ratio: total ? correct / total : 0, missed: [...missed] };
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
  const listening: ExamItem[] = lines.slice(0, 2).map((line, index) => {
    const alternatives = [...new Map(available.filter(({ hanzi }) => hanzi !== line.hanzi)
      .map((sentence) => [sentence.hanzi, sentence])).values()];
    const choices = shuffle([line, ...shuffle(alternatives, line.id).slice(0, 2)], `${unit.id}:${index}`);
    return { transcript: line, choices, answer: choices.indexOf(line) };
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
