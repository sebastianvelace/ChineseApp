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

// True while the notice is on screen. It lives outside React so a reload cannot show it twice.
let showing = false;

/** A small notice the first time the goal is met each day. Marked as shown at once, so it never returns that day. */
export function GoalCelebration() {
  const t = useT();
  const { ready, xpToday, dailyGoal, today } = useProgress();
  const key = `hanlu-goal-celebrated-${today}`;
  const phase = useSyncExternalStore(
    subscribe,
    () => {
      try {
        return localStorage.getItem(key) === "1" ? (showing ? "showing" : "done") : "new";
      } catch {
        return showing ? "showing" : "new";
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
    showing = true;
    window.dispatchEvent(new Event(EVENT));
  }, [arrived, key]);
  const onScreen = phase === "showing";
  useEffect(() => {
    if (!onScreen) return;
    const timer = window.setTimeout(() => {
      showing = false;
      window.dispatchEvent(new Event(EVENT));
    }, 5000);
    return () => {
      window.clearTimeout(timer);
      showing = false;
    };
  }, [onScreen]);
  if (!(arrived || onScreen)) return null;
  return (
    <div aria-live="polite" className="pop-in fixed inset-x-0 top-3 z-40 mx-auto flex w-fit max-w-[90vw] items-center gap-2 rounded-full bg-hero px-4 py-2 text-sm font-semibold text-white shadow-raised" data-goal-celebration>
      <PartyPopper size={18} aria-hidden /> {goal.extra ? t("goal.extra", { extra: goal.extra }) : t("goal.met")}
    </div>
  );
}
