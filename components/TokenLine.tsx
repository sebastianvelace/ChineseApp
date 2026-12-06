"use client";

import { useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { WordLookupButton, WordLookupSheet, type WordLookupTarget } from "@/components/WordLookupSheet";
import { getLearnable, learnableByHanzi } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import type { Token } from "@/lib/types";

export function TokenLine({
  tokens,
  size = "inline",
  blankAt,
  blankRevealed = false,
}: {
  tokens: Token[];
  size?: "inline" | "card" | "sentence";
  blankAt?: number;
  blankRevealed?: boolean;
}) {
  const t = useT();
  const { locale, pinyinMode } = useProgress();
  const [open, setOpen] = useState<number | null>(null);
  const [sheet, setSheet] = useState<WordLookupTarget | null>(null);
  const token = open === null ? undefined : tokens[open];
  const itemId = token?.wordId ?? token?.supportId;
  const item = (itemId ? getLearnable(itemId) : undefined) ?? (token ? learnableByHanzi(token.text) : undefined);
  const type = size === "card" ? "text-[64px] font-medium leading-tight" : size === "sentence" ? "text-2xl leading-9" : "text-xl leading-9";
  const contentIndexes = tokens.map((_, index) => tokens.slice(0, index + 1).filter((part) => part.kind !== "punct").length - 1);

  return (
    <div>
      <div className={`font-[family-name:var(--font-hanzi)] ${type}`}>
        {tokens.map((part, index) => {
          if (part.kind === "punct") return <span key={index}>{part.text}</span>;
          const contentIndex = contentIndexes[index] ?? -1;
          if (contentIndex === blankAt && !blankRevealed) return <span key={index}>____</span>;
          const revealed = contentIndex === blankAt && blankRevealed;
          return (
            <button
              key={index}
              type="button"
              className={`inline-flex min-h-11 min-w-9 items-center justify-center rounded-md px-0.5 underline decoration-line underline-offset-4 hover:bg-secondary-soft ${revealed ? "text-success" : ""}`}
              onClick={() => setOpen(open === index ? null : index)}
            >
              {part.text}
            </button>
          );
        })}
      </div>
      {token ? (
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-line bg-paper px-3 py-2 text-base text-muted">
          <div className="flex flex-wrap items-baseline gap-1.5">
            <span className="font-[family-name:var(--font-hanzi)] text-lg font-medium text-ink" lang="zh-CN">{item?.hanzi ?? token.text}</span>
            {/* Tapping a word asks for help, so show its pinyin unless pinyin is switched off. */}
            {pinyinMode !== "never" && (item?.pinyin || token.pinyin) ? <span className="text-lg text-ink">{item?.pinyin ?? token.pinyin}</span> : null}
            {item ? <span>· {item.gloss[locale]}</span> : null}
          </div>
          <div className="flex items-center gap-1.5">
            <SpeechButton text={token.text} pronunciation={token.pinyin} />
            <WordLookupButton
              label={t("lookup.cta")}
              onClick={() =>
                setSheet({
                  hanzi: token.text,
                  pinyin: token.pinyin ?? item?.pinyin,
                  itemId: item?.id ?? itemId,
                })
              }
            />
          </div>
        </div>
      ) : null}
      {sheet ? <WordLookupSheet target={sheet} onClose={() => setSheet(null)} /> : null}
    </div>
  );
}
