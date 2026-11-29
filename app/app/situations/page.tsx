"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { allSituations } from "@/lib/situations";
import { openOffline } from "@/lib/warm-shell";

/** Real situations as short conversations: hear a line, pick what you'd answer. */
export default function Situations() {
  const { ready, locale } = useProgress();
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
        {allSituations().map((situation) => (
          <li key={situation.id}>
            <HubCard href={`/app/situations/${situation.id}`} onClick={(event) => openOffline(event, `/app/situations/${situation.id}`)} title={`${situation.emoji} ${situation.title[locale]}`} body={situation.setting[locale]} tag={situation.level} />
          </li>
        ))}
      </ul>
    </main>
  );
}
