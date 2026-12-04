"use client";

import { Check } from "lucide-react";
import { ProgressBar } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { MASTERY_DAYS, type WordMastery } from "@/lib/mastery";

/** Spoken summary used by both sizes, so screen readers hear the same thing. */
function useMasteryLabel(mastery: WordMastery): string {
  const t = useT();
  if (mastery.state === "unrated") return t("mastery.unrated");
  const parts = [t(`mastery.${mastery.state}`)];
  if (mastery.percent !== null) parts.push(t("mastery.recall", { percent: mastery.percent }));
  if (mastery.state === "progress") parts.push(t("mastery.days", { days: mastery.days, total: MASTERY_DAYS }));
  return parts.join(" · ");
}

/** Small chip for list rows: the percent, or the state when there is no percent yet. */
export function MasteryChip({ mastery }: { mastery: WordMastery }) {
  const t = useT();
  const label = useMasteryLabel(mastery);
  const look = mastery.state === "mastered"
    ? "bg-paper-sunken text-success"
    : mastery.state === "unrated" ? "bg-paper-sunken text-muted" : "bg-paper-sunken text-ink";
  return (
    <span className={`inline-flex min-h-6 shrink-0 items-center gap-1 rounded-full px-2 text-xs font-bold tabular-nums ${look}`} role="img" aria-label={label} title={label}>
      {mastery.state === "mastered" ? <Check size={12} aria-hidden /> : null}
      {mastery.percent !== null ? `${mastery.percent}%` : t("mastery.unratedShort")}
    </span>
  );
}

/** Full card for the word page: state, chance of recall today, and the days still needed. */
export function MasteryPanel({ mastery }: { mastery: WordMastery }) {
  const t = useT();
  return (
    <section aria-labelledby="mastery-title" className="mx-auto mt-5 max-w-md rounded-2xl border border-line bg-surface px-4 py-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="mastery-title" className="font-semibold">{t(`mastery.${mastery.state}`)}</h2>
        {mastery.percent !== null ? <span className="text-2xl font-bold tabular-nums">{mastery.percent}%</span> : null}
      </div>
      {mastery.percent !== null ? (
        <div className="mt-2">
          <ProgressBar value={mastery.percent} max={100} label={t("mastery.recall", { percent: mastery.percent })} size="sm" />
          <p className="mt-1 text-sm text-muted">{t("mastery.recall", { percent: mastery.percent })}</p>
        </div>
      ) : null}
      {mastery.state === "progress" ? (
        <p className="mt-2 text-sm text-muted">{t("mastery.daysHint", { days: mastery.days, total: MASTERY_DAYS })}</p>
      ) : null}
      {mastery.state === "unrated" ? <p className="mt-1 text-sm text-muted">{t("mastery.unratedHint")}</p> : null}
      {mastery.state === "mastered" ? <p className="mt-1 text-sm text-muted">{t("mastery.masteredHint")}</p> : null}
    </section>
  );
}
