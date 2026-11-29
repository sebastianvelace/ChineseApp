"use client";

import { Layers, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { PracticeSettingsSheet } from "@/components/PracticeSettingsSheet";
import { getLearnable, trackById } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { queueOptions } from "@/lib/practice-options";
import { practiceQueue } from "@/lib/practice-queue";
import { resumeHref } from "@/lib/unlock";
import { openOffline } from "@/lib/warm-shell";

const TRAINERS = [
  { href: "/app/pinyin", icon: "🎧", title: "pinyin.title", body: "practice.pinyinBody" },
  { href: "/app/grammar", icon: "🧩", title: "grammar.title", body: "practice.grammarBody" },
  { href: "/app/situations", icon: "💬", title: "situation.title", body: "practice.situationsBody" },
];

export default function PracticePage() {
  const { ready, cards, seen, seenItems, locale, pinyinFor, track, passed, practice, setPractice } = useProgress();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const t = useT();
  const [query, setQuery] = useState("");
  const [now] = useState(() => Date.now());
  const due = useMemo(() => (ready ? practiceQueue(cards, seenItems, new Date(), queueOptions(practice)) : []), [ready, cards, seenItems, practice]);
  if (!ready) return <LoadingRows />;
  const resume = resumeHref(trackById(track)?.levels[0]?.units ?? [], passed);
  const upcoming = cards.map((card) => new Date(card.due).getTime()).filter((time) => time > now).sort((a, b) => a - b)[0];
  const nextDue = upcoming ? new Date(upcoming).toLocaleString(locale === "es" ? "es" : "en", { weekday: "long", hour: "numeric", minute: "2-digit" }) : "";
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
      {due.length ? (
        <>
          <p className="mt-6 text-lg font-semibold">{t("practice.due", { count: due.length })}</p>
          <Link href="/app/practice/session" onClick={(event) => openOffline(event, "/app/practice/session")} className="btn-primary mt-3 inline-flex items-center justify-center">{t("practice.review")}</Link>
        </>
      ) : words.length === 0 ? (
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
          <p className="text-lg font-semibold">{t("practice.none")}</p>
          <p className="mt-1 text-muted">{nextDue ? t("practice.emptyWait", { when: nextDue }) : t("practice.noneBody")}</p>
          {resume ? (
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
      {words.length ? <h2 className="mt-8 font-semibold">{t("practice.words")} · {words.length}</h2> : null}
      {words.length ? <input className="mt-3 w-full rounded-xl border border-line bg-surface px-4 py-3 text-base" type="search" aria-label={t("practice.search")} placeholder={t("practice.search")} value={query} onChange={(e) => setQuery(e.target.value)} /> : null}
      {query.trim() && filtered.length === 0 ? <p className="mt-3 text-base text-muted">{t("practice.noMatch")}</p> : null}
      <ul className="mt-3 flex flex-col gap-2">
        {filtered.map((item) => (
          <li key={item.id}>
            <Link href={`/app/word/${item.id}`} onClick={(event) => openOffline(event, `/app/word/${item.id}`)} className="flex items-baseline justify-between gap-3 rounded-2xl bg-surface px-4 py-3">
              <span className="font-[family-name:var(--font-hanzi)] text-[22px] font-medium">{item.hanzi}</span>
              <span className="text-base">
                {pinyinFor(item.id) ? <span className="mr-2 text-lg text-muted">{item.pinyin}</span> : null}
                {item.gloss[locale]}
              </span>
            </Link>
          </li>
        ))}
      </ul>
      {settingsOpen ? <PracticeSettingsSheet value={practice} onChange={setPractice} onClose={() => setSettingsOpen(false)} /> : null}
    </main>
  );
}
