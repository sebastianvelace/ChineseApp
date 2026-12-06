"use client";

import { useEffect, useRef, useState } from "react";
import { SpeechButton } from "@/components/SpeechButton";
import { characterCue } from "@/lib/content";
import { useT } from "@/lib/i18n";
import { useProgress, type Locale } from "@/lib/progress";
import { toneOf } from "@/lib/pinyin-trainer";
import { gridSize } from "@/lib/stroke-grid";
import { hasStroke } from "@/lib/stroke-pack";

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
  animateStroke: (strokeNum: number, opts?: { onComplete?: () => void }) => void;
  hideCharacter: () => void;
  showOutline: () => void;
};

/** How a pad ended: drawn unaided, drawn after watching the answer, or skipped. */
export type StrokeHow = "clean" | "assisted" | "skipped";

/**
 * The learner's stroke uses the interactive ink and stays thick enough to see on a phone.
 * hanzi-writer needs concrete colours, so read the theme tokens when the grid is created.
 */
function ink(host: HTMLElement) {
  const css = getComputedStyle(host);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  return {
    drawingColor: token("--color-secondary", "#9d352b"),
    drawingWidth: 9,
    strokeColor: token("--color-ink", "#2c1b12"),
    outlineColor: token("--stroke-outline", token("--color-line", "#977754")),
    highlightColor: token("--color-gold", "#82551e"),
    radicalColor: null,
  };
}

function loadStrokeData(glyph: string, onLoad: (data: never) => void, onErr: (err?: unknown) => void) {
  const cdn = () =>
    fetch(`https://cdn.jsdelivr.net/npm/hanzi-writer-data@2.0.1/${encodeURIComponent(glyph)}.json`).then((res) => {
      if (!res.ok) throw new Error("missing");
      return res.json();
    });
  const source = hasStroke(glyph)
    ? fetch(`/strokes/${encodeURIComponent(glyph)}.json`).then((res) => (res.ok ? res.json() : cdn()))
    : cdn();
  source.then((data) => onLoad(data as never)).catch((err: unknown) => onErr(err));
}

type StrokePadProps = {
  char: string;
  itemId?: string;
  locale?: Locale;
  disabled: boolean;
  /** Mistakes counts wrong strokes. A skip reports ok=false; "assisted" means it was drawn after "Show me". */
  onResult: (ok: boolean, mistakes: number, how: StrokeHow) => void;
  /** recall hides the outline so the learner writes from memory. */
  mode?: "trace" | "recall";
  /** Disable guided stroke hints and the Show me button in timed exam mode. */
  allowHint?: boolean;
};

export function StrokePad(props: StrokePadProps) {
  return <StrokePadInner key={`${props.char}:${props.mode ?? "trace"}:${props.allowHint ?? true}`} {...props} />;
}

function hostGridSize(host: HTMLElement | null): number {
  if (typeof window === "undefined") return 300;
  return gridSize(host?.parentElement?.clientWidth ?? 300, window.innerHeight);
}

