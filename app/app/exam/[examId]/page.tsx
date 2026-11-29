"use client";

import { useParams, useRouter } from "next/navigation";
import { ExamPlayer } from "@/components/ExamPlayer";
import { LoadingRows } from "@/components/LoadingRows";
import { getMockExam } from "@/lib/exam";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

export default function MockExamPage() {
  const { examId } = useParams<{ examId: string }>();
  const router = useRouter();
  const t = useT();
  const { ready, passNode } = useProgress();
  const exam = getMockExam(examId);
  if (!ready) return <LoadingRows />;
  if (!exam) return <p className="p-6">{t("missing.unit")}</p>;
  return <ExamPlayer key={exam.id} exam={exam}
    onComplete={(score, mode) => {
      if (mode !== "reading") passNode(exam.id, "mock", { ...score, itemIds: [] });
    }}
    onExit={() => router.push("/app/learn")} />;
}
