"use client";

import { BookOpen, BookmarkPlus, Check, ExternalLink } from "lucide-react";
import Link from "next/link";
import { Sheet } from "@/components/Sheet";
import { Speakable, SpeechButton } from "@/components/SpeechButton";
import { StrokeReplay } from "@/components/StrokePad";
import { TwinWarnings } from "@/components/TwinWarnings";
import { keepsCards } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { toTraditional } from "@/lib/readings";
import { useCourseText } from "@/lib/use-course-text";
import { openOffline } from "@/lib/warm-shell";
import { lookupWord, type CharacterBreakdown } from "@/lib/word-lookup";

export type WordLookupTarget = {
  hanzi: string;
  pinyin?: string;
  itemId?: string;
  customGloss?: string;
};

/**
 * Reusable dictionary breakdown modal: pronunciation, tone sandhi, senses,
 * character-by-character components/radicals, stroke replay, example sentence,
 * and one-tap "Add to review".
 */
function WordLookupSheetContent({
  target,
  traditional = false,
  reviewSource = "lookup",
  onClose,
}: {
  target: WordLookupTarget;
  traditional?: boolean;
  reviewSource?: string;
  onClose: () => void;
}) {
  const t = useT();
  const { locale, seen, addToReview } = useProgress();
  const info = lookupWord(target);
  const displayHanzi = traditional ? toTraditional(info.hanzi) : info.hanzi;
  const meaning = target.customGloss ?? info.gloss?.[locale];
  const reviewId = info.item?.id ?? target.itemId ?? "";
  const inReview = reviewId ? seen.has(reviewId) : false;

  return (
    <Sheet title={t("reader.word")} closeLabel={t("sheet.close")} onClose={onClose}>
      <div className="max-h-[72vh] space-y-4 overflow-y-auto pb-2">
        <div>
          <div className="flex items-center gap-3">
            <p className="font-[family-name:var(--font-hanzi)] text-5xl font-medium" lang="zh-CN">
              <Speakable text={displayHanzi} speak={info.hanzi} pronunciation={info.pinyin} />
            </p>
            <SpeechButton text={info.hanzi} pronunciation={info.pinyin} />
          </div>
          {info.pinyin ? <p className="mt-1 text-xl text-muted">{info.pinyin}</p> : null}
          {info.pinyinSpoken ? (
            <p className="text-sm text-muted">{t("word.pronounced", { pinyin: info.pinyinSpoken })}</p>
          ) : null}
          {meaning ? <p className="mt-1.5 text-lg font-medium">{meaning}</p> : null}
          {info.extraSenses.length > 0 ? (
            <p className="mt-1 text-sm text-muted">
              {t("word.also")}: {info.extraSenses.map((sense) => sense[locale]).join(" · ")}
            </p>
          ) : null}
        </div>

        <CharacterBreakdownList chars={info.chars} traditional={traditional} />

        <TwinWarnings hanzi={info.hanzi} onNavigate={onClose} />

        {info.strokeChars.length > 0 ? (
          <div className="flex flex-wrap gap-3">
            {info.strokeChars.map((char, index) => (
              <StrokeReplay key={`${char}-${index}`} char={char} />
            ))}
          </div>
        ) : null}

        {info.example ? (
          <div className="rounded-2xl border border-line bg-surface px-4 py-3">
            <p className="text-xs font-bold uppercase tracking-wide text-muted">{t("lookup.example")}</p>
            <div className="mt-1 flex items-center justify-between gap-2">
              <div>
                <p className="font-[family-name:var(--font-hanzi)] text-xl" lang="zh-CN"><Speakable text={info.example.hanzi} /></p>
                <p className="text-sm text-muted">{info.example.pinyin}</p>
              </div>
              <SpeechButton text={info.example.hanzi} />
            </div>
            <p className="mt-1 text-base">{info.example.translation[locale]}</p>
          </div>
        ) : null}

        {reviewId && keepsCards(reviewId) ? (
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {inReview ? (
              <p className="flex items-center gap-2 font-semibold text-success">
                <Check size={18} aria-hidden /> {t("reader.inReview")}
              </p>
            ) : (
              <button
                type="button"
                className="btn-primary inline-flex items-center justify-center gap-2"
                onClick={() => addToReview(reviewId, reviewSource)}
              >
                <BookmarkPlus size={18} aria-hidden /> {t("reader.addReview")}
              </button>
            )}
            {inReview ? (
              <Link
                href={`/app/word/${reviewId}`}
                onClick={(event) => openOffline(event, `/app/word/${reviewId}`)}
                className="inline-flex min-h-10 items-center gap-1 text-sm font-semibold text-secondary underline"
              >
                {t("lookup.fullEntry")} <ExternalLink size={14} aria-hidden />
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </Sheet>
  );
}

/** Compact trigger button for opening dictionary breakdown alongside words or feedback. */
export function WordLookupButton({
  label,
  onClick,
}: {
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-line bg-paper-sunken px-3 text-sm font-semibold text-secondary hover:border-secondary hover:bg-secondary-soft"
      onClick={onClick}
    >
      <BookOpen size={15} aria-hidden />
      <span>{label}</span>
    </button>
  );
}

/** Character-by-character rows: pinyin, meaning, components and the radical hint. Shared by the sheet and the word page. */
export function CharacterBreakdownList({ chars, traditional = false, className = "" }: { chars: readonly CharacterBreakdown[]; traditional?: boolean; className?: string }) {
  const t = useT();
  const { locale } = useProgress();
  if (!chars.length) return null;
  return (
    <section aria-labelledby="lookup-breakdown-title" className={className}>
      <h3 id="lookup-breakdown-title" className="text-xs font-bold uppercase tracking-wide text-muted">
        {t("lookup.characters")}
      </h3>
      <ul className="mt-2 flex flex-col gap-2">
        {chars.map((row) => (
          <li key={row.char} className="rounded-2xl border border-line bg-paper-sunken px-3.5 py-2.5 text-base leading-6 text-muted">
            <div className="flex flex-wrap items-baseline gap-2">
              <Speakable
                text={traditional ? toTraditional(row.char) : row.char}
                speak={row.char}
                pronunciation={row.pinyin}
                className="font-[family-name:var(--font-hanzi)] text-2xl font-medium text-ink"
              />
              {row.pinyin ? <span className="font-semibold text-ink">{row.pinyin}</span> : null}
              {row.gloss ? <span>· {row.gloss[locale]}</span> : null}
              {row.parts ? (
                <span className="font-[family-name:var(--font-hanzi)] text-ink" lang="zh-CN">
                  = {row.parts}
                </span>
              ) : null}
            </div>
            {row.note ? <p className="mt-0.5 text-sm leading-5">{row.note[locale]}</p> : null}
            {row.radical ? (
              <p className="mt-0.5 text-sm leading-5">
                <span className="font-[family-name:var(--font-hanzi)] text-base text-ink">{row.radical.variant}</span> · {row.radical.gloss[locale]}. {row.radical.hint[locale]}
              </p>
            ) : null}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** The breakdown shows example sentences, so it opens once the course text has loaded. */
export function WordLookupSheet(props: Parameters<typeof WordLookupSheetContent>[0]) {
  return useCourseText() ? <WordLookupSheetContent {...props} /> : null;
}
