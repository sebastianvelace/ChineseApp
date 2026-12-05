"use client";

import { Check, Flame, Pause, Play } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { LessonSeal } from "@/components/Handscroll";
import { prefersReducedMotion } from "@/lib/spring";

type T = (key: string, vars?: Record<string, string | number>) => string;
const SCENES = ["lesson", "stroke", "reader", "done"] as const;
const SCENE_MS = 4200;

function subscribeToMotionPreference(notify: () => void) {
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");
  media.addEventListener("change", notify);
  return () => media.removeEventListener("change", notify);
}

/**
 * A live, looping preview of the app inside a phone frame: a lesson question,
 * stroke order drawing itself, the reader with pinyin, and the pass screen.
 * Pauses on hover or focus, can be paused by the visitor, and stays still with reduced motion.
 */
export function PhonePreview({ t }: { t: T }) {
  const [scene, setScene] = useState(0);
  const [paused, setPaused] = useState(false);
  const [hovering, setHovering] = useState(false);
  const [focused, setFocused] = useState(false);
  const [visible, setVisible] = useState(false);
  const frame = useRef<HTMLElement>(null);
  const still = useSyncExternalStore(subscribeToMotionPreference, prefersReducedMotion, () => false);

  useEffect(() => {
    if (!frame.current || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting));
    observer.observe(frame.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused || hovering || focused || still) return;
    const id = window.setTimeout(() => setScene((n) => (n + 1) % SCENES.length), SCENE_MS);
    return () => window.clearTimeout(id);
  }, [scene, paused, hovering, focused, still, visible]);

  const name = SCENES[scene]!;
  return (
    <figure
      ref={frame}
      className="mx-auto w-full max-w-[18rem]"
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="relative overflow-hidden rounded-[2.4rem] border-[10px] border-hero bg-paper shadow-raised" aria-hidden="true">
        <div className="mx-auto mt-2 h-5 w-24 rounded-full bg-hero" />
        <div key={name} className="demo-scene h-[24rem] px-5 pt-4 pb-5">
          {name === "lesson" ? <LessonScene t={t} /> : null}
          {name === "stroke" ? <StrokeScene t={t} /> : null}
          {name === "reader" ? <ReaderScene t={t} /> : null}
          {name === "done" ? <DoneScene t={t} /> : null}
        </div>
      </div>
      <figcaption className="mt-4 flex flex-wrap items-center justify-center gap-x-2 gap-y-1">
        <div className="flex" role="group" aria-label={t("demo.label")}>
          {SCENES.map((id, index) => (
            <button
              key={id}
              type="button"
              aria-pressed={index === scene}
              aria-label={t(`demo.${id}`)}
              className="grid size-9 place-items-center rounded-full"
              onClick={() => setScene(index)}
            >
              <span className={`h-2.5 rounded-full motion-safe:transition-all ${index === scene ? "w-5 bg-secondary" : "w-2.5 bg-line-strong"}`} aria-hidden />
            </button>
          ))}
        </div>
        {still ? null : (
          <button type="button" className="flex h-9 w-9 items-center justify-center rounded-full bg-surface text-muted" aria-label={t(paused ? "demo.play" : "demo.pause")} onClick={() => setPaused(!paused)}>
            {paused ? <Play size={14} aria-hidden /> : <Pause size={14} aria-hidden />}
          </button>
        )}
        <span className="text-sm font-semibold text-muted">
          {t(`demo.${name}`)}
        </span>
      </figcaption>
    </figure>
  );
}

function Bar({ value }: { value: number }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-line">
      <div className="demo-bar h-full rounded-full bg-progress" style={{ width: `${value}%` }} />
    </div>
  );
}

function LessonScene({ t }: { t: T }) {
  return (
    <div>
      <Bar value={40} />
      <p className="mt-5 text-center text-sm font-semibold">{t("prompt.meaning")}</p>
      <p className="mt-3 text-center font-[family-name:var(--font-hanzi)] text-6xl font-medium">你好</p>
      <p className="mt-1 text-center text-muted">nǐ hǎo</p>
      <div className="mt-5 grid gap-2">
        <span className="demo-pick flex items-center justify-between rounded-xl border-2 bg-surface px-4 py-3 font-semibold">
          {t("onboarding.quiz.hello")} <Check size={18} className="demo-check text-success" />
        </span>
        <span className="rounded-xl border-2 border-line bg-surface px-4 py-3 font-semibold">{t("onboarding.quiz.thanks")}</span>
        <span className="rounded-xl border-2 border-line bg-surface px-4 py-3 font-semibold">{t("onboarding.quiz.bye")}</span>
      </div>
    </div>
  );
}

