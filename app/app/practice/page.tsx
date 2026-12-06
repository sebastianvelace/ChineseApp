"use client";

import { SlidersHorizontal } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { MasteryChip } from "@/components/MasteryBadge";
import { PracticeSettingsSheet } from "@/components/PracticeSettingsSheet";
import { SpeechButton } from "@/components/SpeechButton";
import { HubCard } from "@/components/Drill";
import { getLearnable, trackById, wordsSeen } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { isWeak, masteryLookup, WEAK_PERCENT } from "@/lib/mastery";
import { useProgress } from "@/lib/progress";
import { ReviewCard } from "@/components/ReviewCard";
import { resumeHref } from "@/lib/unlock";
import { openOffline } from "@/lib/warm-shell";


/** The word list renders in pages: a long course would otherwise paint hundreds of rows at once. */
const PAGE_SIZE = 50;

export default function PracticePage() {
  const { ready, seen, locale, pinyinFor, track, passed, practice, setPractice, state, reviewSchedule: { due } } = useProgress();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = useT();
  const [query, setQuery] = useState("");
  const [shown, setShown] = useState(PAGE_SIZE);
  if (!ready) return <LoadingRows />;
  const resume = resumeHref(trackById(track)?.levels.flatMap((level) => level.units) ?? [], passed);
  const words = wordsSeen(seen).map((id) => getLearnable(id)).filter((item) => !!item);
  const masteryOf = masteryLookup(state.cards, state.reviews);
  const weak = words.filter((item) => isWeak(masteryOf([item.id]))).length;
  const filtered = words.filter((item) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    const digits = item.pinyinNumbered.toLowerCase();
    return item.hanzi.includes(query.trim()) || item.pinyin.toLowerCase().includes(q) || digits.includes(q) || item.gloss[locale].toLowerCase().includes(q);
  });
  return (
    <main className="px-5 py-6">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-3xl font-bold">{t("nav.practice")}</h1>
        <button type="button" className="flex h-11 w-11 items-center justify-center rounded-full text-muted" aria-label={t("practice.settings")} title={t("practice.settings")} onClick={() => setSettingsOpen(true)}>
          <SlidersHorizontal size={22} aria-hidden />
        </button>
      </div>
      {words.length === 0 && !due ? (
        <section className="mt-6 rounded-3xl bg-surface p-6 text-center" aria-labelledby="practice-empty">
          <div className="app-illustration relative mx-auto h-24 max-w-72 overflow-hidden rounded-xl bg-paper-sunken sm:h-28">
            <Image src="/art/practice-inkstone.webp" alt="" fill unoptimized sizes="(min-width: 640px) 288px, 70vw" className="object-cover" />
          </div>
          <h2 id="practice-empty" className="mt-4 text-xl font-bold">{t("practice.emptyTitle")}</h2>
          <p className="mt-2 text-base text-muted">{t("practice.emptyHow")}</p>
          <Link href={resume ?? "/app/learn"} onClick={(event) => openOffline(event, resume ?? "/app/learn")} className="btn-primary pressable mt-5 inline-flex items-center justify-center">
            {t(Object.keys(passed).length ? "practice.continue" : "practice.firstLesson")}
          </Link>
        </section>
      ) : (
        <div className="mt-6">
          {/* The desktop side rail carries the same card, so show this one below xl only. */}
          <div className="xl:hidden"><ReviewCard /></div>
          {!due && resume ? (
            <Link href={resume} onClick={(event) => openOffline(event, resume)} className="btn-primary pressable mt-3 inline-flex items-center justify-center">
              {t("practice.continue")}
            </Link>
          ) : null}
        </div>
      )}
      {words.length ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          <li>
            <HubCard href="/app/practice/characters" onClick={(event) => openOffline(event, "/app/practice/characters")} seal="字" title={t("characters.title")} body={t("practice.charactersBody")} />
          </li>
          {weak ? (
            <li>
              <HubCard href="/app/practice/session?weakest=1" onClick={(event) => openOffline(event, "/app/practice/session?weakest=1")} seal="弱" title={t("mastery.weakest")} body={t("practice.weakBody", { count: weak, percent: WEAK_PERCENT })} />
            </li>
          ) : null}
        </ul>
      ) : null}
      {words.length ? <h2 className="mt-8 font-semibold">{t("practice.words")} · {words.length}</h2> : null}
      {words.length ? <input className="mt-3 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base" type="search" aria-label={t("practice.search")} placeholder={t("practice.search")} value={query} onChange={(e) => { setQuery(e.target.value); setShown(PAGE_SIZE); }} /> : null}
      {query.trim() && filtered.length === 0 ? <p className="mt-3 text-base text-muted">{t("practice.noMatch")}</p> : null}
      <ul className="mt-3 flex flex-col gap-2">
        {filtered.slice(0, shown).map((item) => (
          <li key={item.id} className="flex items-center gap-1 rounded-2xl border border-line bg-surface pr-2 hover:border-line-strong">
            <Link href={`/app/word/${item.id}`} onClick={(event) => openOffline(event, `/app/word/${item.id}`)} className="flex min-w-0 flex-1 flex-col gap-0.5 py-2.5 pl-4">
              <span className="flex items-center gap-2">
                <span className="whitespace-nowrap font-[family-name:var(--font-hanzi)] text-[22px] font-medium md:text-[26px]">{item.hanzi}</span>
                <MasteryChip mastery={masteryOf([item.id])} />
              </span>
              <span className="truncate text-sm text-muted md:text-base">
                {pinyinFor(item.id) ? <span className="mr-2 text-ink">{item.pinyin}</span> : null}
                {item.gloss[locale]}
              </span>
            </Link>
            <SpeechButton text={item.hanzi} pronunciation={item.pinyin} />
          </li>
        ))}
      </ul>
      {filtered.length > shown ? (
        <button type="button" className="btn-ghost mt-3 w-full" onClick={() => setShown((count) => count + PAGE_SIZE)}>
          {t("practice.showMore", { count: Math.min(PAGE_SIZE, filtered.length - shown) })}
        </button>
      ) : null}
      {settingsOpen ? <PracticeSettingsSheet value={practice} onChange={setPractice} onClose={() => setSettingsOpen(false)} /> : null}
    </main>
  );
}
