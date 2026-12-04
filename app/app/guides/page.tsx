"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { HubCard } from "@/components/Drill";
import { LoadingRows } from "@/components/LoadingRows";
import { guideFolders } from "@/lib/guides";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { openOffline } from "@/lib/warm-shell";

/** Quick-reference sheets with memory tricks, grouped by the folders of the study plan. */
export default function GuidesPage() {
  const { ready, locale } = useProgress();
  const t = useT();
  if (!ready) return <LoadingRows />;
  return (
    <main className="px-5 py-6">
      <Link href="/app/practice" aria-label={t("lesson.back")} onClick={(event) => openOffline(event, "/app/practice")} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <ChevronLeft size={22} aria-hidden />
      </Link>
      <h1 className="mt-2 text-3xl font-bold">{t("guides.title")}</h1>
      <p className="mt-1 text-muted">{t("guides.body")}</p>
      {guideFolders().map(({ folder, guides }) => (
        <section key={folder.id} className="mt-6" aria-labelledby={`folder-${folder.id}`}>
          <h2 id={`folder-${folder.id}`} className="font-semibold">{folder.title[locale]}</h2>
          <ul className="mt-3 grid gap-3 sm:grid-cols-2">
            {guides.map((guide) => {
              const href = `/app/guides/${guide.id}`;
              return (
                <li key={guide.id}>
                  <HubCard href={href} onClick={(event) => openOffline(event, href)} tag={t("guides.sheet", { number: guide.number })} title={guide.title[locale]} body={`${guide.summary[locale]} · ${t("guides.pageTotal", { total: guide.pages.length })}`} />
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </main>
  );
}