/** Real stroke-order data, drawn by hanzi-writer, so the preview shows the actual feature. */
function StrokeScene({ t }: { t: T }) {
  const host = useRef<HTMLDivElement>(null);
  useEffect(() => {
    let dead = false;
    void import("hanzi-writer").then((mod) => {
      if (dead || !host.current) return;
      host.current.innerHTML = "";
      const css = getComputedStyle(document.documentElement);
      const writer = mod.default.create(host.current, "好", {
        width: 200,
        height: 200,
        padding: 10,
        showOutline: true,
        showCharacter: prefersReducedMotion(),
        strokeAnimationSpeed: 1.4,
        delayBetweenStrokes: 120,
        strokeColor: css.getPropertyValue("--color-secondary").trim() || "#9d352b",
        outlineColor: css.getPropertyValue("--color-line").trim() || "#977754",
        charDataLoader: (glyph, onLoad, onErr) => {
          fetch(`/strokes/${encodeURIComponent(glyph)}.json`)
            .then((res) => (res.ok ? res.json() : Promise.reject(new Error("missing"))))
            .then((data) => onLoad(data))
            .catch((err) => onErr(err));
        },
      });
      if (!prefersReducedMotion()) writer.animateCharacter();
    }).catch(() => undefined);
    return () => {
      dead = true;
    };
  }, []);
  return (
    <div className="flex flex-col items-center">
      <Bar value={70} />
      <p className="mt-5 text-center text-sm font-semibold">{t("stroke.prompt")}</p>
      <div ref={host} className="mt-4 rounded-2xl border-2 border-line bg-surface" />
      <p className="mt-3 text-sm font-semibold text-success">{t("stroke.count", { done: 6, total: 6 })}</p>
    </div>
  );
}

function ReaderScene({ t }: { t: T }) {
  const words = [
    ["中国", "Zhōngguó"],
    ["人", "rén"],
    ["很", "hěn"],
    ["喜欢", "xǐhuan"],
    ["喝", "hē"],
    ["茶", "chá"],
  ];
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">HSK 1 · {t("topic.culture")}</p>
      <p className="mt-1 font-[family-name:var(--font-hanzi)] text-2xl font-bold">喝茶</p>
      <div className="mt-4 flex gap-2">
        <span className="rounded-full border-2 border-secondary bg-secondary-soft px-3 py-1 text-xs font-semibold text-secondary-strong">{t("reader.pinyin")}</span>
        <span className="rounded-full border-2 border-line bg-surface px-3 py-1 text-xs font-semibold text-muted">简体</span>
      </div>
      <p className="demo-sentence reader-ruby mt-4 rounded-2xl px-2 font-[family-name:var(--font-hanzi)] text-[26px]" lang="zh-CN">
        {words.map(([zh, py]) => (
          <ruby key={zh}>
            {zh}
            <rt>{py}</rt>
          </ruby>
        ))}
        。
      </p>
      <p className="demo-translation mt-2 text-sm text-muted">{t("demo.readerLine")}</p>
    </div>
  );
}

function DoneScene({ t }: { t: T }) {
  return (
    <div className="relative">
      <div className="handscroll-result mt-3"><LessonSeal className="handscroll-result-seal" /></div>
      <p className="handscroll-title mt-4 text-2xl">{t("lesson.passTitle")}</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <span className="rounded-full bg-secondary-soft px-2.5 py-1 text-xs font-bold text-secondary-strong">{t("pass.score", { score: 93 })}</span>
        <span className="rounded-full bg-paper-sunken px-2.5 py-1 text-xs font-bold text-clay">48 XP</span>
        <span className="inline-flex items-center gap-1 rounded-full bg-paper-sunken px-2.5 py-1 text-xs font-bold text-clay">
          <Flame size={12} className="text-progress-ink" /> 7
        </span>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-2">
        {[
          ["你", "nǐ"],
          ["好", "hǎo"],
          ["我", "wǒ"],
          ["是", "shì"],
        ].map(([zh, py], index) => (
          <span key={zh} className="demo-word rounded-2xl bg-surface px-3 py-3 text-center shadow-card" style={{ animationDelay: `${300 + index * 90}ms` }}>
            <span className="block font-[family-name:var(--font-hanzi)] text-3xl">{zh}</span>
            <span className="text-xs text-muted">{py}</span>
          </span>
        ))}
      </div>
    </div>
  );
}
