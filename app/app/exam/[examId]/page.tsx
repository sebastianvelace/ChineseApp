"use client";

import { CourseText } from "@/components/CourseText";

import { useParams, useRouter } from "next/navigation";
import { ExamPlayer } from "@/components/ExamPlayer";
import { LoadingRows } from "@/components/LoadingRows";
import { keepsCards } from "@/lib/content";
import { getMockExam } from "@/lib/exam";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

function MockExamPageContent() {
  const { examId } = useParams<{ examId: string }>();
  const router = useRouter();
  const t = useT();
  const { ready, passNode } = useProgress();
  const exam = getMockExam(examId);
  if (!ready) return <LoadingRows />;
  if (!exam) return <p className="p-6">{t("missing.unit")}</p>;
  return <ExamPlayer key={exam.id} exam={exam}
    onComplete={(score, mode) => {
      if (mode === "reading") return;
      const missed = score.missed.filter((id) => keepsCards(id));
      passNode(exam.id, "mock", { ...score, itemIds: missed, ratings: missed.map((itemId) => ({ itemId, rating: 1 })) });
    }}
    onExit={() => router.push("/app/learn")} />;
}

export default function MockExamPage() {
  return <CourseText><MockExamPageContent /></CourseText>;
}
