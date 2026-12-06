"use client";

import { ChevronRight, Zap } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { WordLookupButton, WordLookupSheet, type WordLookupTarget } from "@/components/WordLookupSheet";
import { Card } from "@/components/ui";
import { getLearnable } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";
import { weeklyWeakWords } from "@/lib/weak-words";

/**
 * Surfaces the learner's hardest words from the past 7 days of FSRS history
 * with a direct 60-second rescue review CTA on /app/learn.
 */
export function WeakWordsCard() {
  const t = useT();
  const { state, locale, pinyinFor } = useProgress();
  const [lookup, setLookup] = useState<WordLookupTarget | null>(null);
  const items = useMemo(() => {
    const now = state.reviews.length ? new Date() : new Date(0);
    return weeklyWeakWords(state, now, 4).flatMap((row) => {
      const word = getLearnable(row.itemId);
      return word ? [{ ...row, word }] : [];
    });
  }, [state]);

  if (items.length === 0) return null;

  return (
    <Card className="mt-4 border-secondary/30" aria-labelledby="weak-words-title" data-weak-words>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-clay">
            <Zap size={14} aria-hidden /> {t("weak.kicker")}
          </p>
          <h2 id="weak-words-title" className="mt-1 text-lg font-bold md:text-xl">
            {t("weak.title")}
          </h2>
          <p className="mt-0.5 text-sm text-muted">{t("weak.subtitle")}</p>
        </div>
        <Link
          href="/app/practice/session?weak=1"
          onClick={(event) => openOffline(event, "/app/practice/session?weak=1")}
          className="pressable inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-xl bg-secondary px-4 text-sm font-bold text-on-accent"
        >
          {t("weak.cta")} <ChevronRight size={16} aria-hidden />
        </Link>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-2">
        {items.map(({ itemId, misses, word }) => (
          <li key={itemId} className="flex items-center justify-between gap-2 rounded-2xl border border-line bg-paper-sunken px-3 py-2.5">
            <Link href={`/app/word/${itemId}`} onClick={(event) => openOffline(event, `/app/word/${itemId}`)} className="min-w-0 flex-1">
              <span className="flex items-baseline gap-2">
                <span className="font-[family-name:var(--font-hanzi)] text-2xl font-medium">{word.hanzi}</span>
                {pinyinFor(itemId) ? <span className="text-sm text-muted">{word.pinyin}</span> : null}
              </span>
              <span className="block truncate text-sm text-muted">{word.gloss[locale]} · {t("weak.misses", { count: misses })}</span>
            </Link>
            <span className="flex shrink-0 items-center gap-1">
              <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: word.hanzi, pinyin: word.pinyin, itemId })} />
              <SpeechButton text={word.hanzi} pronunciation={word.pinyin} />
            </span>
          </li>
        ))}
      </ul>
      {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
    </Card>
  );
}
