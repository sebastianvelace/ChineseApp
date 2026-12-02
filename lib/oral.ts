import hsk3Oral from "@/content/exams/hsk3-oral.json";
import type { Localized, MandarinText } from "./types";

export type OralPart = "repeat" | "describe" | "respond";

export type OralItem = {
  id: string;
  part: OralPart;
  recordSeconds: number;
  prepSeconds?: number;
  transcript?: MandarinText;
  picture?: string;
  sceneHint?: Localized;
  keywords?: string[];
  question?: MandarinText;
  model?: MandarinText;
  difficulty: 1 | 2 | 3;
  grammarIds: string[];
  wordIds: string[];
};

export type OralExam = {
  id: string;
  hskLevel: 3;
  title: Localized;
  estimatedMinutes: number;
  items: OralItem[];
};

export type OralAnswer = {
  itemId: string;
  method: "mic" | "self";
  criteria: [boolean, boolean, boolean];
  passed: boolean;
};

export function allOralExams(): readonly OralExam[] {
  return hsk3Oral.exams as OralExam[];
}

export function getOralExam(id: string): OralExam | undefined {
  return allOralExams().find((exam) => exam.id === id);
}

export function oralCounts(exam: OralExam): { repeat: number; describe: number; respond: number; total: number } {
  const counts = { repeat: 0, describe: 0, respond: 0 };
  for (const item of exam.items) {
    counts[item.part] += 1;
  }
  return { ...counts, total: exam.items.length };
}

export function oralRubricKeys(part: OralPart): [string, string, string] {
  if (part === "repeat") {
    return ["oral.rubric.repeat1", "oral.rubric.repeat2", "oral.rubric.repeat3"];
  }
  if (part === "describe") {
    return ["oral.rubric.describe1", "oral.rubric.describe2", "oral.rubric.describe3"];
  }
  return ["oral.rubric.respond1", "oral.rubric.respond2", "oral.rubric.respond3"];
}

export function scoreOralExam(exam: OralExam, answers: Readonly<Record<string, OralAnswer>>) {
  const byPart: Record<OralPart, { passed: number; total: number }> = {
    repeat: { passed: 0, total: 0 },
    describe: { passed: 0, total: 0 },
    respond: { passed: 0, total: 0 },
  };
  const missedWords = new Set<string>();
  const missedGrammar = new Set<string>();
  let passed = 0;

  for (const item of exam.items) {
    byPart[item.part].total += 1;
    const answer = answers[item.id];
    if (answer?.passed) {
      passed += 1;
      byPart[item.part].passed += 1;
    } else {
      for (const wid of item.wordIds) missedWords.add(wid);
      for (const gid of item.grammarIds) missedGrammar.add(gid);
    }
  }

  const total = exam.items.length;
  const ratio = total ? passed / total : 0;
  return {
    passed,
    total,
    ratio,
    estimatedScore: Math.round(ratio * 100),
    byPart,
    missed: [...missedWords],
    missedGrammar: [...missedGrammar],
  };
}
