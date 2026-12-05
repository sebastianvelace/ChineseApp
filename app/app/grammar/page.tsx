"use client";

import { ChevronRight, Search } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { Seal } from "@/components/Seal";
import { Segmented } from "@/components/ui";
import { GRAMMAR_LEVELS, hubsForLevel, parseGrammarLevel, pointsByCategory, type GrammarLevel, type GrammarPoint } from "@/lib/grammar";
import { guideFolders, guidesForLevel } from "@/lib/guides";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { activeHskLevelFor } from "@/lib/unlock";
import type { Locale } from "@/lib/types";
import { openOffline } from "@/lib/warm-shell";

/**
 * The Grammar tab: one picker for the basics (sounds and characters) or an HSK level.
 * It opens on the learner's own level; each level starts with its sheets and topics, then every syllabus point.
 */
export default function GrammarHome() {
  return (
    <Suspense fallback={<LoadingRows />}>
      <GrammarHomeContent />
    </Suspense>
  );
}

function GrammarHomeContent() {
  const { ready, locale, passed } = useProgress();
  const t = useT();
  // Read through the router: on a client navigation the page renders before window.location changes.
  const searchParams = useSearchParams();
  const raw = searchParams.get("level");
  const [picked, setView] = useState<GrammarView | null>(null);
  const [query, setQuery] = useState("");

  if (!ready) return <LoadingRows />;
  // No level in the URL: open on the learner's own HSK level (known only once progress is loaded).
  const view: GrammarView = picked ?? (raw === "basics" ? "basics" : raw ? parseGrammarLevel(raw) : activeHskLevelFor(passed));
  const choose = (value: GrammarView) => {
    setView(value);
    setQuery("");
    keepViewInUrl(value);
  };

  return (
    <main className="px-5 py-6">
      <h1 className="text-3xl font-bold">{t("nav.grammar")}</h1>
      <p className="mt-1 text-muted">{t("grammar.home")}</p>
      <Segmented
        className="mt-5 sm:max-w-md"
        label={t("grammar.levels")}
        options={[{ value: "basics" as GrammarView, label: t("grammar.basicsTab") }, ...GRAMMAR_LEVELS.map((value) => ({ value: value as GrammarView, label: `HSK ${value}` }))]}
        value={view}
        onChange={choose}
      />
      {view === "basics" ? <Basics locale={locale} /> : <LevelGrammar level={view} locale={locale} query={query} setQuery={setQuery} />}
    </main>
  );
}

type GrammarView = GrammarLevel | "basics";

/** Sounds and characters, one line per sheet, grouped by folder in study order. */
function Basics({ locale }: { locale: Locale }) {
  const t = useT();
  return (
    <section aria-labelledby="fundamentals-title" className="mt-6">
      <h2 id="fundamentals-title" className="text-xl font-bold">{t("grammar.fundamentals")}</h2>
      <p className="mt-1 text-sm text-muted">{t("grammar.fundamentalsBody")}</p>
      {guideFolders().map(({ folder, guides }) => (
        <section key={folder.id} aria-labelledby={`folder-${folder.id}`} className="mt-5">
          <h3 id={`folder-${folder.id}`} className="text-xs font-bold uppercase tracking-wide text-muted">{folder.title[locale]}</h3>
          <ul className="mt-2 divide-y divide-line overflow-hidden rounded-2xl border border-line bg-surface">
            {guides.map((guide) => (
              <ListRow key={guide.id} href={`/app/guides/${guide.id}`} title={guide.title[locale]} body={guide.summary[locale]} />
            ))}
            {folder.id === "pronunciation" ? <ListRow href="/app/pinyin" title={t("grammar.pinyinTrainer")} body={t("pinyin.body")} seal="音" /> : null}
          </ul>
        </section>
      ))}
    </section>
  );
}

/** One level: its review sheets and practice topics, then every syllabus point by chapter. */
function LevelGrammar({ level, locale, query, setQuery }: { level: GrammarLevel; locale: Locale; query: string; setQuery: (value: string) => void }) {
  const t = useT();
  const q = query.trim().toLowerCase();
  const groups = pointsByCategory(level)
    .map((group) => ({ ...group, points: group.points.filter((point) => !q || matches(point, q)) }))
    .filter((group) => group.points.length > 0);
  const total = pointsByCategory(level).reduce((sum, group) => sum + group.points.length, 0);
  const hubs = hubsForLevel(level);
  const sheets = guidesForLevel(level);
  return (
    <section aria-labelledby="levels-title" className="mt-6">
      <h2 id="levels-title" className="text-xl font-bold">{t("grammar.levelTitle", { level })}</h2>
      <p className="mt-1 text-sm text-muted">{t("grammar.byLevelBody")}</p>

      {sheets.length || hubs.length ? (
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {sheets.map((guide) => {
            const href = `/app/guides/${guide.id}`;
            return (
              <li key={guide.id}>
                <HubCard href={href} onClick={(event) => openOffline(event, href)} tag={t("grammar.sheetTag")} title={guide.title[locale]} body={guide.summary[locale]} />
              </li>
            );
          })}
          {hubs.map((hub) => {
            const href = `/app/grammar/${hub.id}`;
            return (
              <li key={hub.id}>
                <HubCard href={href} onClick={(event) => openOffline(event, href)} tag={t("grammar.topicTag")} title={hub.title[locale]} body={hub.summary[locale]} />
              </li>
            );
          })}
        </ul>
      ) : null}

      <h3 className="mt-7 font-semibold">{t("grammar.allPoints", { level, count: total })}</h3>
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
  );
}

function ListRow({ href, title, body, seal }: { href: string; title: string; body: string; seal?: string }) {
  return (
    <li>
      <Link href={href} onClick={(event) => openOffline(event, href)} className="flex min-h-14 items-center gap-3 px-4 py-3 hover:bg-paper-sunken">
        {seal ? <Seal char={seal} size="sm" /> : null}
        <span className="min-w-0 flex-1">
          <span className="block font-semibold leading-snug">{title}</span>
          <span className="mt-0.5 line-clamp-1 block text-sm text-muted">{body}</span>
        </span>
        <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
      </Link>
    </li>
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

/** Keep the view in the URL, so coming back from a grammar point lands on the same level. */
function keepViewInUrl(view: GrammarView) {
  const url = new URL(window.location.href);
  url.searchParams.set("level", String(view));
  window.history.replaceState(window.history.state, "", url);
}
