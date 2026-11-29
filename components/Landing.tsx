"use client";

import { BookOpen, Brain, Cloud, Headphones, PenLine, Sparkles, WifiOff } from "lucide-react";
import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { useAccount } from "@/lib/account";
import { translate } from "@/lib/i18n";
import { useProgress, type Locale } from "@/lib/progress";

const FEATURES = [
  { icon: Sparkles, key: "lessons" },
  { icon: Brain, key: "srs" },
  { icon: PenLine, key: "writing" },
  { icon: BookOpen, key: "reading" },
  { icon: Headphones, key: "tones" },
  { icon: Cloud, key: "sync" },
] as const;

const noop = () => () => undefined;

const PICKED = "hanlu-landing-lang";

/** Language picked on the landing earlier, else the browser's; Spanish on the server, so hydration matches. */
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

/** Public landing: what Hanlu is, a clear way to start, and a clear way to sign in. */
export function Landing() {
  const { ready, onboarded, locale: saved, setLocale } = useProgress();
  const { email } = useAccount();
  const visitor = useVisitorLocale();
  const [picked, setPicked] = useState<Locale | null>(null);
  const locale: Locale = picked ?? (ready && onboarded ? saved : visitor);
  const t = (key: string, vars?: Record<string, string | number>) => translate(locale, key, vars);
  const returning = ready && onboarded;
  const startHref = returning ? "/app/learn" : "/app/onboarding";
  const choose = (next: Locale) => {
    setPicked(next);
    setLocale(next);
    try {
      localStorage.setItem(PICKED, next);
    } catch {
      // Private mode: the choice lasts for this visit.
    }
  };

  return (
    <div className="min-h-dvh bg-paper text-ink" lang={locale}>
      <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-5 py-4">
        <Link href="/" className="flex items-baseline gap-2" aria-label="Hanlu">
          <span className="font-[family-name:var(--font-hanzi)] text-3xl font-bold text-primary">汉路</span>
          <span className="hidden text-lg font-bold sm:inline">Hanlu</span>
        </Link>
        <nav className="flex items-center gap-2" aria-label={t("landing.nav")}>
          <div className="inline-flex rounded-full bg-surface p-1" role="group" aria-label={t("onboarding.language")}>
            {(["es", "en"] as const).map((value) => (
              <button key={value} type="button" aria-pressed={locale === value} className={`min-h-9 rounded-full px-3 text-sm font-semibold ${locale === value ? "bg-secondary-soft text-secondary-strong" : "text-muted"}`} onClick={() => choose(value)}>
                {value.toUpperCase()}
              </button>
            ))}
          </div>
          {email ? null : (
            <Link href="/app/login" className="pressable hidden min-h-10 items-center rounded-full px-4 font-semibold text-secondary sm:inline-flex">
              {t("login.cta")}
            </Link>
          )}
          <Link href={startHref} className="pressable inline-flex min-h-10 items-center rounded-full bg-secondary px-4 font-semibold text-on-accent">
            {t(returning ? "landing.continue" : "landing.startShort")}
          </Link>
        </nav>
      </header>

      <main>
        <section className="mx-auto grid w-full max-w-5xl items-center gap-10 px-5 pt-8 pb-16 md:grid-cols-[1.1fr_0.9fr] md:pt-16">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-clay">{t("landing.kicker")}</p>
            <h1 className="mt-3 text-4xl font-bold sm:text-5xl">{t("landing.title")}</h1>
            <p className="mt-4 max-w-xl text-lg text-muted">{t("landing.subtitle")}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href={startHref} className="btn-primary pressable inline-flex items-center justify-center px-6 sm:w-auto">
                {t(returning ? "landing.continue" : "landing.start")}
              </Link>
              {email ? null : (
                <Link href="/app/login" className="btn-ghost pressable inline-flex items-center justify-center border-2 border-line px-6 sm:w-auto">
                  {t("landing.haveAccount")}
                </Link>
              )}
            </div>
            <p className="mt-4 flex items-center gap-2 text-sm text-muted">
              <WifiOff size={16} aria-hidden /> {t("landing.free")}
            </p>
          </div>
          <PhonePreview locale={locale} />
        </section>

        <section className="bg-paper-sunken py-16" aria-labelledby="features-title">
          <div className="mx-auto w-full max-w-5xl px-5">
            <h2 id="features-title" className="text-3xl font-bold">
              {t("landing.featuresTitle")}
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, key }) => (
                <li key={key} className="rounded-[var(--radius-card)] bg-surface p-5 shadow-card">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-secondary-soft text-secondary" aria-hidden>
                    <Icon size={22} />
                  </span>
                  <h3 className="mt-3 text-lg font-bold">{t(`landing.feature.${key}`)}</h3>
                  <p className="mt-1 text-muted">{t(`landing.feature.${key}Body`)}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-5 py-16" aria-labelledby="steps-title">
          <h2 id="steps-title" className="text-3xl font-bold">
            {t("landing.stepsTitle")}
          </h2>
          <ol className="mt-8 grid gap-4 md:grid-cols-3">
            {[1, 2, 3].map((step) => (
              <li key={step} className="flex gap-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-secondary font-bold text-on-accent" aria-hidden>
                  {step}
                </span>
                <div>
                  <h3 className="font-bold">{t(`landing.step${step}`)}</h3>
                  <p className="mt-1 text-muted">{t(`landing.step${step}Body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="px-5 pb-16">
          <div className="mx-auto flex w-full max-w-5xl flex-col items-start gap-4 rounded-[var(--radius-card)] bg-hero p-8 text-white shadow-raised sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="font-[family-name:var(--font-hanzi)] text-3xl">你好！</p>
              <p className="mt-1 text-lg">{t("landing.ctaTitle")}</p>
            </div>
            <Link href={startHref} className="pressable inline-flex min-h-12 items-center rounded-[var(--radius-control)] bg-secondary px-6 font-semibold text-on-accent">
              {t(returning ? "landing.continue" : "landing.start")}
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-line px-5 py-8 text-sm text-muted">
        <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
          <p>
            <span className="font-[family-name:var(--font-hanzi)] text-ink">汉路</span> Hanlu · {t("landing.footer")}
          </p>
          <a href="https://github.com/sebastianvelace/ChineseApp" className="font-semibold text-secondary" rel="noopener">
            {t("landing.source")}
          </a>
        </div>
      </footer>
    </div>
  );
}

/** A small, static picture of a lesson card so visitors see what studying looks like. */
function PhonePreview({ locale }: { locale: Locale }) {
  const t = (key: string) => translate(locale, key);
  return (
    <div className="mx-auto w-full max-w-xs rounded-[2rem] border-8 border-hero bg-paper p-5 shadow-raised" aria-hidden>
      <div className="h-2 overflow-hidden rounded-full bg-line">
        <div className="h-full w-2/5 rounded-full bg-secondary" />
      </div>
      <p className="mt-5 text-center text-sm font-semibold">{t("prompt.meaning")}</p>
      <p className="mt-3 text-center font-[family-name:var(--font-hanzi)] text-6xl font-medium">你好</p>
      <p className="mt-2 text-center text-muted">nǐ hǎo</p>
      <div className="mt-5 grid gap-2">
        <span className="rounded-xl border-2 border-success bg-surface px-4 py-3 font-semibold">{t("onboarding.quiz.hello")}</span>
        <span className="rounded-xl border-2 border-line bg-surface px-4 py-3 font-semibold">{t("onboarding.quiz.thanks")}</span>
        <span className="rounded-xl border-2 border-line bg-surface px-4 py-3 font-semibold">{t("onboarding.quiz.bye")}</span>
      </div>
    </div>
  );
}
