"use client";

import { PartyPopper } from "lucide-react";
import { useEffect, useSyncExternalStore } from "react";
import { goalState } from "@/lib/goal";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

const EVENT = "hanlu-goal-celebrated";
const subscribe = (notify: () => void) => {
  window.addEventListener(EVENT, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(EVENT, notify);
    window.removeEventListener("storage", notify);
  };
};

// Keep the current notice and a fallback for browsers that reject local storage writes.
let showing: string | undefined;
let celebrated: string | undefined;

/** A small notice the first time the goal is met each day. Marked as shown at once, so it never returns that day. */
export function GoalCelebration() {
  const t = useT();
  const { ready, xpToday, dailyGoal, today } = useProgress();
  const key = `hanlu-goal-celebrated-${today}`;
  const phase = useSyncExternalStore(
    subscribe,
    () => {
      if (showing === key) return "showing";
      if (celebrated === key) return "done";
      try {
        return localStorage.getItem(key) === "1" ? "done" : "new";
      } catch {
        return "new";
      }
    },
    () => "done",
  );
  const goal = goalState(xpToday, dailyGoal);
  const arrived = ready && goal.met && phase === "new";
  useEffect(() => {
    if (!arrived) return;
    try {
      localStorage.setItem(key, "1");
    } catch {
      // Private mode: it may show again after a reload, which is harmless.
    }
    celebrated = key;
    showing = key;
    window.dispatchEvent(new Event(EVENT));
  }, [arrived, key]);
  const onScreen = phase === "showing";
  useEffect(() => {
    if (!onScreen) return;
    const timer = window.setTimeout(() => {
      if (showing === key) showing = undefined;
      window.dispatchEvent(new Event(EVENT));
    }, 5000);
    return () => {
      window.clearTimeout(timer);
      if (showing === key) showing = undefined;
    };
  }, [key, onScreen]);
  if (!(arrived || onScreen)) return null;
  return (
    <div aria-live="polite" className="pop-in fixed inset-x-0 top-3 z-40 mx-auto flex w-fit max-w-[90vw] items-center gap-2 rounded-full bg-hero px-4 py-2 text-sm font-semibold text-white shadow-raised" data-goal-celebration>
      <PartyPopper size={18} aria-hidden /> {goal.extra ? t("goal.extra", { extra: goal.extra }) : t("goal.met")}
    </div>
  );
}
