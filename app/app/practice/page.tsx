"use client";

import { Layers, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { PracticeSettingsSheet } from "@/components/PracticeSettingsSheet";
import { SpeechButton } from "@/components/SpeechButton";
import { WordLookupButton, WordLookupSheet, type WordLookupTarget } from "@/components/WordLookupSheet";
import { getLearnable, trackById } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { ReviewCard } from "@/components/ReviewCard";
import { resumeHref } from "@/lib/unlock";
import { openOffline } from "@/lib/warm-shell";

const TRAINERS = [
  { href: "/app/pinyin", icon: "🎧", title: "pinyin.title", body: "practice.pinyinBody" },
  { href: "/app/grammar", icon: "🧩", title: "grammar.title", body: "practice.grammarBody" },
  { href: "/app/situations", icon: "💬", title: "situation.title", body: "practice.situationsBody" },
];

export default function PracticePage() {
  const { ready, seen, locale, pinyinFor, track, passed, practice, setPractice, reviewSchedule: { due } } = useProgress();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = useT();
  const [query, setQuery] = useState("");
  const [lookup, setLookup] = useState<WordLookupTarget | null>(null);
  if (!ready) return <LoadingRows />;
  const resume = resumeHref(trackById(track)?.levels.flatMap((level) => level.units) ?? [], passed);
  const words = [...seen].map((id) => getLearnable(id)).filter((item) => !!item);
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
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-secondary-soft text-secondary" aria-hidden>
            <Layers size={30} />
          </span>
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
      <section className="mt-8" aria-labelledby="trainers-title">
        <h2 id="trainers-title" className="font-semibold">{t("practice.trainers")}</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {TRAINERS.map((row) => (
            <li key={row.href}>
              <HubCard href={row.href} onClick={(event) => openOffline(event, row.href)} title={`${row.icon} ${t(row.title)}`} body={t(row.body)} />
            </li>
          ))}
        </ul>
      </section>
      {words.length ? (
        <div className="mt-8 flex flex-wrap items-center justify-between gap-x-3">
          <h2 className="font-semibold">{t("practice.words")} · {words.length}</h2>
          <Link href="/app/practice/characters" onClick={(event) => openOffline(event, "/app/practice/characters")} className="pressable inline-flex min-h-11 items-center rounded-xl px-3 text-sm font-semibold text-secondary-strong hover:bg-secondary-soft">
            {t("characters.title")}
          </Link>
        </div>
      ) : null}
      {words.length ? <input className="mt-3 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base" type="search" aria-label={t("practice.search")} placeholder={t("practice.search")} value={query} onChange={(e) => setQuery(e.target.value)} /> : null}
      {query.trim() && filtered.length === 0 ? <p className="mt-3 text-base text-muted">{t("practice.noMatch")}</p> : null}
      <ul className="mt-3 flex flex-col gap-2">
        {filtered.map((item) => (
          <li key={item.id} className="flex items-center gap-1 rounded-2xl border border-line bg-surface pr-2 hover:border-line-strong">
            <Link href={`/app/word/${item.id}`} onClick={(event) => openOffline(event, `/app/word/${item.id}`)} className="flex min-w-0 flex-1 items-baseline justify-between gap-3 py-3 pl-4">
              <span className="font-[family-name:var(--font-hanzi)] text-[22px] font-medium md:text-[26px]">{item.hanzi}</span>
              <span className="text-right text-base md:text-lg">
                {pinyinFor(item.id) ? <span className="mr-2 text-lg text-muted">{item.pinyin}</span> : null}
                {item.gloss[locale]}
              </span>
            </Link>
            <WordLookupButton label={t("lookup.cta")} onClick={() => setLookup({ hanzi: item.hanzi, pinyin: item.pinyin, itemId: item.id })} />
            <SpeechButton text={item.hanzi} />
          </li>
        ))}
      </ul>
      {lookup ? <WordLookupSheet target={lookup} onClose={() => setLookup(null)} /> : null}
      {settingsOpen ? <PracticeSettingsSheet value={practice} onChange={setPractice} onClose={() => setSettingsOpen(false)} /> : null}
    </main>
  );
}
