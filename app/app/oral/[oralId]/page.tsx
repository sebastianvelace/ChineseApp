"use client";

import { CourseText } from "@/components/CourseText";

import { useParams, useRouter } from "next/navigation";
import { LoadingRows } from "@/components/LoadingRows";
import { OralPlayer } from "@/components/OralPlayer";
import { keepsCards } from "@/lib/content";
import { getOralExam } from "@/lib/oral";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

function OralExamPageContent() {
  const { oralId } = useParams<{ oralId: string }>();
  const router = useRouter();
  const t = useT();
  const { ready, passNode } = useProgress();
  const oral = getOralExam(oralId);
  if (!ready) return <LoadingRows />;
  if (!oral) return <p className="p-6">{t("missing.unit")}</p>;
  return (
    <OralPlayer
      key={oral.id}
      exam={oral}
      onComplete={(score) => {
        const missed = score.missed.filter((id) => keepsCards(id));
        passNode(oral.id, "mock", {
          correct: score.passed,
          ratio: score.ratio,
          itemIds: missed,
          ratings: missed.map((itemId) => ({ itemId, rating: 1 })),
        });
      }}
      onExit={() => router.push("/app/learn")}
    />
  );
}

export default function OralExamPage() {
  return <CourseText><OralExamPageContent /></CourseText>;
}
