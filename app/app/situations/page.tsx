"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { getUnit } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { allSituations, situationAvailable } from "@/lib/situations";
import { openOffline } from "@/lib/warm-shell";

/** Real situations as short conversations: hear a line, pick what you'd answer. */
export default function Situations() {
  const { ready, locale, passed } = useProgress();
  const t = useT();
  if (!ready) return <LoadingRows />;
  return (
    <main className="px-5 py-6">
      <Link href="/app/practice" aria-label={t("lesson.back")} onClick={(event) => openOffline(event, "/app/practice")} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <ChevronLeft size={22} aria-hidden />
      </Link>
      <h1 className="mt-2 text-3xl font-bold">{t("situation.title")}</h1>
      <p className="mt-1 text-muted">{t("situation.body")}</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {allSituations().map((situation) => {
          const unit = situation.unitIds.map(getUnit).find((row) => !!row);
          const available = situationAvailable(situation, passed);
          const href = available || !unit ? `/app/situations/${situation.id}` : `/app/unit/${unit.id}`;
          const body = available || !unit ? situation.setting[locale] : t("situation.unlock", { unit: unit.title[locale] });
          return (
            <li key={situation.id}>
              <HubCard href={href} onClick={(event) => openOffline(event, href)} title={`${situation.emoji} ${situation.title[locale]}`} body={body} tag={situation.level} />
            </li>
          );
        })}
      </ul>
    </main>
  );
}
