"use client";

import { CheckCircle2, ChevronDown, Circle, Trophy, X } from "lucide-react";
import { useState } from "react";
import Link from "next/link";
import { Card, ProgressBar } from "@/components/ui";
import { ACHIEVEMENT_CATEGORIES, achievements, achievementsPreview, dailyQuests, newAchievements, type Achievement } from "@/lib/achievements";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { Seal } from "@/components/Seal";

/** Today's three quests, tied to things that teach (not just XP). */
export function DailyQuests({ className = "mt-4" }: { className?: string } = {}) {
  const t = useT();
  // Same day as the goal ring and the header, so all of them show the same XP.
  const { state, today } = useProgress();
  const quests = dailyQuests(state, today);
  const done = quests.filter((quest) => quest.done).length;
  return (
    <Card className={className} aria-labelledby="quests-title">
      <div className="flex items-baseline justify-between">
        <h2 id="quests-title" className="text-lg font-bold">
          {t("quests.title")}
        </h2>
        <span className="text-sm font-semibold text-muted">{t("quests.count", { done, total: quests.length })}</span>
      </div>
      <ul className="mt-3 flex flex-col gap-3">
        {quests.map((quest) => (
          <li key={quest.id} className="flex items-center gap-3">
            {quest.done ? <CheckCircle2 size={22} className="shrink-0 text-success" aria-hidden /> : <Circle size={22} className="shrink-0 text-line-strong" aria-hidden />}
            <div className="min-w-0 flex-1">
              <p className={`text-base font-semibold ${quest.done ? "text-muted line-through" : ""}`}>{t(`quest.${quest.id}`, { count: quest.max })}</p>
              <div className="mt-1 flex items-center gap-2">
                <ProgressBar value={quest.value} max={quest.max} size="sm" label={t("quests.progress", { value: quest.value, max: quest.max })} />
                <span className="shrink-0 text-xs font-semibold tabular-nums text-muted">
                  {quest.value}/{quest.max}
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </Card>
  );
}

/** A short "new achievement" note, shown until dismissed. */
export function AchievementBanner() {
  const t = useT();
  const { state, markAchievementsSeen } = useProgress();
  const fresh = newAchievements(state, state.achievementsSeen);
  const first = fresh[0];
  if (!first) return null;
  return (
    <div className="pop-in mt-4 flex items-center gap-3 rounded-[var(--radius-card)] border-2 border-gold/40 bg-surface p-4 shadow-card" role="status">
      <Seal char={first.seal} tone="stamp" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-gold">{t("achievements.new")}</p>
        <p className="font-bold">{t(`achievement.${first.id}`)}</p>
        {fresh.length > 1 ? <p className="text-sm text-muted">{t("achievements.more", { count: fresh.length - 1 })}</p> : null}
      </div>
      <Link href="/app/me#achievements" className="text-sm font-semibold text-secondary" onClick={() => markAchievementsSeen(fresh.map((row) => row.id))}>
        {t("achievements.see")}
      </Link>
      <button type="button" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-muted" aria-label={t("sheet.close")} onClick={() => markAchievementsSeen(fresh.map((row) => row.id))}>
        <X size={18} aria-hidden />
      </button>
    </div>
  );
}

function AchievementCards({ rows }: { rows: readonly Achievement[] }) {
  const t = useT();
  return (
    <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
      {rows.map((row) => (
        <li key={row.id} className="flex flex-col rounded-2xl border border-line bg-surface p-3">
          <Seal char={row.seal} tone={row.unlocked ? "stamp" : "muted"} size="sm" />
          <span className="mt-2 text-sm font-bold">{t(`achievement.${row.id}`)}</span>
          <span className="mt-1 text-xs text-muted">{t(row.requirement, { count: row.max })}</span>
          {row.unlocked ? null : (
            <div className="mt-auto flex items-center gap-2 pt-2">
              <ProgressBar value={row.value} max={row.max} size="sm" label={t("quests.progress", { value: row.value, max: row.max })} />
              <span aria-hidden className="shrink-0 text-xs tabular-nums text-muted">{row.value}/{row.max}</span>
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Keep the preview short and make the full collection browsable by skill. */
export function AchievementGrid() {
  const t = useT();
  const { state } = useProgress();
  const [all, setAll] = useState(false);
  const rows = achievements(state);
  const unlocked = rows.filter((row) => row.unlocked).length;
  return (
    <section id="achievements" className="mt-6 scroll-mt-4" aria-labelledby="achievements-title">
      <div className="flex items-baseline justify-between">
        <h2 id="achievements-title" className="flex items-center gap-2 text-lg font-bold">
          <Trophy size={20} className="text-gold" aria-hidden /> {t("achievements.title")}
        </h2>
        <span className="text-sm font-semibold text-muted">{t("quests.count", { done: unlocked, total: rows.length })}</span>
      </div>
      {all ? null : <AchievementCards rows={achievementsPreview(rows)} />}
      <button type="button" className="pressable mt-3 inline-flex min-h-11 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-secondary-strong hover:bg-secondary-soft" aria-expanded={all} onClick={() => setAll(!all)}>
        {all ? t("achievements.fewer") : t("achievements.all", { count: rows.length })}
        <ChevronDown size={16} className={all ? "rotate-180" : ""} aria-hidden />
      </button>
      {all ? (
        <div className="mt-2 grid gap-2">
          {ACHIEVEMENT_CATEGORIES.map((category) => {
            const group = rows.filter((row) => row.category === category);
            const done = group.filter((row) => row.unlocked).length;
            return (
              <details key={category} className="group rounded-2xl border border-line bg-paper-sunken px-3 open:pb-3">
                <summary className="flex min-h-11 cursor-pointer list-none items-center gap-2 font-bold">
                  {t(`achievements.category.${category}`)}
                  <span className="ml-auto text-sm font-semibold text-muted">{t("quests.count", { done, total: group.length })}</span>
                  <ChevronDown size={16} className="shrink-0 text-muted group-open:rotate-180" aria-hidden />
                </summary>
                <AchievementCards rows={group} />
              </details>
            );
          })}
        </div>
      ) : null}
    </section>
  );
}
