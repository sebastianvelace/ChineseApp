"use client";

import { BookmarkPlus, Check, ChevronLeft, Languages, Minus, Pause, Play, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CharacterNotes } from "@/components/CharacterNotes";
import { Sheet } from "@/components/Sheet";
import { SpeechButton, VoiceNotice } from "@/components/SpeechButton";
import { StrokeReplay } from "@/components/StrokePad";
import { Chip } from "@/components/ui";
import { getLearnable, keepsCards } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { READER_SIZES, READER_SPEEDS } from "@/lib/progress-rules";
import { useProgress } from "@/lib/progress";
import { sentenceText, readingHskLevel, toTraditional, tokenId, type Reading, type ReadingSentence, type ReadingToken } from "@/lib/readings";
import { speakChinese, useChineseVoice } from "@/lib/speech";
import { hasStroke } from "@/lib/stroke-pack";
import { openOffline } from "@/lib/warm-shell";

/**
 * Graded reader: pinyin above each word (not each character, never on
 * punctuation), instant display toggles, tap a word for its card, tap a
 * sentence's play button to hear it, or play the whole text with the
 * current sentence highlighted.
 */
export function Reader({ reading, next }: { reading: Reading; next?: Reading }) {
  const t = useT();
  const { locale, reader, setReader, readings, markRead, seen, addToReview } = useProgress();
  const voice = useChineseVoice();
  const canSpeak = voice === "available";
  const [word, setWord] = useState<ReadingToken | null>(null);
  const [shown, setShown] = useState<Set<string>>(() => new Set());
  const [playing, setPlaying] = useState<number | null>(null);
  const run = useRef(0);
  const done = !!readings[reading.id];
  const size = READER_SIZES[reader.size] ?? READER_SIZES[1];

  useEffect(() => () => window.speechSynthesis?.cancel(), []);

  function stop() {
    run.current += 1;
    window.speechSynthesis?.cancel();
    setPlaying(null);
  }

  /** Speak from one sentence on; `all` keeps going to the end. */
  function play(from: number, all: boolean) {
    stop();
    const id = run.current;
    const step = (index: number) => {
      const sentence = reading.sentences[index];
      if (!sentence || id !== run.current) {
        if (id === run.current) setPlaying(null);
        return;
      }
      setPlaying(index);
      const utterance = speakChinese(sentenceText(sentence), reader.speed);
      if (!utterance) return setPlaying(null);
      utterance.onend = () => {
        if (id !== run.current) return;
        if (all) step(index + 1);
        else setPlaying(null);
      };
      utterance.onerror = () => {
        if (id === run.current) setPlaying(null);
      };
    };
    step(from);
  }

  const update = (patch: Partial<typeof reader>) => setReader({ ...reader, ...patch });
  const text = (value: string) => (reader.traditional ? toTraditional(value) : value);

  return (
    <main className="px-5 py-6">
      <div className="flex items-center gap-2">
        <Link href="/app/read" aria-label={t("reader.library")} onClick={(event) => openOffline(event, "/app/read")} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
          <ChevronLeft size={22} aria-hidden />
        </Link>
        <Chip tone="accent">{`HSK ${readingHskLevel(reading.level)}`}</Chip>
        <Chip>{t(`topic.${reading.topic}`)}</Chip>
        {done ? (
          <Chip tone="warm">
            <Check size={12} className="mr-1" aria-hidden /> {t("reader.read")}
          </Chip>
        ) : null}
      </div>
      <h1 className="mt-3 text-3xl font-bold">
        <span className="font-[family-name:var(--font-hanzi)]">{text(reading.title.zh)}</span>
        <span className="mt-1 block text-lg font-semibold text-muted">{reading.title[locale]}</span>
      </h1>

      {/* Display chips: change instantly, remembered with progress. */}
      <div className="sticky top-0 z-10 -mx-5 mt-4 flex flex-wrap items-center gap-2 bg-paper/95 px-5 py-2 backdrop-blur" role="toolbar" aria-label={t("reader.display")}>
        <Toggle on={reader.pinyin} onClick={() => update({ pinyin: !reader.pinyin })} label={t("reader.pinyin")} />
        <Toggle on={reader.traditional} onClick={() => update({ traditional: !reader.traditional })} label={reader.traditional ? "繁體" : "简体"} hint={t("reader.script")} />
        <Toggle on={reader.spaces} onClick={() => update({ spaces: !reader.spaces })} label={t("reader.spaces")} />
        <span className="ml-auto inline-flex items-center rounded-full bg-surface">
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-40" aria-label={t("reader.smaller")} disabled={reader.size === 0} onClick={() => update({ size: reader.size - 1 })}>
            <Minus size={16} aria-hidden />
          </button>
          <span className="font-[family-name:var(--font-hanzi)] text-base" aria-hidden>
            字
          </span>
          <button type="button" className="flex h-10 w-10 items-center justify-center rounded-full disabled:opacity-40" aria-label={t("reader.bigger")} disabled={reader.size === READER_SIZES.length - 1} onClick={() => update({ size: reader.size + 1 })}>
            <Plus size={16} aria-hidden />
          </button>
        </span>
      </div>

      <VoiceNotice />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <button
          type="button"
          className="inline-flex min-h-11 items-center gap-2 rounded-full bg-secondary px-4 font-semibold text-on-accent disabled:opacity-40"
          disabled={!canSpeak}
          onClick={() => (playing === null ? play(0, true) : stop())}
        >
          {playing === null ? <Play size={18} aria-hidden /> : <Pause size={18} aria-hidden />}
          {t(playing === null ? "reader.playAll" : "reader.stop")}
        </button>
        <div className="inline-flex rounded-full bg-surface p-1" role="group" aria-label={t("reader.speed")}>
          {READER_SPEEDS.map((speed) => (
            <button
              key={speed}
              type="button"
              aria-pressed={reader.speed === speed}
              className={`min-h-9 rounded-full px-2.5 text-sm font-semibold tabular-nums ${reader.speed === speed ? "bg-secondary-soft text-secondary-strong" : "text-muted"}`}
              onClick={() => update({ speed })}
            >
              {speed}×
            </button>
          ))}
        </div>
      </div>

      <article className="mt-6 flex flex-col gap-2" lang="zh-CN">
        {reading.sentences.map((sentence, index) => (
          <Sentence
            key={sentence.id}
            sentence={sentence}
            active={playing === index}
            size={size}
            pinyin={reader.pinyin}
            spaces={reader.spaces}
            text={text}
            glosses={reading.glosses}
            locale={locale}
            showTranslation={shown.has(sentence.id)}
            translation={sentence.translation[locale]}
            canSpeak={canSpeak}
            onPlay={() => (playing === index ? stop() : play(index, false))}
            onTranslate={() =>
              setShown((rows) => {
                const next = new Set(rows);
                if (next.has(sentence.id)) next.delete(sentence.id);
                else next.add(sentence.id);
                return next;
              })
            }
            onWord={setWord}
          />
        ))}
      </article>

      {reading.question ? <ReadingCheck key={reading.id} question={reading.question} showPinyin={reader.pinyin} /> : null}

      <div className="mt-8 flex flex-col gap-3">
        {done ? (
          <p className="flex items-center gap-2 font-semibold text-success">
            <Check size={18} aria-hidden /> {t("reader.doneMessage")}
          </p>
        ) : (
          <button type="button" className="btn-primary" onClick={() => markRead(reading.id)}>
            {t("reader.markRead")}
          </button>
        )}
        {next ? (
          <Link href={`/app/read/${next.id}`} onClick={(event) => openOffline(event, `/app/read/${next.id}`)} className="btn-ghost pressable inline-flex items-center justify-center">
            {t("reader.next", { title: next.title[locale] })}
          </Link>
        ) : null}
      </div>

      {word ? (
        <WordSheet
          token={word}
          gloss={reading.glosses?.[word.text]?.[locale]}
          traditional={reader.traditional}
          inReview={seen.has(tokenId(word) ?? "")}
          onAdd={() => {
            const id = tokenId(word);
            if (id) addToReview(id, reading.id);
          }}
          onClose={() => setWord(null)}
        />
      ) : null}
    </main>
  );
}

