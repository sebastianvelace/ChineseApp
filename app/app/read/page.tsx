"use client";

import { CourseText } from "@/components/CourseText";

import { BookOpen, Check, ChevronDown, ChevronRight, Search } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { Chip, EmptyState, Segmented } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { allReadings, readingHskLevel, TOPICS, type ReadingTopic } from "@/lib/readings";
import { openOffline } from "@/lib/warm-shell";
import { Seal } from "@/components/Seal";
import { sealCharacter } from "@/lib/seal";

const PAGE = 20;
type Status = "all" | "unread" | "read";

/** Library: cards with topic and level, filters, search, and "load more" instead of page numbers. */
function ReadLibraryContent() {
  const { ready, locale, readings } = useProgress();
  const t = useT();
  const [topic, setTopic] = useState<ReadingTopic | "all">("all");
  const [level, setLevel] = useState<1 | 2 | 3 | "all">("all");
  const [status, setStatus] = useState<Status>("all");
  const [query, setQuery] = useState("");
  const [limit, setLimit] = useState(PAGE);
  const list = useMemo(() => {
    const q = query.trim().toLowerCase();
    return allReadings().filter((reading) => {
      if (topic !== "all" && reading.topic !== topic) return false;
      if (level !== "all" && readingHskLevel(reading.level) !== level) return false;
      if (status === "read" && !readings[reading.id]) return false;
      if (status === "unread" && readings[reading.id]) return false;
      if (!q) return true;
      return [reading.title.zh, reading.title.es, reading.title.en, reading.summary.es, reading.summary.en].some((value) => value.toLowerCase().includes(q));
    });
  }, [topic, level, status, query, readings]);
  if (!ready) return <LoadingRows />;
  const readCount = allReadings().filter((reading) => readings[reading.id]).length;

  return (
    <main className="px-5 py-6">
      <h1 className="text-3xl font-bold">{t("library.title")}</h1>
      <p className="mt-1 text-muted">{t("library.body", { read: readCount, total: allReadings().length })}</p>
      <div className="app-illustration relative mt-4 h-20 overflow-hidden rounded-xl border border-line bg-paper-sunken sm:h-24">
        <Image src="/art/reading-pavilion.webp" alt="" fill unoptimized sizes="(min-width: 1024px) 720px, 100vw" className="object-cover object-[center_55%]" />
      </div>
      <Link href="/app/situations" onClick={(event) => openOffline(event, "/app/situations")} className="pressable lift mt-4 flex items-center gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-card">
        <Seal char="话" />
        <span className="min-w-0 flex-1">
          <span className="block font-bold">{t("situation.title")}</span>
          <span className="block text-sm text-muted">{t("read.situationsBody")}</span>
        </span>
        <ChevronRight size={20} className="shrink-0 text-muted" aria-hidden />
      </Link>

      <label className="relative mt-5 block">
        <span className="sr-only">{t("library.search")}</span>
        <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
        <input
          type="search"
          className="w-full rounded-xl border border-line bg-surface py-3 pr-4 pl-11 text-base"
          placeholder={t("library.search")}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setLimit(PAGE);
          }}
        />
      </label>

      <Segmented
        className="mt-3 sm:max-w-md"
        label={t("library.level")}
        options={(["all", 1, 2, 3] as const).map((value) => ({ value, label: value === "all" ? t("library.allLevels") : `HSK ${value}` }))}
        value={level}
        onChange={(value) => { setLevel(value); setLimit(PAGE); }}
      />
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <label className="relative">
          <span className="sr-only">{t("library.topic")}</span>
          <select
            className="min-h-11 appearance-none rounded-full border border-line bg-surface py-2 pr-9 pl-4 text-sm font-bold text-ink"
            value={topic}
            onChange={(event) => { setTopic(event.target.value as ReadingTopic | "all"); setLimit(PAGE); }}
          >
            {(["all", ...TOPICS] as const).map((value) => (
              <option key={value} value={value}>{value === "all" ? t("library.allTopics") : t(`topic.${value}`)}</option>
            ))}
          </select>
          <ChevronDown size={16} className="pointer-events-none absolute top-1/2 right-3 -translate-y-1/2 text-muted" aria-hidden />
        </label>
        <Segmented
          className="min-w-0 flex-1"
          label={t("library.status")}
          options={(["all", "unread", "read"] as const).map((value) => ({ value, label: t(`library.${value}`) }))}
          value={status}
          onChange={(value) => { setStatus(value); setLimit(PAGE); }}
        />
      </div>

      {list.length === 0 ? (
        <div className="mt-10">
          <EmptyState icon={BookOpen} title={t("library.noneTitle")} body={t("library.noneBody")} />
        </div>
      ) : (
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          {list.slice(0, limit).map((reading) => (
            <li key={reading.id}>
              <Link href={`/app/read/${reading.id}`} onClick={(event) => openOffline(event, `/app/read/${reading.id}`)} className="pressable lift flex h-full gap-4 rounded-[var(--radius-card)] bg-surface p-4 shadow-card">
                <Seal char={sealCharacter(reading.title.zh)} tone={readings[reading.id] ? "stamp" : "line"} size="lg" />
                <span className="min-w-0 flex-1">
                  <span className="flex flex-wrap gap-1.5">
                    <Chip tone="accent">{`HSK ${readingHskLevel(reading.level)}`}</Chip>
                    <Chip>{t(`topic.${reading.topic}`)}</Chip>
                    {readings[reading.id] ? (
                      <Chip tone="warm">
                        <Check size={12} className="mr-0.5" aria-hidden /> {t("reader.read")}
                      </Chip>
                    ) : null}
                  </span>
                  <span className="mt-2 block font-bold">{reading.title[locale]}</span>
                  <span className="block font-[family-name:var(--font-hanzi)] text-lg">{reading.title.zh}</span>
                  {reading.summary[locale] !== reading.title[locale] ? <span className="mt-1 block text-sm text-muted">{reading.summary[locale]}</span> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {list.length > limit ? (
        <button type="button" className="btn-ghost mt-4" onClick={() => setLimit(limit + PAGE)}>
          {t("library.more", { count: Math.min(PAGE, list.length - limit) })}
        </button>
      ) : null}
    </main>
  );
}

export default function ReadLibrary() {
  return <CourseText><ReadLibraryContent /></CourseText>;
}
