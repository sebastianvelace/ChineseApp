"use client";

import { Sheet } from "@/components/Sheet";
import { useT } from "@/lib/i18n";
import { speechAvailable } from "@/lib/practice-options";
import {
  ALL_CARD_TYPES,
  NEW_PER_DAY_CHOICES,
  RETENTION_CHOICES,
  SESSION_SIZE_CHOICES,
  normalizePracticeSettings,
  type PracticeSettings,
} from "@/lib/practice-settings";
import type { CardType } from "@/lib/srs";

export function PracticeSettingsSheet({ value, onChange, onClose }: { value: PracticeSettings; onChange: (next: PracticeSettings) => void; onClose: () => void }) {
  const t = useT();
  const speech = speechAvailable();
  const update = (patch: Partial<PracticeSettings>) => onChange(normalizePracticeSettings({ ...value, ...patch }));
  const toggle = (type: CardType) => {
    const cardTypes = { ...value.cardTypes, [type]: !value.cardTypes[type] };
    if (!ALL_CARD_TYPES.some((row) => cardTypes[row])) return;
    update({ cardTypes });
  };

  return (
    <Sheet title={t("practice.settings")} closeLabel={t("sheet.close")} onClose={onClose}>
      <div className="flex max-h-[70vh] flex-col gap-6 overflow-y-auto pb-2">
        <fieldset>
          <legend className="font-semibold">{t("settings.mode")}</legend>
          <div className="mt-2 grid grid-cols-3 gap-2">
            <Choice pressed={value.answerMode === "quiz"} onClick={() => update({ answerMode: "quiz" })}>{t("settings.quiz")}</Choice>
            <Choice pressed={value.answerMode === "type"} onClick={() => update({ answerMode: "type" })}>{t("settings.type")}</Choice>
            <Choice pressed={value.answerMode === "classic"} onClick={() => update({ answerMode: "classic" })}>{t("settings.classic")}</Choice>
          </div>
          <p className="mt-2 text-sm text-muted">{t(`settings.${value.answerMode}Hint`)}</p>
        </fieldset>

        <fieldset>
          <legend className="font-semibold">{t("settings.types")}</legend>
          <div className="mt-2 flex flex-col gap-2">
            {ALL_CARD_TYPES.map((type) => (
              <label key={type} className="flex min-h-12 items-center justify-between rounded-xl bg-surface px-4">
                <span>{t(`cardType.${type}`)}</span>
                <input type="checkbox" className="h-5 w-5 accent-secondary" checked={value.cardTypes[type]} onChange={() => toggle(type)} />
              </label>
            ))}
          </div>
          {value.cardTypes.listen && !speech ? <p className="mt-2 text-sm text-danger">{t("settings.noSpeech")}</p> : null}
        </fieldset>

        <Row label={t("settings.retention")} hint={t("settings.retentionHint")}>
          {RETENTION_CHOICES.map((retention) => (
            <Choice key={retention} pressed={value.retention === retention} onClick={() => update({ retention })}>{Math.round(retention * 100)}%</Choice>
          ))}
        </Row>
        <Row label={t("settings.newPerDay")}>
          {NEW_PER_DAY_CHOICES.map((newPerDay) => (
            <Choice key={newPerDay} pressed={value.newPerDay === newPerDay} onClick={() => update({ newPerDay })}>{newPerDay}</Choice>
          ))}
        </Row>
        <Row label={t("settings.sessionSize")}>
          {SESSION_SIZE_CHOICES.map((sessionSize) => (
            <Choice key={sessionSize} pressed={value.sessionSize === sessionSize} onClick={() => update({ sessionSize })}>{sessionSize}</Choice>
          ))}
        </Row>
      </div>
    </Sheet>
  );
}

function Row({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="font-semibold">{label}</legend>
      <div className="mt-2 flex gap-2">{children}</div>
      {hint ? <p className="mt-2 text-sm text-muted">{hint}</p> : null}
    </fieldset>
  );
}

function Choice({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" aria-pressed={pressed} className={`min-h-12 flex-1 rounded-xl px-2 font-semibold ${pressed ? "bg-secondary text-on-accent" : "bg-surface"}`} onClick={onClick}>
      {children}
    </button>
  );
}
