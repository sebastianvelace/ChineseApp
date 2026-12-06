"use client";

import { BookOpen, ChevronRight } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Drill, type DrillQuestion } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { checkPinyin } from "@/lib/answer-check";
import { allUnits } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { buildRound, sectionIntro, SECTIONS, type TrainerQuestion, type TrainerSection } from "@/lib/pinyin-trainer";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";
import { BackLink } from "@/components/BackLink";

/** Pinyin and tones trainer: pick a section, read the one-paragraph rule, then a 10-question round. */
export default function PinyinTrainer() {
  const { ready, locale, seen } = useProgress();
  const t = useT();
  const [section, setSection] = useState<TrainerSection | null>(null);
  const [round, setRound] = useState(0);
  // The learner's words, or the first HSK words while they have few.
  const words = useMemo(() => {
    const known = [...seen];
    if (known.length >= 10) return known;
    return allUnits().slice(0, 3).flatMap((unit) => unit.lessons.flatMap((lesson) => lesson.targetWordIds));
  }, [seen]);
  if (!ready) return <LoadingRows />;

  if (section) {
    const questions = buildRound(section, words, `${section}:${round}:${new Date().toDateString()}`).map((question, index) => toDrill(question, index, t, locale));
    return (
      <Drill
        key={`${section}:${round}`}
        title={t(`pinyin.${section}`)}
        questions={questions}
        onExit={() => setSection(null)}
        onAgain={() => setRound(round + 1)}
      />
    );
  }

  return (
    <main className="px-5 py-6">
      <BackLink href="/app/grammar" />
      <h1 className="mt-2 text-3xl font-bold">{t("pinyin.title")}</h1>
      <p className="mt-1 text-muted">{t("pinyin.body")}</p>
      <Link href="/app/guides/tones-vowels" onClick={(event) => openOffline(event, "/app/guides/tones-vowels")} className="pressable mt-4 flex min-h-12 items-center gap-3 rounded-2xl bg-secondary-soft px-4 py-3 font-semibold text-secondary-strong">
        <BookOpen size={20} aria-hidden /> {t("pinyin.guideLink")}
      </Link>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {SECTIONS.map((id) => (
          <li key={id}>
            <button type="button" className="pressable lift flex h-full w-full items-center gap-3 rounded-[var(--radius-card)] bg-surface p-4 text-left shadow-card" onClick={() => setSection(id)}>
              <span className="min-w-0 flex-1">
                <span className="block text-lg font-bold">{t(`pinyin.${id}`)}</span>
                <span className="mt-1 block text-sm text-muted">{sectionIntro(id)[locale]}</span>
              </span>
              <ChevronRight size={20} className="nudge shrink-0 text-muted" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
    </main>
  );
}

function toDrill(question: TrainerQuestion, index: number, t: (key: string, vars?: Record<string, string | number>) => string, locale: "en" | "es"): DrillQuestion {
  if (question.kind === "listen") {
    const tones = question.options.every((option) => /^[1-4]$/.test(option));
    return {
      key: `${index}:${question.speak}`,
      instruction: t(tones ? "pinyin.whichTone" : question.options[0]?.includes("–") ? "pinyin.whichPair" : "pinyin.whichSound"),
      speak: question.speak,
      pronunciation: question.pronunciation,
      autoplay: true,
      options: question.options.map((option) => ({ value: option, label: tones ? t(`tone.${option}`) : option })),
      answer: question.answer,
      reveal: question.reveal,
    };
  }
  if (question.kind === "choose") {
    return {
      key: `${index}:${question.prompt}`,
      instruction: t("pinyin.howSaid", { char: question.target }),
      speak: question.prompt,
      body: <p className="font-[family-name:var(--font-hanzi)] text-6xl font-medium">{question.prompt}</p>,
      options: question.options.map((option) => ({ value: option, label: option })),
      answer: question.answer,
      explain: question.why[locale],
    };
  }
  return {
    key: `${index}:${question.itemId}`,
    instruction: t("pinyin.typeWhat"),
    speak: question.speak,
    pronunciation: question.pronunciation,
    autoplay: true,
    answer: question.answer,
    reveal: question.reveal,
    check: (typed) => {
      const result = checkPinyin(typed, question.answer);
      if (result.kind === "empty") return { ok: false, empty: true };
      return { ok: result.ok, note: result.kind === "tones" ? t("type.tones") : undefined };
    },
  };
}