function Toggle({ on, onClick, label, hint }: { on: boolean; onClick: () => void; label: string; hint?: string }) {
  return (
    <button
      type="button"
      aria-pressed={on}
      title={hint}
      className={`min-h-10 rounded-full border-2 px-3.5 text-sm font-semibold ${on ? "border-secondary bg-secondary-soft text-secondary-strong" : "border-line bg-surface text-muted"}`}
      onClick={onClick}
    >
      {label}
    </button>
  );
}

function Sentence({
  sentence,
  active,
  size,
  pinyin,
  spaces,
  text,
  glosses,
  locale,
  showTranslation,
  translation,
  canSpeak,
  onPlay,
  onTranslate,
  onWord,
}: {
  sentence: ReadingSentence;
  active: boolean;
  size: number;
  pinyin: boolean;
  spaces: boolean;
  text: (value: string) => string;
  glosses: Reading["glosses"];
  locale: keyof Reading["summary"];
  showTranslation: boolean;
  translation: string;
  canSpeak: boolean;
  onPlay: () => void;
  onTranslate: () => void;
  onWord: (token: ReadingToken) => void;
}) {
  const t = useT();
  return (
    <div className={`reader-sentence group flex gap-2 rounded-2xl px-3 py-2 transition-colors ${active ? "bg-secondary-soft" : ""}`} aria-current={active ? "true" : undefined}>
      <div className="flex shrink-0 flex-col gap-1 pt-1">
        <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full text-secondary disabled:opacity-30" aria-label={t("reader.playSentence")} disabled={!canSpeak} onClick={onPlay}>
          {active ? <Pause size={16} aria-hidden /> : <Play size={16} aria-hidden />}
        </button>
        <button type="button" aria-pressed={showTranslation} className={`flex h-9 w-9 items-center justify-center rounded-full ${showTranslation ? "bg-secondary-soft text-secondary-strong" : "text-muted"}`} aria-label={t("reader.translate")} onClick={onTranslate}>
          <Languages size={16} aria-hidden />
        </button>
      </div>
      <div className="min-w-0 flex-1">
        <p className={`font-[family-name:var(--font-hanzi)] ${pinyin ? "reader-ruby" : "leading-[1.9]"}`} style={{ fontSize: size }}>
          {sentence.tokens.map((token, index) =>
            token.kind === "punct" ? (
              <span key={index}>{text(token.text)}</span>
            ) : (
              <button key={index} type="button" title={glosses?.[token.text]?.[locale]} className={`reader-word rounded-md hover:bg-secondary-soft ${spaces ? "mr-[0.35em]" : ""}`} onClick={() => onWord(token)}>
                {pinyin ? (
                  <ruby>
                    {text(token.text)}
                    <rt>{token.pinyin}</rt>
                  </ruby>
                ) : (
                  text(token.text)
                )}
              </button>
            ),
          )}
        </p>
        {showTranslation ? <p className="mt-1 text-base text-muted">{translation}</p> : null}
      </div>
    </div>
  );
}

