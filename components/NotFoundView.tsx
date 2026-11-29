"use client";

import Link from "next/link";
import { useT } from "@/lib/i18n";

/** App 404: same look as the app, in the learner's language, with one way back. */
export function NotFoundView() {
  const t = useT();
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-[family-name:var(--font-hanzi)] text-6xl font-medium text-secondary" aria-hidden>
        迷路
      </p>
      <p className="mt-2 text-sm text-muted" aria-hidden>
        mílù
      </p>
      <h1 className="mt-6 text-3xl font-bold">{t("notFound.title")}</h1>
      <p className="mt-3 max-w-sm text-base text-muted">{t("notFound.body")}</p>
      <Link href="/app/learn" className="btn-primary pressable mt-8 inline-flex max-w-xs items-center justify-center">
        {t("notFound.home")}
      </Link>
    </main>
  );
}
