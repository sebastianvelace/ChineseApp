"use client";

import { DEFAULT_DAILY_GOAL, type DailyGoal } from "@/lib/goal";
import { Briefcase, Check, ChevronLeft, Clapperboard, GraduationCap, Plane } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { ProgressBar } from "@/components/ui";
import { translate } from "@/lib/i18n";
import { useProgress, type Locale } from "@/lib/progress";
import type { Motive, StartLevel } from "@/lib/progress-rules";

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

/**
 * Onboarding: pick a language, learn 你好 in under a minute, then three quick
 * questions (why, level, daily goal). Nothing personal is asked.
 */
export default function Onboarding() {
  const { completeOnboarding, locale, onboarded, ready } = useProgress();
  const router = useRouter();
  const [language, setLanguage] = useState<Locale>(locale);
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
    if (ready && onboarded && !finishing.current) router.replace("/app/learn");
  }, [ready, onboarded, router]);

  const index = ORDER.indexOf(step);
  const next = () => setStep(ORDER[index + 1] ?? "goal");
  const back = () => setStep(ORDER[index - 1] ?? "language");

  function finish() {
    finishing.current = true;
    const track = motive === "travel" || motive === "culture" ? "everyday" : "hsk";
    completeOnboarding({ locale: language, track, dailyGoal: goal, profile: { motive, level } });
    router.replace(level && level !== "new" ? "/app/placement" : "/app/learn");
  }

  return (
    <main className="flex min-h-dvh flex-col px-6 py-8">
      {step !== "language" ? (
        <div className="mb-6 flex items-center gap-3">
          <button type="button" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted" aria-label={t("lesson.back")} onClick={back}>
            <ChevronLeft size={22} aria-hidden />
          </button>
          <ProgressBar value={index} max={ORDER.length - 1} label={t("onboarding.step", { step: index, total: ORDER.length - 1 })} size="sm" />
        </div>
      ) : null}

      {step === "language" ? (
        <>
          <p className="mt-8 font-[family-name:var(--font-hanzi)] text-6xl font-bold text-primary">汉路</p>
          <p className="mt-3 text-xl">{t("app.tagline")}</p>
          <p className="mt-10 text-sm font-semibold text-muted">{t("onboarding.language")}</p>
          <div className="mt-2 grid grid-cols-2 gap-2">
            <Pick on={language === "es"} onClick={() => setLanguage("es")} label="Español" />
            <Pick on={language === "en"} onClick={() => setLanguage("en")} label="English" />
          </div>
          <button type="button" className="btn-primary mt-auto" onClick={next}>
            {t("onboarding.start")}
          </button>
          <Link href="/app/login" className="mt-3 flex min-h-11 items-center justify-center font-semibold text-secondary">
            {t("onboarding.haveAccount")}
          </Link>
        </>
      ) : null}

      {step === "teach" ? (
        <>
          <p className="text-sm font-semibold uppercase tracking-wide text-muted">{t("onboarding.teachKicker")}</p>
          <h1 className="mt-1 text-3xl font-bold">{t("onboarding.teachTitle")}</h1>
          <div className="mt-8 flex flex-col items-center rounded-3xl bg-surface p-6 shadow-card">
            <p className="font-[family-name:var(--font-hanzi)] text-[80px] leading-none font-medium">你好</p>
            <p className="mt-3 text-2xl text-muted">nǐ hǎo</p>
            <SpeechButton text="你好" large />
            <p className="mt-3 text-xl font-semibold">{t("onboarding.teachMeaning")}</p>
          </div>
          <p className="mt-5 text-base text-muted">{t("onboarding.teachBody")}</p>
          <button type="button" className="btn-primary mt-auto" onClick={next}>
            {t("lesson.continue")}
          </button>
        </>
      ) : null}

      {step === "quiz" ? (
        <>
          <h1 className="text-2xl font-bold">{t("onboarding.quizTitle")}</h1>
          <p className="mt-6 text-center font-[family-name:var(--font-hanzi)] text-[64px] leading-none font-medium">你好</p>
          <div className="choice-grid">
            {QUIZ.map((id) => {
              const mark = answer === null ? "border-line" : id === "hello" ? "border-success" : answer === id ? "border-danger" : "border-line";
              return (
                <button key={id} type="button" disabled={answer !== null} className={`select-ease min-h-12 rounded-xl border-2 bg-surface px-4 py-3 text-left text-base font-semibold ${mark}`} onClick={() => setAnswer(id)}>
                  {t(`onboarding.quiz.${id}`)}
                </button>
              );
            })}
          </div>
          {answer ? (
            <p className={`mt-4 flex items-center gap-2 text-lg font-semibold ${answer === "hello" ? "text-success" : "text-danger"}`} role="status">
              {answer === "hello" ? <Check size={20} aria-hidden /> : null}
              {t(answer === "hello" ? "onboarding.quizRight" : "onboarding.quizWrong")}
            </p>
          ) : null}
          <button type="button" className="btn-primary mt-auto" disabled={!answer} onClick={next}>
            {t("lesson.continue")}
          </button>
        </>
      ) : null}

      {step === "motive" ? (
        <>
          <h1 className="text-2xl font-bold">{t("onboarding.motiveTitle")}</h1>
          <p className="mt-1 text-muted">{t("onboarding.motiveBody")}</p>
          <div className="mt-6 grid gap-2">
            {MOTIVES.map(({ id, icon: Icon }) => (
              <Option key={id} on={motive === id} onClick={() => setMotive(id)}>
                <Icon size={22} className="shrink-0 text-secondary" aria-hidden />
                <span>
                  <span className="block font-semibold">{t(`motive.${id}`)}</span>
                  <span className="block text-sm text-muted">{t(`motive.${id}Body`)}</span>
                </span>
              </Option>
            ))}
          </div>
          <button type="button" className="btn-primary mt-auto" disabled={!motive} onClick={next}>
            {t("lesson.continue")}
          </button>
        </>
      ) : null}

      {step === "level" ? (
        <>
          <h1 className="text-2xl font-bold">{t("onboarding.levelTitle")}</h1>
          <div className="mt-6 grid gap-2">
            {(["new", "some", "hsk1"] as const).map((id) => (
              <Option key={id} on={level === id} onClick={() => setLevel(id)}>
                <span>
                  <span className="block font-semibold">{t(`startLevel.${id}`)}</span>
                  <span className="block text-sm text-muted">{t(`startLevel.${id}Body`)}</span>
                </span>
              </Option>
            ))}
          </div>
          <button type="button" className="btn-primary mt-auto" disabled={!level} onClick={next}>
            {t("lesson.continue")}
          </button>
        </>
      ) : null}

      {step === "goal" ? (
        <>
          <h1 className="text-2xl font-bold">{t("onboarding.goalTitle")}</h1>
          <p className="mt-1 text-muted">{t("onboarding.goalBody")}</p>
          <div className="mt-6 grid gap-2">
            {GOALS.map((row) => (
              <Option key={row.xp} on={goal === row.xp} onClick={() => setGoal(row.xp)}>
                <span className="flex w-full items-center justify-between gap-3">
                  <span>
                    <span className="block font-semibold">{t(`goal.${row.key}`)}</span>
                    <span className="block text-sm text-muted">{t("goal.minutes", { minutes: row.minutes })}</span>
                  </span>
                  <span className="text-sm font-semibold text-muted">{row.xp} XP</span>
                </span>
              </Option>
            ))}
          </div>
          <p className="mt-4 text-sm text-muted">{t("onboarding.privacy")}</p>
          <button type="button" className="btn-primary mt-auto" onClick={finish}>
            {t(level && level !== "new" ? "onboarding.finishPlacement" : "onboarding.finish")}
          </button>
        </>
      ) : null}
    </main>
  );
}

function Pick({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button type="button" aria-pressed={on} className={`min-h-12 rounded-xl border-2 font-semibold ${on ? "border-secondary bg-secondary-soft text-secondary-strong" : "border-line bg-surface"}`} onClick={onClick}>
      {label}
    </button>
  );
}

function Option({ on, onClick, children }: { on: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={on} className={`select-ease flex min-h-16 items-center gap-3 rounded-2xl border-2 bg-surface px-4 py-3 text-left ${on ? "border-secondary" : "border-line"}`} onClick={onClick}>
      {children}
    </button>
  );
}
