"use client";

import { BookOpen, Check, PenLine } from "lucide-react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { LessonSeal } from "@/components/Handscroll";
import { SpeechButton } from "@/components/SpeechButton";
import type { useSiteLocale } from "@/components/SiteChrome";
import type { Reading } from "@/lib/readings";

const StrokePad = dynamic(() => import("@/components/StrokePad").then((mod) => mod.StrokePad));
const ANSWERS = ["thanks", "hello", "bye"] as const;

type PreviewProps = Pick<ReturnType<typeof useSiteLocale>, "t" | "locale">;
type Stage = "meaning" | "writing" | "complete";

export function AppDemo({ t, locale }: PreviewProps) {
  const [stage, setStage] = useState<Stage>("meaning");
  const [answer, setAnswer] = useState<(typeof ANSWERS)[number] | null>(null);
  const stageHeading = useRef<HTMLElement>(null);
  const previousStage = useRef(stage);
  const correct = answer === "hello";

  useEffect(() => {
    if (previousStage.current !== stage) stageHeading.current?.focus({ preventScroll: true });
    previousStage.current = stage;
  }, [stage]);

  function restart() {
    setAnswer(null);
    setStage("meaning");
  }

  return (
    <section id="try-hanlu" className="scroll-mt-20 border-y border-line bg-paper-sunken py-12 sm:py-16" aria-labelledby="demo-title">
      <div className="mx-auto grid w-full max-w-5xl items-start gap-6 px-5 md:grid-cols-[minmax(0,1fr)_minmax(0,1.2fr)] md:gap-10">
        <div className="reveal">
          <h2 id="demo-title" className="handscroll-title text-3xl sm:text-4xl">{t("demo.title")}</h2>
          <p className="mt-3 max-w-sm text-muted">{t("demo.intro")}</p>
          <Image
            src="/art/practice-inkstone.webp"
            alt=""
            width={640}
            height={320}
            unoptimized
            className="mt-6 hidden aspect-[2/1] w-full rounded-xl border border-line object-cover md:block"
          />
        </div>

        <div className="reveal rounded-2xl border border-line bg-surface p-4 shadow-card sm:p-6">
          {stage === "meaning" ? (
            <div className="demo-scene">
              <div className="flex flex-wrap items-center gap-3">
                <span lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-5xl leading-none">你好</span>
                <span className="text-lg font-semibold text-muted">nǐ hǎo</span>
                <SpeechButton text="你好" locale={locale} />
              </div>
              <fieldset className="mt-5">
                <legend ref={(element) => { stageHeading.current = element; }} tabIndex={-1} className="font-bold">{t("demo.question")}</legend>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                  {ANSWERS.map((choice) => (
                    <button
                      key={choice}
                      type="button"
                      className="btn-ghost demo-choice select-ease gap-1.5"
                      aria-pressed={answer === choice}
                      onClick={() => setAnswer(choice)}
                    >
                      {answer === choice && correct ? <Check size={16} aria-hidden /> : null}
                      {t(`onboarding.quiz.${choice}`)}
                    </button>
                  ))}
                </div>
              </fieldset>
              <p className="mt-3 min-h-6 text-sm font-semibold text-muted" role="status">
                {answer ? t(correct ? "demo.correct" : "demo.retry") : null}
              </p>
              <button className="btn-primary mt-2 gap-2" type="button" disabled={!correct} onClick={() => setStage("writing")}>
                <PenLine size={18} aria-hidden /> {t("demo.write")}
              </button>
            </div>
          ) : stage === "writing" ? (
            <div className="demo-scene">
              <h3 ref={(element) => { stageHeading.current = element; }} tabIndex={-1} className="mb-3 flex items-center gap-2 font-bold">
                <PenLine size={18} className="text-secondary" aria-hidden /> {t("demo.write")}
              </h3>
              <StrokePad
                char="好"
                itemId="w-好-hao3"
                locale={locale}
                disabled={false}
                onResult={(ok) => setStage(ok ? "complete" : "meaning")}
              />
            </div>
          ) : (
            <div className="py-5 text-center">
              <LessonSeal className="demo-scene mx-auto mb-4" />
              <h3 ref={(element) => { stageHeading.current = element; }} tabIndex={-1} className="handscroll-title text-2xl">{t("demo.complete")}</h3>
              <p className="mt-2 text-muted">{t("demo.completeBody")}</p>
              <button className="btn-ghost mt-5" type="button" onClick={restart}>{t("demo.restart")}</button>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

export type SampleReading = Pick<Reading, "title" | "sentences">;

export function ReadingSample({ reading, locale, t }: PreviewProps & { reading: SampleReading }) {
  const [pinyin, setPinyin] = useState(true);
  const [translation, setTranslation] = useState(false);

  return (
    <section className="mx-auto w-full max-w-5xl px-5 py-12 sm:py-16" aria-labelledby="sample-title">
      <h2 id="sample-title" className="handscroll-title reveal text-3xl sm:text-4xl">{t("demo.readTitle")}</h2>
      <div className="reveal mt-6 overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
        <Image
          src="/art/reading-pavilion.webp"
          alt=""
          width={1080}
          height={360}
          className="aspect-[3/1] max-h-56 w-full border-b border-line object-cover"
          unoptimized
        />
        <div className="p-4 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="flex items-center gap-2 text-lg font-bold">
              <BookOpen size={18} className="shrink-0 text-secondary" aria-hidden />
              {reading.title[locale]}
            </h3>
            <div className="flex flex-wrap gap-2">
              <button type="button" className="btn-ghost demo-toggle select-ease" aria-pressed={pinyin} onClick={() => setPinyin(!pinyin)}>
                {t("reader.pinyin")}
              </button>
              <button type="button" className="btn-ghost demo-toggle select-ease" aria-pressed={translation} onClick={() => setTranslation(!translation)}>
                {t("demo.translation")}
              </button>
            </div>
          </div>
          <ul className="mt-3 divide-y divide-line">
            {reading.sentences.map((sentence) => (
              <li key={sentence.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2 py-3">
                <div>
                  <p lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-[1.4rem] leading-relaxed sm:text-2xl">
                    {sentence.tokens.map((token, index) => token.pinyin && pinyin ? (
                      <ruby key={index}>{token.text}<rt className="font-sans text-muted" lang="zh-Latn">{token.pinyin}</rt></ruby>
                    ) : token.text)}
                  </p>
                  {translation ? <p className="mt-1 text-sm text-muted">{sentence.translation[locale]}</p> : null}
                </div>
                <SpeechButton text={sentence.hanzi} locale={locale} />
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
