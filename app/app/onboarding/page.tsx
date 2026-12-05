"use client";

import { LessonSeal } from "@/components/Handscroll";
import { DEFAULT_DAILY_GOAL, type DailyGoal } from "@/lib/goal";
import { Briefcase, Check, ChevronLeft, Clapperboard, GraduationCap, Plane, Sparkles } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { LoadingRows } from "@/components/LoadingRows";
import { ProgressBar } from "@/components/ui";
import { translate } from "@/lib/i18n";
import { useProgress, type Locale } from "@/lib/progress";
import type { Motive, StartLevel } from "@/lib/progress-rules";
import { useChineseVoice } from "@/lib/speech";

type Step = "language" | "teach" | "quiz" | "motive" | "level" | "goal";
const ORDER: Step[] = ["language", "teach", "quiz", "motive", "level", "goal"];
const MOTIVES: { id: Motive; icon: typeof Plane }[] = [
  { id: "travel", icon: Plane },
  { id: "work", icon: Briefcase },
  { id: "hsk", icon: GraduationCap },
  { id: "culture", icon: Clapperboard },
];
const GOALS = [
  { xp: 10, minutes: 5, key: "easy" },
  { xp: 20, minutes: 10, key: "regular" },
  { xp: 50, minutes: 20, key: "serious" },
] as const;
const QUIZ = ["hello", "thanks", "bye"] as const;

const noop = () => () => undefined;

function useDefaultOnboardingLocale(saved: Locale): Locale {
  return useSyncExternalStore(
    noop,
    () => {
      try {
        const fromLanding = localStorage.getItem("hanlu-landing-lang");
        if (fromLanding === "es" || fromLanding === "en") return fromLanding;
        if (navigator.language.toLowerCase().startsWith("es")) return "es";
      } catch {
        // Private mode: fall back to saved locale.
      }
      return saved;
    },
    () => saved,
  );
}

/**
 * Onboarding: pick a language, learn 你好 in under a minute, then three quick
 * questions (why, level across HSK 1-3, daily goal). Nothing personal is asked.
 */
export default function OnboardingPage() {
  return <Suspense fallback={<LoadingRows />}><Onboarding /></Suspense>;
}