function WordSheet({ token, gloss, traditional, inReview, onAdd, onClose }: { token: ReadingToken; gloss?: string; traditional: boolean; inReview: boolean; onAdd: () => void; onClose: () => void }) {
  const t = useT();
  const { locale } = useProgress();
  const id = tokenId(token) ?? "";
  const item = getLearnable(id);
  const chars = [...token.text];
  const strokeChars = chars.length <= 2 ? chars.filter(hasStroke) : [];
  const meaning = gloss ?? item?.gloss[locale];
  return (
    <Sheet title={t("reader.word")} closeLabel={t("sheet.close")} onClose={onClose}>
      <div className="max-h-[70vh] overflow-y-auto pb-2">
        <div className="flex items-center gap-3">
          <p className="font-[family-name:var(--font-hanzi)] text-5xl font-medium">{traditional ? toTraditional(token.text) : token.text}</p>
          <SpeechButton text={token.text} />
        </div>
        <p className="mt-1 text-xl text-muted">{token.pinyin}</p>
        {meaning ? <p className="mt-1 text-lg">{meaning}</p> : null}
        {strokeChars.length > 0 ? (
          <div className="mt-4 flex flex-wrap gap-3">
            {strokeChars.map((char, index) => (
              <StrokeReplay key={`${char}-${index}`} char={char} />
            ))}
          </div>
        ) : null}
        <CharacterNotes hanzi={token.text} locale={locale} className="mt-4" />
        {keepsCards(id) ? (
          inReview ? (
            <p className="mt-5 flex items-center gap-2 font-semibold text-success">
              <Check size={18} aria-hidden /> {t("reader.inReview")}
            </p>
          ) : (
            <button type="button" className="btn-primary mt-5 inline-flex items-center justify-center gap-2" onClick={onAdd}>
              <BookmarkPlus size={18} aria-hidden /> {t("reader.addReview")}
            </button>
          )
        ) : null}
      </div>
    </Sheet>
  );
}

function ReadingCheck({ question, showPinyin }: { question: NonNullable<Reading["question"]>; showPinyin: boolean }) {
  const t = useT();
  const [choice, setChoice] = useState<number>();
  const [checked, setChecked] = useState(false);
  return (
    <section className="mt-6 rounded-xl bg-surface p-4 shadow-card">
      <h2 className="font-semibold">{t("exam.read-question")}</h2>
      <p className="mt-2 text-xl" lang="zh-CN">{question.prompt.hanzi}</p>
      {showPinyin ? <p className="text-sm text-muted">{question.prompt.pinyin}</p> : null}
      <div className="mt-3 grid gap-2 sm:grid-cols-3" role="group" aria-label={t("exam.choices")}>
        {question.choices.map((option, index) => (
          <button key={option.hanzi} type="button"
            aria-pressed={choice === index}
            className="min-h-11 rounded-xl border border-line p-2 text-lg aria-pressed:border-secondary aria-pressed:bg-secondary-soft"
            onClick={() => { setChoice(index); setChecked(false); }}>
            <span lang="zh-CN">{option.hanzi}</span>
            {showPinyin ? <span className="block text-xs text-muted">{option.pinyin}</span> : null}
          </button>
        ))}
      </div>
      <button type="button" className="btn-primary mt-3" disabled={choice === undefined} onClick={() => setChecked(true)}>{t("lesson.check")}</button>
      {checked ? <p role="status" className="mt-2">
        {t(choice === question.answer ? "lesson.correct" : "lesson.wrong")} · <span lang="zh-CN">{question.choices[question.answer].hanzi}</span>
      </p> : null}
    </section>
  );
}
