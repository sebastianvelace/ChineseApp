"use client";

import { BookOpen, Brain, ChevronDown, ChevronRight, Cloud, Headphones, PenLine, Sparkles, WifiOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef } from "react";
import { AppDemo } from "@/components/AppDemo";
import { SiteFooter, SiteHeader, useSiteLocale } from "@/components/SiteChrome";
import { useAccount } from "@/lib/account";

const FEATURES = [
  { icon: Sparkles, key: "lessons" },
  { icon: Brain, key: "srs" },
  { icon: PenLine, key: "writing" },
  { icon: BookOpen, key: "reading" },
  { icon: Headphones, key: "tones" },
  { icon: Cloud, key: "sync" },
] as const;

const SHOTS = ["learn", "lesson", "reader", "practice"] as const;
const STAT_KEYS = ["words", "lessons", "readings", "grammar"] as const;
export type LandingStats = Record<typeof STAT_KEYS[number], number>;
const FAQ = ["free", "account", "level", "offline", "data"] as const;

/** Sections rise into view once; with reduced motion they're simply shown. */
function useReveal() {
  const root = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const nodes = [...(root.current?.querySelectorAll(".reveal") ?? [])];
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((node) => node.classList.add("is-visible"));
      return;
    }
    const revealVisible = () => {
      const limit = window.innerHeight + 160;
      for (const node of nodes) {
        if (node.getBoundingClientRect().top <= limit) node.classList.add("is-visible");
      }
    };
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { rootMargin: "160px 0px 160px 0px", threshold: 0.01 },
    );
    nodes.forEach((node) => observer.observe(node));
    revealVisible();
    window.addEventListener("scroll", revealVisible, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", revealVisible);
    };
  }, []);
  return root;
}

