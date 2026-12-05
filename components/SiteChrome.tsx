"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { LessonSeal } from "@/components/Handscroll";
import { SiteDragon } from "@/components/SiteDragon";
import { useAccount } from "@/lib/account";
import { translate } from "@/lib/i18n";
import { useProgress, type Locale } from "@/lib/progress";

export const REPO_URL = "https://github.com/sebastianvelace/ChineseApp";
const PICKED = "hanlu-landing-lang";
const noop = () => () => undefined;

/** Language picked on a public page earlier, else the browser's; Spanish on the server, so hydration matches. */
function useVisitorLocale(): Locale {
  return useSyncExternalStore(
    noop,
    () => {
      const picked = localStorage.getItem(PICKED);
      if (picked === "es" || picked === "en") return picked;
      return navigator.language.toLowerCase().startsWith("es") ? "es" : "en";
    },
    () => "es",
  );
}

/** Locale, translator and "returning learner" state for public pages (landing, legal). */
export function useSiteLocale() {
  const { ready, onboarded, locale: saved, setLocale } = useProgress();
  const visitor = useVisitorLocale();
  const [picked, setPicked] = useState<Locale | null>(null);
  const locale: Locale = picked ?? (ready && onboarded ? saved : visitor);
  const choose = (next: Locale) => {
    setPicked(next);
    setLocale(next);
    try {
      localStorage.setItem(PICKED, next);
    } catch {
      // Private mode: the choice lasts for this visit.
    }
  };
  const t = (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars);
  return { locale, choose, t, returning: ready && onboarded };
}

export function GitHubMark({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.87-1.37-3.87-1.37-.53-1.33-1.28-1.69-1.28-1.69-1.05-.72.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.56-.29-5.25-1.28-5.25-5.69 0-1.26.45-2.29 1.19-3.1-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.84 1.19 3.1 0 4.42-2.7 5.39-5.27 5.68.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z" />
    </svg>
  );
}

/**
 * Header for public pages: brand, language, GitHub, sign in and start.
 * `quiet` hides sign in and start while the page shows the same buttons itself (the landing hero).
 */
export function SiteHeader({ locale, choose, t, returning, quiet = false }: ReturnType<typeof useSiteLocale> & { quiet?: boolean }) {
  const { email } = useAccount();
  const startHref = returning ? "/app/learn" : "/app/onboarding";
  return (
    <header className="site-header sticky top-0 z-30">
      <div className="relative mx-auto flex w-full max-w-6xl items-center justify-between gap-2 px-5 py-3">
        <Link href="/" className="pressable flex shrink-0 items-center gap-2.5" aria-label="Hanlu">
          <LessonSeal />
          <span className="handscroll-title hidden text-xl min-[360px]:inline sm:text-2xl">Hanlu</span>
        </Link>
        <SiteDragon />
        <nav className="relative flex items-center gap-1.5 sm:gap-2" aria-label={t("landing.nav")}>
          <div className="site-header-chip inline-flex rounded-full p-1" role="group" aria-label={t("onboarding.language")}>
            {(["es", "en"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={locale === value} className="site-header-lang min-h-9 rounded-full px-2 text-sm font-semibold sm:px-2.5" onClick={() => choose(value)}>
                {value.toUpperCase()}
              </button>
            ))}
          </div>
          <a href={REPO_URL} className="site-header-chip lift inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full sm:h-10 sm:w-10" aria-label={t("landing.github")} title={t("landing.github")} rel="noopener">
            <GitHubMark />
          </a>
          <div className="site-header-actions flex items-center gap-1.5 sm:gap-2" data-quiet={quiet ? "" : undefined} inert={quiet}>
          {email ? null : (
            <Link href="/app/login" className="lift hidden min-h-10 items-center rounded-full px-3 font-semibold underline-offset-4 hover:underline sm:inline-flex">
              {t("login.cta")}
            </Link>
          )}
          <Link href={startHref} className="site-header-start lift inline-flex min-h-10 items-center rounded-lg px-3 font-semibold whitespace-nowrap sm:px-4">
            {returning ? (
              <>
                <span className="sm:hidden">{t("lesson.continue")}</span>
                <span className="hidden sm:inline">{t("landing.continue")}</span>
              </>
            ) : t("landing.startShort")}
          </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter({ t }: { t: (key: string) => string }) {
  return (
    <footer className="border-t border-line px-5 py-10 text-sm text-muted">
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="handscroll-title flex items-center gap-2.5 text-2xl"><LessonSeal /> Hanlu</p>
          <p className="mt-1 max-w-xs">{t("landing.footer")}</p>
        </div>
        <nav className="grid grid-cols-2 gap-x-10" aria-label={t("footer.label")}>
          <Link href="/app" className="py-2 hover:text-ink">{t("footer.app")}</Link>
          <Link href="/privacy" className="py-2 hover:text-ink">{t("footer.privacy")}</Link>
          <Link href="/app/login" className="py-2 hover:text-ink">{t("login.cta")}</Link>
          <Link href="/terms" className="py-2 hover:text-ink">{t("footer.terms")}</Link>
          <a href={REPO_URL} className="inline-flex items-center gap-1.5 py-2 hover:text-ink" rel="noopener">
            <GitHubMark size={14} /> GitHub
          </a>
          <a href={`${REPO_URL}/issues`} className="py-2 hover:text-ink" rel="noopener">{t("footer.contact")}</a>
        </nav>
      </div>
      <p className="mx-auto mt-8 w-full max-w-5xl text-xs">© 2026 Hanlu · MIT</p>
    </footer>
  );
}
