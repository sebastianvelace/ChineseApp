"use client";

import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";

type StrokeInfo = { strokeNum: number; strokesRemaining: number; totalMistakes: number };
type QuizOptions = {
  onComplete?: (summary: { totalMistakes: number }) => void;
  onCorrectStroke?: (data: StrokeInfo) => void;
  onMistake?: (data: StrokeInfo) => void;
  showHintAfterMisses?: number | false;
};
type Writer = {
  quiz: (opts: QuizOptions) => void;
  cancelQuiz: () => void;
  animateCharacter: (opts?: { onComplete?: () => void }) => void;
};

/**
 * Visible ink: the learner's stroke draws in blue and thick enough to see on a phone.
 * hanzi-writer needs concrete colours, so read the theme tokens when the grid is created.
 */
function ink() {
  const css = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    drawingColor: token("--color-secondary", "#2f54d1"),
    drawingWidth: 9,
    strokeColor: token("--color-ink", "#1c1917"),
    outlineColor: token("--color-line", "#e7e0d6"),
    highlightColor: token("--color-gold", "#8a5f0a"),
    radicalColor: null,
  };
}

function loadStrokeData(glyph: string, onLoad: (data: never) => void, onErr: (err?: unknown) => void) {
  fetch(`/strokes/${encodeURIComponent(glyph)}.json`)
    .then((res) => {
      if (res.ok) return res.json();
      return fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(glyph)}.json`).then((cdn) => {
        if (!cdn.ok) throw new Error("missing");
        return cdn.json();
      });
    })
            .then((data) => onLoad(data as never))
            .catch((err: unknown) => onErr(err));
}

type StrokePadProps = {
  char: string;
  disabled: boolean;
  /** Mistakes counts wrong strokes. Gave-up results report ok=false. */
  onResult: (ok: boolean, mistakes: number) => void;
  /** recall hides the outline so the learner writes from memory. */
  mode?: "trace" | "recall";
};

export function StrokePad(props: StrokePadProps) {
  return <StrokePadInner key={`${props.char}:${props.mode ?? "trace"}`} {...props} />;
}

function StrokePadInner({
  char,
  disabled,
  onResult,
  mode = "trace",
}: StrokePadProps) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const writer = useRef<Writer | null>(null);
  const onResultRef = useRef(onResult);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(0);
  const [status, setStatus] = useState<"idle" | "good" | "miss" | "watching">("idle");
  const startQuiz = useRef<() => void>(() => undefined);
  // One result per pad: a second "Show me" tap or a late timer must not answer the next question.
  const resolved = useRef(false);
  const giveUpTimer = useRef<number | undefined>(undefined);
  const [givingUp, setGivingUp] = useState(false);
  const report = (ok: boolean, mistakes: number) => {
    if (resolved.current) return;
    resolved.current = true;
    window.clearTimeout(giveUpTimer.current);
    onResultRef.current(ok, mistakes);
  };

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => () => window.clearTimeout(giveUpTimer.current), []);

  useEffect(() => {
    let dead = false;
    (async () => {
      const mod = await import("hanzi-writer");
      const HanziWriter = mod.default;
      if (dead || !host.current) return;
      host.current.innerHTML = "";
      const size = Math.min(300, host.current.parentElement?.clientWidth ?? 300);
      const created = HanziWriter.create(host.current, char, {
        width: size,
        height: size,
        padding: 14,
        showOutline: mode === "trace",
        showCharacter: false,
        ...ink(),
        charDataLoader: (glyph, onLoad, onErr) => {
          loadStrokeData(glyph, onLoad, onErr);
        },
        onLoadCharDataSuccess: (data) => {
          if (!dead) setTotal(data.strokes.length);
        },
      }) as Writer;
      if (dead) return;
      writer.current = created;
      setState("ready");
      startQuiz.current = () => {
        setDone(0);
        setStatus("idle");
        created.quiz({
          showHintAfterMisses: mode === "recall" ? 2 : 3,
          onCorrectStroke: (data) => {
            if (dead) return;
            setDone(data.strokeNum + 1);
            setStatus("good");
          },
          onMistake: () => {
            if (!dead) setStatus("miss");
          },
          onComplete: (summary) => {
            if (!dead) report(true, summary?.totalMistakes ?? 0);
          },
        });
      };
      startQuiz.current();
    })().catch(() => {
      if (!dead) setState("missing");
    });
    return () => {
      dead = true;
    };
  }, [char, mode]);

  const feedback =
    status === "miss" ? t("stroke.miss") : status === "watching" ? t("stroke.watching") : total ? t("stroke.count", { done, total }) : "";

  return (
    <div className="flex flex-col items-center">
      <p className="text-center text-base font-semibold">{t(mode === "recall" ? "stroke.recallPrompt" : "stroke.prompt")}</p>
      <p className="mt-1 text-center text-sm text-muted">{t("stroke.how")}</p>
      {mode === "recall" ? null : <p className="mt-2 text-center font-[family-name:var(--font-hanzi)] text-[22px] font-medium text-ink">{char}</p>}
      {/* touch-action: none keeps a finger drawing on the grid instead of scrolling the page. */}
      <div
        ref={host}
        className="stroke-grid mt-3 touch-none select-none rounded-2xl border-2 border-line bg-surface"
        aria-label={t("stroke.gridLabel", { char: mode === "recall" ? "" : char })}
        role="img"
      />
      <p className={`mt-3 min-h-6 text-center text-base font-semibold ${status === "miss" ? "text-danger" : status === "good" ? "text-success" : "text-muted"}`} aria-live="polite">
        {state === "ready" ? feedback : null}
      </p>
      {state === "loading" ? <p className="mt-1 text-base text-muted">{t("stroke.loading")}</p> : null}
      {state === "missing" ? <p className="mt-1 text-base text-muted">{t("stroke.missing")}</p> : null}
      {state === "ready" && !disabled && !givingUp ? (
        <div className="mt-3 grid w-full grid-cols-2 gap-2">
          {mode === "trace" ? (
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                const pad = writer.current;
                if (!pad) return;
                pad.cancelQuiz();
                setStatus("watching");
                pad.animateCharacter({ onComplete: () => startQuiz.current() });
              }}
            >
              {t("stroke.watch")}
            </button>
          ) : null}
          <button
            type="button"
            className={`btn-ghost ${mode === "trace" ? "" : "col-span-2"}`}
            onClick={() => {
              const pad = writer.current;
              setGivingUp(true);
              pad?.cancelQuiz();
              const finish = () => report(false, 0);
              pad?.animateCharacter({ onComplete: finish });
              // Fallback if the animation never reports back; cleared once a result is in or the pad unmounts.
              giveUpTimer.current = window.setTimeout(finish, 5000);
            }}
          >
            {t("stroke.giveUp")}
          </button>
        </div>
      ) : null}
      {state === "missing" && !disabled ? (
        <button className="btn-ghost mt-4" onClick={() => report(false, 0)}>
          {t("stroke.giveUp")}
        </button>
      ) : null}
    </div>
  );
}

export function StrokeReplay({ char }: { char: string }) {
  const t = useT();
  const host = useRef<HTMLDivElement>(null);
  const writer = useRef<Writer | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let dead = false;
    (async () => {
      const mod = await import("hanzi-writer");
      if (dead || !host.current) return;
      host.current.innerHTML = "";
      const created = mod.default.create(host.current, char, {
        width: 220,
        height: 220,
        padding: 12,
        showOutline: true,
        showCharacter: true,
        ...ink(),
        charDataLoader: (glyph, onLoad, onErr) => {
          loadStrokeData(glyph, onLoad, onErr);
        },
      }) as Writer;
      if (dead) return;
      writer.current = created;
      setState("ready");
      created.animateCharacter();
    })().catch(() => {
      if (!dead) setState("missing");
    });
    return () => {
      dead = true;
    };
  }, [char]);

  if (state === "missing") return null;
  return (
    <figure className="flex flex-col items-center">
      <div ref={host} className="rounded-2xl bg-surface" />
      {state === "ready" ? (
        <button type="button" className="mt-2 inline-flex min-h-11 items-center text-base font-semibold text-secondary" onClick={() => writer.current?.animateCharacter()}>
          {t("word.again")}
        </button>
      ) : (
        <p className="mt-2 text-sm text-muted">{t("stroke.loading")}</p>
      )}
    </figure>
  );
}
