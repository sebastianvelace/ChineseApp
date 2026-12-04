"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { GrammarPoint } from "@/components/GrammarPoint";
import { Drill } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { SpeechButton } from "@/components/SpeechButton";
import { Card, Chip } from "@/components/ui";
import { getGrammarHub, getGrammarPoint, grammarRound } from "@/lib/grammar";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";

export default function GrammarHubPage() {
  const params = useParams<{ hubId: string }>();
  const { ready, locale, pinyinMode } = useProgress();
  const t = useT();
  const [practicing, setPracticing] = useState(0);
  const hub = getGrammarHub(params.hubId);
  if (!ready) return <LoadingRows />;
  if (!hub) {
    const point = getGrammarPoint(params.hubId);
    return point?.title ? <GrammarPoint point={point} /> : <p className="p-6">{t("grammar.missing")}</p>;
  }

  if (practicing) {
    const questions = grammarRound(hub, String(practicing)).map((exercise, index) => ({
      key: `${index}:${exercise.prompt}`,
      instruction: t("grammar.fill"),
      body: (
        <div>
          <p className="font-[family-name:var(--font-hanzi)] text-3xl leading-relaxed">{exercise.prompt}</p>
          <p className="mt-2 text-muted">{exercise.translation[locale]}</p>
        </div>
      ),
      options: exercise.options.map((option) => ({ value: option.value, label: option.value, why: option.why[locale] || undefined })),
      answer: exercise.answer,
      reveal: exercise.prompt.replace("＿＿", exercise.answer),
    }));
    return <Drill key={practicing} title={hub.title[locale]} questions={questions} onExit={() => setPracticing(0)} onAgain={() => setPracticing(practicing + 1)} />;
  }

  const hubBack = hub.level === "HSK 1" ? "/app/grammar" : `/app/grammar?level=${hub.level.replace("HSK ", "")}`;
  return (
    <main className="px-5 py-6">
      <Link href={hubBack} aria-label={t("lesson.back")} onClick={(event) => openOffline(event, hubBack)} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <ChevronLeft size={22} aria-hidden />
      </Link>
      <Chip tone="accent">{hub.level}</Chip>
      <h1 className="mt-2 text-3xl font-bold">{hub.title[locale]}</h1>
      <p className="mt-3 text-lg leading-7">{hub.body[locale]}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        {hub.patterns.map((pattern) => (
          <span key={pattern} className="rounded-xl bg-secondary-soft px-3 py-2 font-[family-name:var(--font-hanzi)] text-lg text-secondary-strong">
            {pattern}
          </span>
        ))}
      </div>
      <h2 className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted">{t("grammar.examples")}</h2>
      <ul className="mt-2 flex flex-col gap-2">
        {hub.examples.map((example) => (
          <li key={example.zh}>
            <Card className="flex items-start gap-3">
              <SpeechButton text={example.zh} />
              <div>
                <p className="font-[family-name:var(--font-hanzi)] text-2xl" lang="zh-CN">
                  {example.zh}
                </p>
                {pinyinMode !== "never" ? <p className="text-muted">{example.pinyin}</p> : null}
                <p className="mt-1">{example[locale]}</p>
              </div>
            </Card>
          </li>
        ))}
      </ul>
      <button type="button" className="btn-primary mt-8" onClick={() => setPracticing(1)}>
        {t("grammar.practice", { count: hub.exercises.length })}
      </button>
    </main>
  );
}
