"use client";

import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { GRAMMAR_LEVELS, hubsForLevel, parseGrammarLevel, pointsByCategory, type GrammarLevel, type GrammarPoint } from "@/lib/grammar";
import { guideFolders, guidesForLevel } from "@/lib/guides";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import type { Locale } from "@/lib/types";
import { openOffline } from "@/lib/warm-shell";

/**
 * The Grammar tab: fundamentals first (sounds and characters), then the whole official
 * HSK syllabus by level, with the short practice topics on top of each level.
 */
export default function GrammarHome() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <GrammarHomeContent />
    </Suspense>
  );
}

function GrammarHomeContent() {
  const { ready, locale } = useProgress();
  const t = useT();
  // Read through the router: on a client navigation the page renders before window.location changes.
  const searchParams = useSearchParams();
  const [level, setLevel] = useState<GrammarLevel>(() => parseGrammarLevel(searchParams.get("level")));
  const [query, setQuery] = useState("");

  if (!ready) return <LoadingRows />;
  const q = query.trim().toLowerCase();
  const groups = pointsByCategory(level)
    .map((group) => ({ ...group, points: group.points.filter((point) => !q || matches(point, q)) }))
    .filter((group) => group.points.length > 0);
  const total = pointsByCategory(level).reduce((sum, group) => sum + group.points.length, 0);
  const hubs = hubsForLevel(level);
  const sheets = guidesForLevel(level);

  return (
    <main className="px-5 py-6">
      <h1 className="text-3xl font-bold">{t("nav.grammar")}</h1>
      <p className="mt-1 text-muted">{t("grammar.home")}</p>

      <section aria-labelledby="fundamentals-title" className="mt-7">
        <h2 id="fundamentals-title" className="text-xl font-bold">{t("grammar.fundamentals")}</h2>
        <p className="mt-1 text-sm text-muted">{t("grammar.fundamentalsBody")}</p>
        {guideFolders().map(({ folder, guides }) => (
          <div key={folder.id} className="mt-4">
            <h3 className="font-semibold">{folder.title[locale]}</h3>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {guides.map((guide) => {
                const href = `/app/guides/${guide.id}`;
                return (
                  <li key={guide.id}>
                    <HubCard href={href} onClick={(event) => openOffline(event, href)} tag={t("guides.sheet", { number: guide.number })} title={guide.title[locale]} body={guide.summary[locale]} />
                  </li>
                );
              })}
              {folder.id === "pronunciation" ? (
                <li>
                  <HubCard href="/app/pinyin" onClick={(event) => openOffline(event, "/app/pinyin")} title={t("grammar.pinyinTrainer")} body={t("pinyin.body")} />
                </li>
              ) : null}
            </ul>
          </div>
        ))}
      </section>

      <section aria-labelledby="levels-title" className="mt-9">
        <h2 id="levels-title" className="text-xl font-bold">{t("grammar.byLevel")}</h2>
        <p className="mt-1 text-sm text-muted">{t("grammar.byLevelBody")}</p>
        <div className="mt-3 flex gap-2" role="group" aria-label={t("grammar.levels")}>
          {GRAMMAR_LEVELS.map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={level === value}
              onClick={() => {
                setLevel(value);
                setQuery("");
                keepLevelInUrl(value);
              }}
              className={`min-h-11 flex-1 rounded-full border-2 px-4 text-sm font-bold sm:flex-none ${level === value ? "border-secondary bg-secondary-soft text-secondary-strong" : "border-line bg-surface text-muted"}`}
            >
              HSK {value}
            </button>
          ))}
        </div>

        {sheets.length ? (
          <>
            <h3 className="mt-5 font-semibold">{t("grammar.sheets")}</h3>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {sheets.map((guide) => {
                const href = `/app/guides/`;
                return (
                  <li key={guide.id}>
                    <HubCard href={href} onClick={(event) => openOffline(event, href)} tag={t("guides.sheet", { number: guide.number })} title={guide.title[locale]} body={guide.summary[locale]} />
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        {hubs.length ? (
          <>
            <h3 className="mt-5 font-semibold">{t("grammar.topics")}</h3>
            <ul className="mt-2 grid gap-3 sm:grid-cols-2">
              {hubs.map((hub) => {
                const href = `/app/grammar/${hub.id}`;
                return (
                  <li key={hub.id}>
                    <HubCard href={href} onClick={(event) => openOffline(event, href)} title={hub.title[locale]} body={hub.summary[locale]} />
                  </li>
                );
              })}
            </ul>
          </>
        ) : null}

        <h3 className="mt-6 font-semibold">{t("grammar.allPoints", { level, count: total })}</h3>
        <label className="relative mt-2 block">
          <span className="sr-only">{t("grammar.search", { level })}</span>
          <Search size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" aria-hidden />
          <input type="search" className="w-full rounded-xl border border-line bg-surface py-3 pr-4 pl-11 text-base" placeholder={t("grammar.search", { level })} value={query} onChange={(event) => setQuery(event.target.value)} />
        </label>
        {groups.length === 0 ? <p className="mt-3 text-muted">{t("grammar.noMatch")}</p> : null}
        {groups.map((group) => (
          <section key={group.category} aria-labelledby={`category-${group.category}`} className="mt-5">
            <h4 id={`category-${group.category}`} className="text-xs font-bold uppercase tracking-wide text-muted">
              {t(`grammar.category.${group.category}`)} · {group.points.length}
            </h4>
            <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
              {group.points.map((point) => <PointRow key={point.id} point={point} locale={locale} />)}
            </ul>
          </section>
        ))}
      </section>
    </main>
  );
}

function PointRow({ point, locale }: { point: GrammarPoint; locale: Locale }) {
  const href = `/app/grammar/${point.id}`;
  return (
    <li>
      <Link href={href} onClick={(event) => openOffline(event, href)} className="flex min-h-12 items-center gap-3 px-4 py-2.5 hover:bg-paper-sunken">
        <span className="min-w-0 flex-1">
          <span className="block font-medium">{point.title?.[locale]}</span>
          {point.patterns?.[0] ? <span className="block truncate text-sm text-muted" lang="zh-CN">{point.patterns[0]}</span> : null}
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
      </Link>
    </li>
  );
}

function matches(point: GrammarPoint, q: string): boolean {
  return [point.title?.es, point.title?.en, point.officialText, ...(point.patterns ?? [])].some((value) => value?.toLowerCase().includes(q));
}

/** Keep the level in the URL, so coming back from a grammar point lands on the same level. */
function keepLevelInUrl(level: GrammarLevel) {
  const url = new URL(window.location.href);
  if (level === 1) url.searchParams.delete("level");
  else url.searchParams.set("level", String(level));
  window.history.replaceState(window.history.state, "", url);
}
