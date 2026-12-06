"use client";

import { CourseText } from "@/components/CourseText";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { MasteryPanel } from "@/components/MasteryBadge";
import { Speakable, SpeechButton } from "@/components/SpeechButton";
import { StrokeReplay } from "@/components/StrokePad";
import { TokenLine } from "@/components/TokenLine";
import { TwinWarnings } from "@/components/TwinWarnings";
import { CharacterBreakdownList } from "@/components/WordLookupSheet";
import { exampleSentence, getLearnable } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { lookupWord } from "@/lib/word-lookup";
import { wordMastery } from "@/lib/mastery";
import { sentenceWordIds } from "@/lib/lesson-score";
import { useProgress } from "@/lib/progress";
import { decodeRouteParam } from "@/lib/route-param";
import { openOffline } from "@/lib/warm-shell";
import { BackLink } from "@/components/BackLink";

function WordPageContent() {
  const params = useParams<{ itemId: string }>();
  const router = useRouter();
  // Ids contain hanzi, and the route param arrives percent-encoded (w-%E8%80%81…): decode before the lookup.
  const item = getLearnable(decodeRouteParam(params.itemId));
  const { ready, locale, pinyinFor, sentencePinyin, seen, cards, state } = useProgress();
  const t = useT();
  const missing = !item || !seen.has(item.id);
  useEffect(() => {
    if (ready && missing) router.replace("/app/practice");
  }, [ready, missing, router]);
  if (!ready || missing) return <LoadingRows />;
  const example = exampleSentence(item);
  const dictionary = item.senses[0]?.dictionaryExample;
  return (
    <main className="px-5 py-6">
      <BackLink href="/app/practice" />
      <div className="mt-4 flex items-center justify-center gap-3">
        <p className="text-center font-[family-name:var(--font-hanzi)] text-7xl"><Speakable text={item.hanzi} pronunciation={item.pinyin} /></p>
        <SpeechButton text={item.hanzi} pronunciation={item.pinyin} />
      </div>
      {pinyinFor(item.id) ? <p className="mt-2 text-center text-lg text-muted">{item.pinyin}</p> : null}
      {pinyinFor(item.id) && item.pinyinSpoken !== item.pinyin ? <p className="text-center text-sm text-muted">{t("word.pronounced", { pinyin: item.pinyinSpoken })}</p> : null}
      <p className="mt-3 text-center text-lg">{item.gloss[locale]}</p>
      <MasteryPanel mastery={wordMastery([item.id], cards, state.reviews)} />
      {/* Same character-by-character breakdown as the lookup sheet: pinyin and meaning of every character, plus notes and radicals. */}
      <CharacterBreakdownList chars={lookupWord({ hanzi: item.hanzi, pinyin: item.pinyin, itemId: item.id }).chars} className="mx-auto mt-5 max-w-md" />
      <TwinWarnings hanzi={item.hanzi} className="mx-auto mt-4 max-w-md" />
      {item.senses.slice(1).map((sense) => (
        <p key={sense.id} className="mt-2 text-center text-muted">{t("word.also")}: {sense.gloss[locale]}</p>
      ))}
      <h2 className="mt-6 text-sm font-semibold text-muted">{t("word.strokes")}</h2>
      <div className="mt-2 flex flex-wrap justify-center gap-3">
        {[...item.hanzi].map((char, index) => (
          <StrokeReplay key={`${char}-${index}`} char={char} size={item.hanzi.length > 1 ? 150 : 220} />
        ))}
      </div>
      {example ? (
        <article className="mt-6 rounded-2xl bg-surface p-4">
          <TokenLine tokens={example.tokens} />
          {sentencePinyin(sentenceWordIds(example.tokens)) ? <p className="text-lg text-muted">{example.pinyin}</p> : null}
          <p className="mt-2">{example.translation[locale]}</p>
        </article>
      ) : null}
      {dictionary ? (
        <article className="mt-3 rounded-2xl border border-line bg-paper-sunken px-4 py-3 text-muted">
          <p className="text-sm font-semibold uppercase tracking-wide">{t("word.dictionary")}</p>
          {dictionary.lines.map((line, i) => (
            <div key={i} className="mt-2">
              {line.speaker ? <p className="text-sm font-semibold">{line.speaker}</p> : null}
              {line.tokens ? <TokenLine tokens={line.tokens} /> : <p className="font-[family-name:var(--font-hanzi)] text-[22px]">{line.hanzi}</p>}
              {line.pinyin && sentencePinyin(sentenceWordIds(line.tokens ?? [])) ? <p className="text-lg">{line.pinyin}</p> : null}
            </div>
          ))}
          <p className="mt-2 text-base">{dictionary.translation[locale]}</p>
        </article>
      ) : null}
      {cards.some((card) => card.itemId === item.id) ? (
        <Link href={`/app/practice/session?item=${item.id}`} onClick={(event) => openOffline(event, `/app/practice/session?item=${item.id}`)} className="btn-primary mt-6 inline-flex items-center justify-center">{t("word.practice")}</Link>
      ) : null}
    </main>
  );
}

export default function WordPage() {
  return <CourseText><WordPageContent /></CourseText>;
}