/** Public landing: what Hanlu is, a live preview, real screens, and clear ways to start or sign in. */
export function Landing({ stats }: { stats: LandingStats }) {
  const site = useSiteLocale();
  const { t, locale, returning } = site;
  const { email } = useAccount();
  const root = useReveal();
  const startHref = returning ? "/app/learn" : "/app/onboarding";

  return (
    <div ref={root} className="min-h-dvh bg-paper text-ink" lang={locale}>
      <SiteHeader {...site} />

      <main>
        <section className="landing-hero relative overflow-hidden">
          <div className="mx-auto grid w-full max-w-5xl items-center gap-12 px-5 pt-10 pb-16 md:grid-cols-[1.1fr_0.9fr] md:pt-16 md:pb-24">
            <div className="hero-copy">
              <p className="text-sm font-bold uppercase tracking-[0.16em] text-clay">{t("landing.kicker")}</p>
              <h1 className="mt-3 text-4xl leading-[1.05] font-bold sm:text-6xl">{t("landing.title")}</h1>
              <p className="mt-5 max-w-xl text-lg text-muted sm:text-xl">{t("landing.subtitle")}</p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link href={startHref} className="btn-primary inline-flex items-center justify-center gap-2 px-7 sm:w-auto">
                  {t(returning ? "landing.continue" : "landing.start")} <ChevronRight size={18} className="nudge" aria-hidden />
                </Link>
                {email ? null : (
                  <Link href="/app/login" className="btn-ghost inline-flex items-center justify-center border-2 border-line px-7 sm:w-auto">
                    {t("landing.haveAccount")}
                  </Link>
                )}
              </div>
              <p className="mt-5 flex items-center gap-2 text-sm text-muted">
                <WifiOff size={16} aria-hidden /> {t("landing.free")}
              </p>
            </div>
            <AppDemo t={t} />
          </div>
        </section>

        <section className="border-y border-line bg-surface" aria-label={t("landing.statsLabel")}>
          <dl className="mx-auto grid w-full max-w-5xl grid-cols-2 gap-6 px-5 py-8 sm:grid-cols-4">
            {STAT_KEYS.map((key) => (
              <div key={key} className="reveal text-center">
                <dt className="sr-only">{t(`landing.stat.${key}`)}</dt>
                <dd className="text-4xl font-bold text-secondary tabular-nums">{stats[key]}</dd>
                <dd className="mt-1 text-sm font-semibold text-muted">{t(`landing.stat.${key}`)}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="py-16" aria-labelledby="shots-title">
          <div className="mx-auto w-full max-w-5xl px-5">
            <h2 id="shots-title" className="reveal text-3xl font-bold sm:text-4xl">
              {t("landing.shotsTitle")}
            </h2>
            <p className="reveal mt-2 max-w-2xl text-lg text-muted">{t("landing.shotsBody")}</p>
          </div>
          <ul className="shots mx-auto mt-8 flex w-full max-w-5xl snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-4">
            {SHOTS.map((shot, index) => (
              <li key={shot} className="reveal w-60 shrink-0 snap-start" style={{ transitionDelay: `${index * 80}ms` }}>
                <div className="lift overflow-hidden rounded-[1.8rem] border-[6px] border-hero bg-hero shadow-raised">
                  <Image src={`/landing/${shot}-${locale}.webp`} alt={t(`landing.shot.${shot}`)} width={390} height={844} className="h-auto w-full" />
                </div>
                <p className="mt-3 text-center font-semibold">{t(`landing.shot.${shot}`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="bg-paper-sunken py-16" aria-labelledby="features-title">
          <div className="mx-auto w-full max-w-5xl px-5">
            <h2 id="features-title" className="reveal text-3xl font-bold sm:text-4xl">
              {t("landing.featuresTitle")}
            </h2>
            <ul className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon: Icon, key }, index) => (
                <li key={key} className="reveal lift rounded-[var(--radius-card)] bg-surface p-5 shadow-card" style={{ transitionDelay: `${(index % 3) * 70}ms` }}>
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
          <h2 id="steps-title" className="reveal text-3xl font-bold sm:text-4xl">
            {t("landing.stepsTitle")}
          </h2>
          <ol className="mt-8 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((step) => (
              <li key={step} className="reveal flex gap-4" style={{ transitionDelay: `${(step - 1) * 90}ms` }}>
                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary text-lg font-bold text-on-accent" aria-hidden>
                  {step}
                </span>
                <div>
                  <h3 className="text-lg font-bold">{t(`landing.step${step}`)}</h3>
                  <p className="mt-1 text-muted">{t(`landing.step${step}Body`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto w-full max-w-3xl px-5 pb-16" aria-labelledby="faq-title">
          <h2 id="faq-title" className="reveal text-3xl font-bold sm:text-4xl">
            {t("landing.faqTitle")}
          </h2>
          <div className="mt-6 flex flex-col gap-3">
            {FAQ.map((key) => (
              <details key={key} className="faq reveal rounded-2xl bg-surface p-5 shadow-card">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold">
                  {t(`landing.faq.${key}`)}
                  <ChevronDown size={20} className="faq-chevron shrink-0 text-muted" aria-hidden />
                </summary>
                <p className="mt-3 text-muted">
                  {t(`landing.faq.${key}Answer`)}
                  {key === "data" ? (
                    <>
                      {" "}
                      <Link href="/privacy" className="font-semibold text-secondary underline">
                        {t("footer.privacy")}
                      </Link>
                    </>
                  ) : null}
                </p>
              </details>
            ))}
          </div>
        </section>

        <section className="px-5 pb-16">
          <div className="reveal mx-auto flex w-full max-w-5xl flex-col items-start gap-5 rounded-[var(--radius-card)] bg-hero p-8 text-white shadow-raised sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <p className="font-[family-name:var(--font-hanzi)] text-4xl">你好！</p>
              <p className="mt-2 text-xl">{t("landing.ctaTitle")}</p>
            </div>
            <Link href={startHref} className="lift inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-control)] bg-secondary px-7 font-semibold text-on-accent">
              {t(returning ? "landing.continue" : "landing.start")} <ChevronRight size={18} className="nudge" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter t={t} />
    </div>
  );
}
