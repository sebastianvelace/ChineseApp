"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { allGrammarHubs } from "@/lib/grammar";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";

/** Grammar by topic: short explanation, examples with audio, exercises with explained feedback. */
export default function GrammarHubs() {
  const { ready, locale } = useProgress();
  const t = useT();
  if (!ready) return <LoadingRows />;
  return (
    <main className="px-5 py-6">
      <Link href="/app/practice" aria-label={t("lesson.back")} onClick={(event) => openOffline(event, "/app/practice")} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <ChevronLeft size={22} aria-hidden />
      </Link>
      <h1 className="mt-2 text-3xl font-bold">{t("grammar.title")}</h1>
      <p className="mt-1 text-muted">{t("grammar.body")}</p>
      <ul className="mt-5 grid gap-3 sm:grid-cols-2">
        {allGrammarHubs().map((hub) => (
          <li key={hub.id}>
            <HubCard href={`/app/grammar/${hub.id}`} onClick={(event) => openOffline(event, `/app/grammar/${hub.id}`)} title={hub.title[locale]} body={hub.summary[locale]} tag={hub.level} />
          </li>
        ))}
      </ul>
    </main>
  );
}