function StrokePadInner({
  char,
  itemId,
  locale: previewLocale,
  disabled,
  onResult,
  mode = "trace",
  allowHint = true,
}: StrokePadProps) {
  const { locale: appLocale } = useProgress();
  const locale = previewLocale ?? appLocale;
  const t = useT(locale);
  const cue = mode === "trace" ? characterCue(char, itemId) : undefined;
  const host = useRef<HTMLDivElement>(null);
  const writer = useRef<Writer | null>(null);
  const onResultRef = useRef(onResult);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");
  const [total, setTotal] = useState(0);
  const [done, setDone] = useState(0);
  const [status, setStatus] = useState<"idle" | "good" | "miss" | "watching" | "guided">("idle");
  const [busy, setBusy] = useState(false);
  const [guidedOn, setGuidedOn] = useState(false);
  const [size, setSize] = useState(0);
  const startQuiz = useRef<() => void>(() => undefined);
  // One result per pad: a second tap or a late callback must not answer the next question.
  const resolved = useRef(false);
  const guided = useRef(false);
  // Bumped to cancel an animation that is still running (skip, resize, unmount).
  const run = useRef(0);
  const report = (ok: boolean, mistakes: number, how: StrokeHow) => {
    if (resolved.current) return;
    resolved.current = true;
    run.current += 1;
    onResultRef.current(ok, mistakes, how);
  };

  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  // The grid follows the screen: rotating a phone or resizing the window rebuilds it at the new size.
  useEffect(() => {
    const parent = host.current?.parentElement;
    if (!parent || typeof ResizeObserver === "undefined") {
      setSize(hostGridSize(host.current));
      return;
    }
    setSize(hostGridSize(host.current));
    let frame = 0;
    const resize = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => setSize((current) => (resolved.current ? current : hostGridSize(host.current))));
    };
    const observer = new ResizeObserver(resize);
    observer.observe(parent);
    // Height alone can change (browser bars, split screen on a tablet) without resizing the parent.
    window.addEventListener("resize", resize);
    return () => {
      window.cancelAnimationFrame(frame);
      observer.disconnect();
      window.removeEventListener("resize", resize);
    };
  }, []);

  useEffect(() => {
    if (!size) return;
    let dead = false;
    (async () => {
      const mod = await import("hanzi-writer");
      const HanziWriter = mod.default;
      if (dead || !host.current) return;
      host.current.innerHTML = "";
      const created = HanziWriter.create(host.current, char, {
        width: size,
        height: size,
        padding: 14,
        showOutline: mode === "trace",
        showCharacter: false,
        ...ink(host.current),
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
        setStatus(guided.current ? "guided" : "idle");
        created.quiz({
          showHintAfterMisses: allowHint ? (guided.current ? 1 : mode === "recall" ? 2 : 3) : false,
          onCorrectStroke: (data) => {
            if (dead) return;
            setDone(data.strokeNum + 1);
            setStatus("good");
          },
          onMistake: () => {
            if (!dead) setStatus("miss");
          },
          onComplete: (summary) => {
            if (!dead) report(true, summary?.totalMistakes ?? 0, guided.current ? "assisted" : "clean");
          },
        });
      };
      startQuiz.current();
    })().catch(() => {
      if (!dead) setState("missing");
    });
    return () => {
      dead = true;
      run.current += 1;
    };
  }, [char, mode, size, allowHint]);

  /** Draw the answer one stroke at a time with the counter following, then let the learner trace it. */
  function showMe() {
    const pad = writer.current;
    if (!pad || busy || resolved.current) return;
    guided.current = true;
    setGuidedOn(true);
    pad.cancelQuiz();
    pad.hideCharacter();
    setStatus("watching");
    setDone(0);
    setBusy(true);
    const mine = ++run.current;
    const step = (n: number) => {
      if (run.current !== mine) return;
      if (n >= total) {
        pad.showOutline();
        setBusy(false);
        startQuiz.current();
        return;
      }
      pad.animateStroke(n, {
        onComplete: () => {
          if (run.current !== mine) return;
          setDone(n + 1);
          step(n + 1);
        },
      });
    };
    step(0);
  }

  function skip() {
    if (resolved.current) return;
    writer.current?.cancelQuiz();
    setBusy(false);
    report(false, 0, "skipped");
  }

  const feedback =
    status === "miss" ? t("stroke.miss") : status === "watching" && done === 0 ? t("stroke.watching") : status === "guided" && done === 0 ? t("stroke.guided") : total ? t("stroke.count", { done, total }) : "";
  const canAct = state === "ready" && !disabled;

  return (
    <div className="flex flex-col items-center">
      <p className="text-center text-base font-semibold">{t(mode === "recall" ? "stroke.recallPrompt" : "stroke.prompt")}</p>
      <p className="mt-1 text-center text-sm text-muted">{t("stroke.how")}</p>
      {mode === "trace" ? (
        <div className="mt-2 text-center" data-character-cue>
          <div className="flex items-center justify-center gap-2">
            <span lang="zh-CN" className="stroke-character font-[family-name:var(--font-hanzi)] text-3xl font-medium text-ink">{char}</span>
            {cue ? <span className="text-lg font-semibold text-ink" data-tone={toneOf(cue.pinyin)}>{cue.pinyin}</span> : null}
            <SpeechButton text={cue?.context ?? char} pronunciation={cue?.pinyin} locale={locale} />
          </div>
          {cue ? <p className="text-sm text-muted">{cue.context ? t("stroke.context", { word: cue.context, meaning: cue.gloss[locale] }) : cue.gloss[locale]}</p> : null}
        </div>
      ) : null}
      {/* touch-action: none keeps a finger drawing on the grid instead of scrolling the page. */}
      <div
        ref={host}
        className="stroke-grid mt-3 touch-none select-none rounded-2xl border-2 border-line bg-surface"
        aria-label={t("stroke.gridLabel", { char: mode === "recall" ? "" : char })}
        role="img"
      />
      <p className={`mt-3 min-h-6 text-center text-base font-semibold ${status === "miss" ? "text-danger" : status === "good" ? "text-success" : "text-muted"}`} aria-live="polite" data-stroke-status>
        {state === "ready" ? feedback : null}
      </p>
      {state === "loading" ? <p className="mt-1 text-base text-muted">{t("stroke.loading")}</p> : null}
      {state === "missing" ? <p className="mt-1 text-base text-muted">{t("stroke.missing")}</p> : null}
      {canAct ? (
        <div className={`mt-3 grid w-full gap-2 ${allowHint ? "grid-cols-2" : "grid-cols-1"}`}>
          {allowHint ? (
            <button type="button" className="btn-ghost" disabled={busy || guidedOn} onClick={showMe}>
              {t("stroke.giveUp")}
            </button>
          ) : null}
          <button type="button" className="btn-ghost" onClick={skip}>
            {t("stroke.skip")}
          </button>
        </div>
      ) : null}
      {state === "missing" && !disabled ? (
        <button className="btn-ghost mt-4" onClick={() => report(false, 0, "skipped")}>
          {t("stroke.skip")}
        </button>
      ) : null}
    </div>
  );
}

export function StrokeReplay({ char, size = 220 }: { char: string; size?: number }) {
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
        width: size,
        height: size,
        padding: 12,
        showOutline: true,
        showCharacter: true,
        ...ink(host.current),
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
  }, [char, size]);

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
