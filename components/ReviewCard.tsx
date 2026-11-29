"use client";

import { Layers } from "lucide-react";
import Link from "next/link";
import { Card } from "@/components/ui";
import { useT } from "@/lib/i18n";
import { untilText } from "@/lib/practice-queue";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";

/**
 * Reviews at a glance. With cards due: how many, and a button to start. With none: "up to date",
 * when the next one arrives, and a quieter way to practise anyway.
 */
export function ReviewCard() {
  const t = useT();
  const { reviewSchedule: { due, nextAt, now }, seen } = useProgress();
  const hasWords = seen.size > 0;
  const go = (event: React.MouseEvent, href: string) => openOffline(event, href);
  return (
    <Card data-review-card>
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary-soft text-secondary" aria-hidden>
          <Layers size={20} />
        </span>
        <div className="flex-1">
          <p className="font-bold">{due ? t("review.pending", { count: due }) : t(hasWords ? "review.upToDate" : "review.none")}</p>
          <p className="text-sm text-muted">
            {due ? t("review.pendingBody") : hasWords ? (nextAt ? t("review.nextIn", { when: untilText(nextAt, now) }) : t("review.nextNone")) : t("review.noneBody")}
          </p>
        </div>
      </div>
      {due ? (
        <Link href="/app/practice/session" onClick={(event) => go(event, "/app/practice/session")} className="btn-primary pressable mt-4 inline-flex items-center justify-center">
          {t("practice.review")}
        </Link>
      ) : nextAt !== null ? (
        <Link href="/app/practice/session?extra=1" onClick={(event) => go(event, "/app/practice/session?extra=1")} className="btn-ghost pressable mt-4 inline-flex items-center justify-center">
          {t("review.anyway")}
        </Link>
      ) : null}
    </Card>
  );
}
