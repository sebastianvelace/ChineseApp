"use client";

import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Drill } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { getSituation, situationTurns } from "@/lib/situations";
import { assignIfOffline } from "@/lib/warm-shell";

export default function SituationPage() {
  const params = useParams<{ situationId: string }>();
  const router = useRouter();
  const { ready, locale, pinyinMode } = useProgress();
  const t = useT();
  const [round, setRound] = useState(1);
  const situation = getSituation(params.situationId);
  if (!ready) return <LoadingRows />;
  if (!situation) return <p className="p-6">{t("situation.missing")}</p>;
  const questions = situationTurns(situation, String(round)).map((turn, index) => {
    const right = turn.options.find((option) => option.zh === turn.answer);
    return {
      key: `${round}:${index}`,
      instruction: t("situation.reply"),
      speak: turn.line.zh,
      autoplay: true,
      body: (
        <div className="rounded-2xl bg-surface px-4 py-3 text-left shadow-card">
          {index === 0 ? <p className="mb-2 text-sm text-muted">{situation.setting[locale]}</p> : null}
          <p className="font-[family-name:var(--font-hanzi)] text-2xl" lang="zh-CN">
            {turn.line.zh}
          </p>
          {pinyinMode !== "never" ? <p className="text-muted">{turn.line.pinyin}</p> : null}
          <p className="mt-1 text-sm text-muted">{turn.line[locale]}</p>
        </div>
      ),
      options: turn.options.map((option) => ({ value: option.zh, label: option.zh, why: option.why[locale] || undefined })),
      answer: turn.answer,
      explain: right ? right[locale] : undefined,
    };
  });
  return (
    <Drill
      key={round}
      title={`${situation.emoji} ${situation.title[locale]}`}
      questions={questions}
      onExit={() => {
        if (!assignIfOffline("/app/situations")) router.push("/app/situations");
      }}
      onAgain={() => setRound(round + 1)}
    />
  );
}
