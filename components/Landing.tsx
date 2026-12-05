"use client";

import { BookOpen, Brain, ChevronDown, ChevronRight, Cloud, GraduationCap, Headphones, MessageCircle, PenLine, Sparkles, WifiOff } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { AppDemo, ReadingSample, type SampleReading } from "@/components/AppDemo";
import { PhonePreview } from "@/components/PhonePreview";
import { SiteFooter, SiteHeader, useSiteLocale } from "@/components/SiteChrome";
import { useAccount } from "@/lib/account";
import { LANDSCAPES } from "@/lib/landscape";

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
export function Landing({ stats, sample }: { stats: LandingStats; sample?: SampleReading }) {
  const site = useSiteLocale();
  const { t, locale, returning } = site;
  const { email } = useAccount();
  const root = useReveal();
  const actions = useRef<HTMLDivElement>(null);
  const heroActionsVisible = useInView(actions);
  const startHref = returning ? "/app/learn" : "/app/onboarding";

  return (
    <div ref={root} className="isolate min-h-dvh bg-paper text-ink" lang={locale}>
      <SiteHeader {...site} quiet={heroActionsVisible} />

      <main>
        <section className="pt-8 sm:pt-12" aria-labelledby="landing-title">
          <div className="hero-copy mx-auto mb-8 grid w-full max-w-6xl px-5 items-center gap-5 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] lg:gap-14">
            <div>
              <h1 id="landing-title" className="handscroll-title max-w-[13ch] text-[clamp(2.5rem,5.2vw,4.65rem)] leading-[1.06]">{t("landing.title")}</h1>
            </div>
            <div className="md:max-w-[24rem]">
              <p className="text-base leading-relaxed text-muted lg:text-lg">{t("landing.subtitle")}</p>
              <div ref={actions} className="landing-actions mt-4 flex flex-wrap gap-2">
                <Link href={startHref} className="btn-primary gap-1.5">
                  {t(returning ? "landing.continue" : "landing.start")} <ChevronRight size={18} className="nudge" aria-hidden />
                </Link>
                {email ? null : (
                  <Link href="/app/login" className="btn-ghost">
                    {t("login.cta")}
                  </Link>
                )}
              </div>
              <a href="#try-hanlu" className="mt-2 inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-secondary underline-offset-4 hover:underline">
                <PenLine size={16} aria-hidden /> {t("demo.jump")}
              </a>
              <p className="mt-1 flex items-center gap-2 text-sm text-muted">
                <WifiOff size={16} aria-hidden /> {t("landing.free")}
              </p>
            </div>
          </div>
          <figure className="landing-scroll">
            <div className="landing-landscape relative overflow-hidden">
              <Image src="/art/hanlu-panorama.webp" alt={t("landing.panoramaAlt")} fill unoptimized fetchPriority="high" loading="eager" />
            </div>
          </figure>
        </section>

        <section className="landing-colophon" aria-label={t("landing.statsLabel")}>
          <dl className="mx-auto grid w-full max-w-6xl grid-cols-2 px-5 sm:flex sm:flex-wrap sm:justify-center">
            {STAT_KEYS.map((key) => (
              <div key={key} className="landing-colophon-item">
                <dt className="order-2 text-sm font-semibold text-muted">{t(`landing.stat.${key}`)}</dt>
                <dd className="handscroll-title order-1 text-3xl text-ink tabular-nums sm:text-4xl">{stats[key]}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className="py-12 sm:py-16" aria-labelledby="preview-title">
          <div className="mx-auto grid w-full max-w-5xl items-center gap-6 px-5 md:grid-cols-2">
            <div className="reveal">
              <h2 id="preview-title" className="handscroll-title text-3xl sm:text-4xl">{t("landing.shotsTitle")}</h2>
              <p className="mt-2 max-w-md text-lg text-muted">{t("landing.previewBody")}</p>
            </div>
            <div className="reveal"><PhonePreview t={t} /></div>
          </div>
        </section>

        <section className="bg-paper-sunken py-16" aria-labelledby="features-title">
          <div className="mx-auto w-full max-w-5xl px-5">
            <h2 id="features-title" className="handscroll-title reveal text-3xl sm:text-4xl">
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

        <section className="py-16" aria-labelledby="shots-title">
          <div className="mx-auto w-full max-w-5xl px-5">
            <h2 id="shots-title" className="handscroll-title reveal text-3xl sm:text-4xl">
              {t("landing.galleryTitle")}
            </h2>
            <p className="reveal mt-2 max-w-2xl text-lg text-muted">{t("landing.shotsBody")}</p>
          </div>
          <ul className="mx-auto mt-8 grid w-full max-w-5xl grid-cols-2 gap-x-3 gap-y-6 px-5 sm:gap-x-5 lg:grid-cols-4">
            {SHOTS.map((shot, index) => (
              <li key={shot} className="reveal mx-auto w-full max-w-60 min-w-0" style={{ transitionDelay: `${index * 80}ms` }}>
                <div className="lift overflow-hidden rounded-2xl border-4 border-hero bg-hero shadow-raised sm:rounded-[1.8rem] sm:border-[6px]">
                  <Image src={`/landing/${shot}-${locale}.webp`} alt={t(`landing.shot.${shot}`)} width={390} height={844} unoptimized className="h-auto w-full" />
                </div>
                <p className="mt-3 text-center text-sm font-semibold sm:text-base">{t(`landing.shot.${shot}`)}</p>
              </li>
            ))}
          </ul>
        </section>

        <AppDemo t={t} locale={locale} />
        {sample ? <ReadingSample reading={sample} t={t} locale={locale} /> : null}

        <section className="border-y border-line bg-paper-sunken py-12 sm:py-16" aria-labelledby="paths-title">
          <div className="mx-auto w-full max-w-5xl px-5">
            <h2 id="paths-title" className="handscroll-title reveal text-3xl sm:text-4xl">{t("landing.pathsTitle")}</h2>
            <ul className="mt-6 grid gap-4 sm:grid-cols-2">
              {([
                { id: "hsk", icon: GraduationCap, image: "/art/hsk2-wall.webp" },
                { id: "everyday", icon: MessageCircle, image: LANDSCAPES.everyday.image },
              ] as const).map(({ id, icon: Icon, image }) => (
                <li key={id} className="reveal">
                  <Link href={`${startHref}?track=${id}`} className="group lift block h-full overflow-hidden rounded-2xl border border-line bg-surface shadow-card">
                    <Image src={image} alt="" width={600} height={200} unoptimized className="aspect-[3/1] w-full border-b border-line object-cover" />
                    <div className="p-4 sm:p-5">
                      <h3 className="flex items-center gap-2 text-lg font-bold">
                        <Icon size={20} className="text-secondary" aria-hidden />
                        {t(`track.${id}`)}
                        <ChevronRight size={18} className="nudge ml-auto text-secondary" aria-hidden />
                      </h3>
                      <p className="mt-2 text-muted">{t(`landing.path.${id}`)}</p>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section className="mx-auto w-full max-w-5xl px-5 py-16" aria-labelledby="steps-title">
          <h2 id="steps-title" className="handscroll-title reveal text-3xl sm:text-4xl">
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
          <h2 id="faq-title" className="handscroll-title reveal text-3xl sm:text-4xl">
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
          <div className="reveal mx-auto flex w-full max-w-5xl flex-col items-start gap-5 rounded-[var(--radius-card)] bg-hero p-8 text-on-hero shadow-raised sm:flex-row sm:items-center sm:justify-between sm:p-10">
            <div>
              <p lang="zh-CN" className="font-[family-name:var(--scroll-serif)] text-4xl">你好！</p>
              <p className="mt-2 text-xl">{t("landing.ctaTitle")}</p>
            </div>
            <Link href={startHref} className="site-header-start lift inline-flex min-h-12 items-center gap-2 rounded-[var(--radius-control)] px-7 font-semibold">
              {t(returning ? "landing.continue" : "landing.start")} <ChevronRight size={18} className="nudge" aria-hidden />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter t={t} />
    </div>
  );
}

/** Whether the element is on screen; true until measured so the first paint matches the server. */
function useInView(ref: React.RefObject<HTMLElement | null>) {
  const [inView, setInView] = useState(true);
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { rootMargin: "-72px 0px 0px 0px" });
    observer.observe(element);
    return () => observer.disconnect();
  }, [ref]);
  return inView;
}
