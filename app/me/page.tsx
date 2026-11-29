"use client";

import { ChevronRight, Flame } from "lucide-react";
import { useRef, useState } from "react";
import { LoadingRows } from "@/components/LoadingRows";
import { Sheet } from "@/components/Sheet";
import { levelFor, useT } from "@/lib/i18n";
import { setTheme, useTheme } from "@/lib/theme";
import { useProgress, type Locale } from "@/lib/progress";

type SheetId = "goal" | "language" | "pinyin" | "theme" | "account";

export default function MePage() {
  const theme = useTheme();
  const { ready, xp, xpToday, streak, freezes, dailyGoal, setGoal, locale, setLocale, pinyin, setPinyin, seen, activeDays, weekDates, exportProgress, importProgress, resetProgress } = useProgress();
  const t = useT();
  const [open, setOpen] = useState<SheetId | null>(null);
  const [accountMessage, setAccountMessage] = useState<"imported" | "invalid" | "resetDone" | "resetFailed" | null>(null);
  const fileInput = useRef<HTMLInputElement>(null);
  if (!ready) return <LoadingRows />;
  const level = levelFor(xp, locale);
  const languageName = locale === "es" ? "Español" : "English";
  const pinyinName = pinyin ? t("onboarding.shown") : t("onboarding.hidden");

  return (
    <main className="px-5 py-6">
      <h1 className="text-3xl font-bold">{t("nav.me")}</h1>
      <p className="mt-4 text-lg font-semibold">{t("me.level", { level: level.level, title: level.title })}</p>
      <p className="mt-1 inline-flex items-center gap-1 text-muted">
        <Flame size={16} className="text-primary" aria-hidden /> {streak} · {xpToday} XP · {t("me.words", { count: seen.size })}
      </p>
      <p className="text-sm text-muted">{t("streak.freezes", { count: freezes })}</p>
      <ol className="mt-4 flex justify-between gap-1">
        {weekDates.map((date) => {
          const [year, month, day] = date.split("-").map(Number);
          const label = new Date(year ?? 1970, (month ?? 1) - 1, day ?? 1).toLocaleDateString(locale === "es" ? "es" : "en", { weekday: "narrow" });
          const on = activeDays.includes(date);
          return (
            <li key={date} className="flex flex-1 flex-col items-center gap-1 text-xs text-muted">
              <span>{label}</span>
              <span className={`h-8 w-8 rounded-full ${on ? "bg-primary" : "bg-line"}`} />
            </li>
          );
        })}
      </ol>
      <div className="mt-6">
        <Row label={t("me.goal")} value={t("lesson.xp", { count: dailyGoal })} onClick={() => setOpen("goal")} />
        <Row label={t("me.language")} value={languageName} onClick={() => setOpen("language")} />
        <Row label={t("me.pinyin")} value={pinyinName} onClick={() => setOpen("pinyin")} />
        <Row label={t("me.theme")} value={t(`theme.${theme}`)} onClick={() => setOpen("theme")} />
        <Row label={t("me.account")} value={t("me.guest")} onClick={() => setOpen("account")} />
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
          <div className="grid grid-cols-2 gap-2">
            <Choice pressed={pinyin} onClick={() => setPinyin(true)}>
              {t("onboarding.shown")}
            </Choice>
            <Choice pressed={!pinyin} onClick={() => setPinyin(false)}>
              {t("onboarding.hidden")}
            </Choice>
          </div>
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
          <p className="text-base text-muted">{t("local.banner")}</p>
          <div className="mt-5 grid gap-2">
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
        <ChevronRight size={18} aria-hidden />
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
