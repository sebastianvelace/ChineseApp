"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useState } from "react";
import { Drill } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { getUnit } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { getSituation, situationAvailable, situationTurns } from "@/lib/situations";
import { assignIfOffline, openOffline } from "@/lib/warm-shell";

export default function SituationPage() {
  const params = useParams<{ situationId: string }>();
  const router = useRouter();
  const { ready, locale, pinyinMode, passed } = useProgress();
  const t = useT();
  const [round, setRound] = useState(1);
  const situation = getSituation(params.situationId);
  if (!ready) return <LoadingRows />;
  if (!situation) return <p className="p-6">{t("situation.missing")}</p>;
  if (!situationAvailable(situation, passed)) {
    const unit = situation.unitIds.map(getUnit).find((row) => !!row);
    if (!unit) return <p className="p-6">{t("situation.missing")}</p>;
    const href = `/app/unit/${unit.id}`;
    return (
      <main className="px-5 py-6">
        <h1 className="text-3xl font-bold">{situation.title[locale]}</h1>
        <p className="mt-3 text-muted">{t("situation.unlock", { unit: unit.title[locale] })}</p>
        <Link href={href} onClick={(event) => openOffline(event, href)} className="btn-primary mt-5 inline-flex">{unit.title[locale]}</Link>
      </main>
    );
  }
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