function Onboarding() {
  const { completeOnboarding, locale, onboarded, ready } = useProgress();
  const voice = useChineseVoice();
  const silent = voice === "missing" || voice === "unsupported";
  const router = useRouter();
  const requestedTrack = useSearchParams().get("track");
  const preferredTrack = requestedTrack === "hsk" || requestedTrack === "everyday" ? requestedTrack : null;
  const defaultLang = useDefaultOnboardingLocale(locale);
  const [pickedLang, setPickedLang] = useState<Locale | null>(null);
  const language: Locale = pickedLang ?? defaultLang;
  const [step, setStep] = useState<Step>("language");
  const [answer, setAnswer] = useState<string | null>(null);
  const [motive, setMotive] = useState<Motive | null>(null);
  const [level, setLevel] = useState<StartLevel | null>(null);
  const [goal, setGoal] = useState<DailyGoal>(DEFAULT_DAILY_GOAL);
  // Labels follow the language picked on this screen, before it is saved.
  const t = (key: string, vars?: Record<string, string | number>) => translate(language, key, vars);
  // Set when this screen finishes onboarding, so its own redirect (to /placement) wins.
  const finishing = useRef(false);
  useEffect(() => {
    if (ready && onboarded && !finishing.current) {
      router.replace(preferredTrack ? `/app/learn?track=${preferredTrack}` : "/app/learn");
    }
  }, [ready, onboarded, preferredTrack, router]);

  const index = ORDER.indexOf(step);
  const next = () => setStep(ORDER[index + 1] ?? "goal");
  const back = () => setStep(ORDER[index - 1] ?? "language");

  function chooseLanguage(nextLocale: Locale) {
    setPickedLang(nextLocale);
  }

  function finish() {
    finishing.current = true;
    const track = preferredTrack ?? (motive === "travel" || motive === "culture" ? "everyday" : "hsk");
    completeOnboarding({ locale: language, track, dailyGoal: goal, profile: { motive, level } });
    if (preferredTrack !== "everyday" && level === "hsk2") {
      router.replace("/app/placement?level=3");
    } else if (preferredTrack !== "everyday" && level === "hsk1") {
      router.replace("/app/placement?level=2");
    } else if (level === "some" || (preferredTrack === "everyday" && (level === "hsk1" || level === "hsk2"))) {
      router.replace("/app/placement");
    } else {
      router.replace("/app/learn");
    }
  }

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8 md:px-10 md:py-12">
      {step !== "language" ? (
        <div className="mb-6 flex items-center gap-3">
          <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:text-ink" aria-label={t("lesson.back")} onClick={back}>
            <ChevronLeft size={22} aria-hidden />
          </button>
          <ProgressBar value={index} max={ORDER.length - 1} label={t("onboarding.step", { step: index, total: ORDER.length - 1 })} size="sm" />
          <span className="shrink-0 text-xs font-semibold tabular-nums text-muted md:text-sm">
            {index}/{ORDER.length - 1}
          </span>
        </div>
      ) : null}

      {step === "language" ? (
        <div className="my-auto flex flex-col">
          <div><LessonSeal className="handscroll-brand-seal" /></div>
          <h1 className="mt-4 text-3xl font-bold md:text-4xl">{t("app.tagline")}</h1>
          <p className="mt-3 text-base leading-relaxed text-muted md:text-lg">{t("onboarding.welcomeNote")}</p>
          <p className="mt-8 text-sm font-semibold uppercase tracking-wide text-muted">{t("onboarding.language")}</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            <Pick on={language === "es"} onClick={() => chooseLanguage("es")} label="Español" />
            <Pick on={language === "en"} onClick={() => chooseLanguage("en")} label="English" />
          </div>
          <button type="button" className="btn-primary mt-8" onClick={next}>
            {t("onboarding.start")}
          </button>
          <Link href="/app/login" className="mt-3 flex min-h-11 items-center justify-center font-semibold text-secondary">
            {t("onboarding.haveAccount")}
          </Link>
        </div>
      ) : null}

      {step === "teach" ? (
        <div className="my-auto flex flex-col">
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t("onboarding.teachKicker")}</p>
          <h1 className="mt-1 text-3xl font-bold md:text-4xl">{t("onboarding.teachTitle")}</h1>
          <div className="mt-6 flex flex-col items-center rounded-3xl border border-line bg-surface p-6 shadow-card md:p-8">
            <p className="font-[family-name:var(--font-hanzi)] text-[80px] leading-none font-medium md:text-[92px]">你好</p>
            <p className="mt-3 text-2xl font-semibold text-muted md:text-3xl">nǐ hǎo</p>
            {silent ? null : <SpeechButton text="你好" large />}
            <p className="mt-3 text-xl font-bold md:text-2xl">{t("onboarding.teachMeaning")}</p>
          </div>
          <p className="mt-5 text-base leading-relaxed text-muted md:text-lg">{t("onboarding.teachBody")}</p>
          <p className="mt-3 flex items-start gap-2 rounded-2xl bg-secondary-soft px-4 py-3 text-sm font-medium text-secondary-strong md:text-base">
            <Sparkles size={18} className="mt-0.5 shrink-0" aria-hidden />
            <span>{t("onboarding.toneTip")}</span>
          </p>
          <button type="button" className="btn-primary mt-8" onClick={next}>
            {t("lesson.continue")}
          </button>
        </div>
      ) : null}

      {step === "quiz" ? (
        <div className="my-auto flex flex-col">
          <h1 className="text-2xl font-bold md:text-3xl">{t("onboarding.quizTitle")}</h1>
          <p className="mt-6 text-center font-[family-name:var(--font-hanzi)] text-[64px] leading-none font-medium md:text-[80px]">你好</p>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {QUIZ.map((id) => {
              const mark = answer === null ? "border-line" : id === "hello" ? "border-success bg-success/10" : answer === id ? "border-danger bg-danger/10" : "border-line";
              return (
                <button key={id} type="button" disabled={answer !== null} className={`select-ease min-h-14 rounded-xl border-2 bg-surface px-4 py-3 text-center text-base font-semibold md:text-lg ${mark}`} onClick={() => setAnswer(id)}>
                  {t(`onboarding.quiz.${id}`)}
                </button>
              );
            })}
          </div>
          {answer ? (
            <p className={`mt-4 flex items-center gap-2 text-lg font-semibold md:text-xl ${answer === "hello" ? "text-success" : "text-danger"}`} role="status">
              {answer === "hello" ? <Check size={20} aria-hidden /> : null}
              {t(answer === "hello" ? "onboarding.quizRight" : "onboarding.quizWrong")}
            </p>
          ) : null}
          <button type="button" className="btn-primary mt-8" disabled={!answer} onClick={next}>
            {t("lesson.continue")}
          </button>
        </div>
      ) : null}

      {step === "motive" ? (
        <div className="my-auto flex flex-col">
          <h1 className="text-2xl font-bold md:text-3xl">{t("onboarding.motiveTitle")}</h1>
          <p className="mt-1 text-base text-muted md:text-lg">{t("onboarding.motiveBody")}</p>
          <div className="mt-6 grid gap-3">
            {MOTIVES.map(({ id, icon: Icon }) => (
              <Option key={id} on={motive === id} onClick={() => setMotive(id)}>
                <Icon size={22} className="shrink-0 text-secondary" aria-hidden />
                <span>
                  <span className="block font-semibold md:text-lg">{t(`motive.${id}`)}</span>
                  <span className="block text-sm text-muted md:text-base">{t(`motive.${id}Body`)}</span>
                </span>
              </Option>
            ))}
          </div>
          <button type="button" className="btn-primary mt-8" disabled={!motive} onClick={next}>
            {t("lesson.continue")}
          </button>
        </div>
      ) : null}

      {step === "level" ? (
        <div className="my-auto flex flex-col">
          <h1 className="text-2xl font-bold md:text-3xl">{t("onboarding.levelTitle")}</h1>
          <p className="mt-1 text-base text-muted md:text-lg">{t("onboarding.levelBody")}</p>
          <div className="mt-6 grid gap-3">
            {(["new", "some", "hsk1", "hsk2"] as const).map((id) => (
              <Option key={id} on={level === id} onClick={() => setLevel(id)}>
                <span>
                  <span className="block font-semibold md:text-lg">{t(`startLevel.${id}`)}</span>
                  <span className="block text-sm text-muted md:text-base">{t(`startLevel.${id}Body`)}</span>
                </span>
              </Option>
            ))}
          </div>
          <button type="button" className="btn-primary mt-8" disabled={!level} onClick={next}>
            {t("lesson.continue")}
          </button>
        </div>
      ) : null}

      {step === "goal" ? (
        <div className="my-auto flex flex-col">
          <h1 className="text-2xl font-bold md:text-3xl">{t("onboarding.goalTitle")}</h1>
          <p className="mt-1 text-base text-muted md:text-lg">{t("onboarding.goalBody")}</p>
          <div className="mt-6 grid gap-3">
            {GOALS.map((row) => (
              <Option key={row.xp} on={goal === row.xp} onClick={() => setGoal(row.xp)}>
                <span className="flex w-full items-center justify-between gap-3">
                  <span>
                    <span className="block font-semibold md:text-lg">{t(`goal.${row.key}`)}</span>
                    <span className="block text-sm text-muted md:text-base">{t("goal.minutes", { minutes: row.minutes })}</span>
                  </span>
                  <span className="text-sm font-bold text-secondary md:text-base">{row.xp} XP</span>
                </span>
              </Option>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted md:text-base">{t("onboarding.privacy")}</p>
          <button type="button" className="btn-primary mt-8" onClick={finish}>
            {t(level && level !== "new" ? "onboarding.finishPlacement" : "onboarding.finish")}
          </button>
        </div>
      ) : null}
    </main>
  );
}

function Pick({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} className={`min-h-14 rounded-xl border-2 text-base font-semibold md:text-lg ${on ? "border-secondary bg-secondary-soft text-secondary-strong" : "border-line bg-surface"}`} onClick={onClick}>
      {label}
    </button>
  );
}

function Option({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} className={`select-ease flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-surface px-4 py-3.5 text-left md:px-5 md:py-4 ${on ? "border-secondary bg-secondary-soft" : "border-line"}`} onClick={onClick}>
      {children}
    </button>
  );
}
