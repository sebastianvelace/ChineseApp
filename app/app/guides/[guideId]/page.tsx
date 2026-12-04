"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { GuideBook } from "@/components/GuideBook";
import { LoadingRows } from "@/components/LoadingRows";
import { Chip } from "@/components/ui";
import { getGuide } from "@/lib/guides";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { decodeRouteParam } from "@/lib/route-param";
import { openOffline } from "@/lib/warm-shell";

export default function GuidePage() {
  const params = useParams<{ guideId: string }>();
  const { ready, locale } = useProgress();
  const t = useT();
  const guide = getGuide(decodeRouteParam(params.guideId));
  if (!ready) return <LoadingRows />;
  return (
    <main className="overflow-x-clip px-5 py-6">
      <Link href="/app/grammar" aria-label={t("lesson.back")} onClick={(event) => openOffline(event, "/app/grammar")} className="inline-flex h-11 w-11 items-center justify-center rounded-full text-muted">
        <ChevronLeft size={22} aria-hidden />
      </Link>
      {guide ? (
        <>
          <Chip tone="accent">{t("guides.sheet", { number: guide.number })}</Chip>
          <h1 className="mt-2 text-2xl font-bold leading-tight">{guide.title[locale]}</h1>
          {guide.note ? <p className="mt-2 text-muted">{guide.note[locale]}</p> : null}
          <p className="mt-1 text-sm text-muted">{t("guides.swipe")}</p>
          <GuideBook guide={guide} locale={locale} />
        </>
      ) : (
        <p className="mt-4">{t("guides.missing")}</p>
      )}
    </main>
  );
}
