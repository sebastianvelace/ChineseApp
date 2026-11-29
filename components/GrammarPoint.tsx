"use client";

import Link from "next/link";
import { SpeechButton } from "./SpeechButton";
import { TokenLine } from "./TokenLine";
import { getSentence } from "@/lib/content";
import { getGrammarPoint, type GrammarPoint as Point } from "@/lib/grammar";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

export function GrammarPoint({ point }: { point: Point }) {
  const { locale, pinyinMode } = useProgress();
  const t = useT();
  return (
    <main className="px-5 py-6">
      <Link href="/app/grammar" className="btn-ghost inline-flex">{t("lesson.back")}</Link>
      <h1 className="mt-3 text-3xl font-bold">{point.title?.[locale]}</h1>
      <p className="mt-3 leading-7">{point.explanation?.[locale]}</p>
      <p className="mt-3 rounded-xl bg-secondary-soft p-3 text-secondary-strong">{point.patterns?.join(" · ")}</p>
      <h2 className="mt-6 text-lg font-semibold">{t("grammar.examples")}</h2>
      <ul className="mt-2 space-y-3">
        {point.examples?.map((id) => {
          const sentence = getSentence(id);
          return sentence ? <li key={id} className="flex gap-3 rounded-xl bg-surface p-3 shadow-card">
            <SpeechButton text={sentence.hanzi} />
            <div>
              <TokenLine tokens={sentence.tokens} />
              {pinyinMode !== "never" ? <p className="text-sm text-muted">{sentence.pinyin}</p> : null}
              <p className="mt-1 text-muted">{sentence.translation[locale]}</p>
            </div>
          </li> : null;
        })}
      </ul>
      {point.commonErrors?.map((error) => <p key={error.en} className="mt-5 rounded-xl bg-surface p-4">{error[locale]}</p>)}
      <ul className="mt-4 flex flex-wrap gap-2">
        {point.contrastWith?.map((id) => <li key={id}>
          <Link className="btn-ghost inline-flex" href={`/app/grammar/${id}`}>{getGrammarPoint(id)?.title?.[locale]}</Link>
        </li>)}
      </ul>
      {point.taughtIn?.hsk ? <Link href={`/app/lesson/${point.taughtIn.hsk}`} className="btn-primary mt-5 inline-flex">{t("grammar.practice", { count: point.exercises?.length ?? 0 })}</Link> : null}
    </main>
  );
}
