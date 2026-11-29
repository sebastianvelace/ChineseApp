"use client";

import { ChevronRight } from "lucide-react";
import { useRef, useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { Sheet } from "@/components/Sheet";
import { AccountPanel } from "@/components/AccountPanel";
import { AchievementGrid } from "@/components/Goals";
import { useAccount } from "@/lib/account";
import { StreakCard } from "@/components/SideRail";
import { Card, GoalRing, ProgressBar } from "@/components/ui";
import { levelFor, levelSpan, useT } from "@/lib/i18n";
import { setTheme, useTheme } from "@/lib/theme";
import { useProgress, type Locale } from "@/lib/progress";

type SheetId = "goal" | "language" | "pinyin" | "theme" | "account";

export default function MePage() {
  const theme = useTheme();
  const account = useAccount();
  const { ready, xp, xpToday, streak, freezes, dailyGoal, setGoal, locale, setLocale, pinyinMode, setPinyinMode, seen, activeDays, weekDates, exportProgress, importProgress, resetProgress } = useProgress();
  const t = useT();
  const [open, setOpen] = useState<SheetId | null>(null);
  const [accountMessage, setAccountMessage] = useState<"imported" | "invalid" | "resetDone" | "resetFailed" | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  if (!ready) return <LoadingRows />;
  const level = levelFor(xp, locale);
  const span = levelSpan(xp);
  const languageName = locale === "es" ? "Español" : "English";
  const pinyinName = t(`pinyinMode.${pinyinMode}`);

  return (
    <main className="px-5 py-6">
      <h1 className="text-3xl font-bold">{t("nav.me")}</h1>
      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        <Card>
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-secondary-soft text-xl font-bold text-secondary-strong" aria-hidden>
              {level.level}
            </span>
            <div className="flex-1">
              <p className="text-lg font-bold">{t("me.level", { level: level.level, title: level.title })}</p>
              <p className="text-sm text-muted">{t("me.stats", { xp, words: seen.size })}</p>
            </div>
          </div>
          <div className="mt-4">
            <ProgressBar value={xp - span.floor} max={span.next - span.floor} label={t("rail.levelNext", { left: span.next - xp })} size="sm" />
          </div>
          <p className="mt-2 text-sm text-muted">{xp === 0 ? t("me.firstXp") : t("rail.levelNext", { left: span.next - xp })}</p>
        </Card>
        <Card>
          <div className="flex items-center gap-4">
            <GoalRing value={xpToday} max={dailyGoal} label={t("today.goal", { done: xpToday, goal: dailyGoal })} />
            <div>
              <p className="text-sm font-semibold text-muted">{t("rail.goal")}</p>
              <p className="text-2xl font-bold tabular-nums">
                {xpToday}
                <span className="text-base font-semibold text-muted">/{dailyGoal} XP</span>
              </p>
              <p className="text-sm text-muted">{t(xpToday >= dailyGoal ? "rail.goalDone" : "rail.goalLeft", { left: Math.max(0, dailyGoal - xpToday) })}</p>
            </div>
          </div>
        </Card>
        <div className="lg:col-span-2">
          <StreakCard streak={streak} freezes={freezes} weekDates={weekDates} activeDays={activeDays} locale={locale} />
        </div>
      </div>
      <AchievementGrid />
      <div className="mt-6">
        <Row label={t("me.goal")} value={t("lesson.xp", { count: dailyGoal })} onClick={() => setOpen("goal")} />
        <Row label={t("me.language")} value={languageName} onClick={() => setOpen("language")} />
        <Row label={t("me.pinyin")} value={pinyinName} onClick={() => setOpen("pinyin")} />
        <Row label={t("me.theme")} value={t(`theme.${theme}`)} onClick={() => setOpen("theme")} />
        <Row label={t("me.account")} value={account.email ?? t("me.guest")} onClick={() => setOpen("account")} />
      </div>
      {open === "goal" ? (
        <Sheet title={t("me.goal")} closeLabel={t("sheet.close")} onClose={() => setOpen(null)}>
          <div className="grid grid-cols-3 gap-2">
            {([10, 20, 50] as const).map((goal) => (
              <Choice key={goal} pressed={dailyGoal === goal} onClick={() => setGoal(goal)}>
                {goal}
              </Choice>
            ))}
          </div>
        </Sheet>
      ) : null}
      {open === "language" ? (
        <Sheet title={t("me.language")} closeLabel={t("sheet.close")} onClose={() => setOpen(null)}>
          <div className="grid grid-cols-2 gap-2">
            <Choice pressed={locale === "en"} onClick={() => setLocale("en" as Locale)}>
              English
            </Choice>
            <Choice pressed={locale === "es"} onClick={() => setLocale("es" as Locale)}>
              Español
            </Choice>
          </div>
        </Sheet>
      ) : null}
      {open === "pinyin" ? (
        <Sheet title={t("me.pinyin")} closeLabel={t("sheet.close")} onClose={() => setOpen(null)}>
          <div className="grid grid-cols-3 gap-2">
            {(["always", "auto", "never"] as const).map((mode) => (
              <Choice key={mode} pressed={pinyinMode === mode} onClick={() => setPinyinMode(mode)}>
                {t(`pinyinMode.${mode}`)}
              </Choice>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{t(`pinyinMode.${pinyinMode}Hint`)}</p>
        </Sheet>
      ) : null}
      {open === "theme" ? (
        <Sheet title={t("me.theme")} closeLabel={t("sheet.close")} onClose={() => setOpen(null)}>
          <div className="grid grid-cols-3 gap-2">
            {(["system", "light", "dark"] as const).map((choice) => (
              <Choice key={choice} pressed={theme === choice} onClick={() => setTheme(choice)}>
                {t(`theme.${choice}`)}
              </Choice>
            ))}
          </div>
        </Sheet>
      ) : null}
      {open === "account" ? (
        <Sheet title={t("me.account")} closeLabel={t("sheet.close")} onClose={() => setOpen(null)}>
          <div className="max-h-[70vh] overflow-y-auto pb-2">
          <AccountPanel />
          <p className="mt-4 text-sm font-semibold text-muted">{t("account.device")}</p>
          <div className="mt-2 grid gap-2">
            <button type="button" className="min-h-12 rounded-xl bg-hero px-4 font-semibold text-white" onClick={() => downloadProgress(exportProgress())}>
              {t("me.export")}
            </button>
            <button type="button" className="min-h-12 rounded-xl bg-line px-4 font-semibold" onClick={() => fileInput.current?.click()}>
              {t("me.import")}
            </button>
            <button
              type="button"
              className="min-h-12 rounded-xl border border-danger px-4 font-semibold text-danger"
              onClick={async () => {
                if (!window.confirm(t("me.resetConfirm"))) return;
                setAccountMessage((await resetProgress()) ? "resetDone" : "resetFailed");
              }}
            >
              {t("me.reset")}
            </button>
            <input
              ref={fileInput}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (event) => {
                const file = event.currentTarget.files?.[0];
                event.currentTarget.value = "";
                if (!file) return;
                const result = importProgress(await file.text());
                setAccountMessage(result.ok ? "imported" : "invalid");
              }}
            />
            {accountMessage ? <p role="status" className="text-sm text-muted">{t(`me.${accountMessage}`)}</p> : null}
          </div>
          </div>
        </Sheet>
      ) : null}
    </main>
  );
}

function downloadProgress(raw: string) {
  const blob = new Blob([raw], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `hanlu-progress-${new Date().toISOString().slice(0, 10)}.json`;
  link.click();
  URL.revokeObjectURL(url);
}

function Row({ label, value, onClick }: { label: string; value: string; onClick: () => void }) {
  return (
    <button type="button" className="flex min-h-14 w-full items-center justify-between border-b border-line text-left" onClick={onClick}>
      <span className="font-semibold">{label}</span>
      <span className="inline-flex items-center gap-1 text-muted">
        {value}
        <ChevronRight size={18} className="nudge" aria-hidden />
      </span>
    </button>
  );
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} className={`min-h-12 rounded-xl font-semibold ${pressed ? "bg-secondary text-on-accent" : "bg-surface"}`} onClick={onClick}>
      {children}
    </button>
  );
}
