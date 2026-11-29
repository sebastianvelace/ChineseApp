"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { useT } from "@/lib/i18n";

/** Something broke on a page: say so plainly, keep progress reassurance, offer retry and a way out. */
export default function ErrorPage({ error, retry }: { error: unknown; retry: () => void }) {
  const t = useT();
  useEffect(() => {
    console.error(error);
  }, [error]);
  const digest = error instanceof Error && "digest" in error ? String((error as Error & { digest?: string }).digest ?? "") : "";
  return (
    <main className="flex min-h-[70vh] flex-col items-center justify-center px-6 py-16 text-center">
      <p className="font-[family-name:var(--font-hanzi)] text-6xl font-medium text-secondary" aria-hidden>
        哎呀
      </p>
      <p className="mt-2 text-sm text-muted" aria-hidden>
        āiyā
      </p>
      <h1 className="mt-6 text-3xl font-bold">{t("error.title")}</h1>
      <p className="mt-3 max-w-sm text-base text-muted">{t("error.body")}</p>
      <div className="mt-8 flex w-full max-w-xs flex-col gap-3">
        <button type="button" className="btn-primary" onClick={() => retry()}>
          {t("error.retry")}
        </button>
        <Link href="/app/learn" className="btn-ghost pressable inline-flex items-center justify-center">
          {t("notFound.home")}
        </Link>
      </div>
      {digest ? <p className="mt-6 text-xs text-muted">{t("error.code", { code: digest })}</p> : null}
    </main>
  );
}
