"use client";

import { useSyncExternalStore } from "react";

export type ThemeChoice = "system" | "light" | "dark";
const KEY = "hanlu-theme";
const listeners = new Set<() => void>();

/** Light unless the learner picked dark or "follow the system" in Me → Appearance. */
export function parseTheme(value: string | null): ThemeChoice {
  return value === "dark" || value === "system" ? value : "light";
}

export function readTheme(): ThemeChoice {
  try {
    return parseTheme(localStorage.getItem(KEY));
  } catch {
    return "light";
  }
}

export function resolveTheme(choice: ThemeChoice, prefersDark: boolean): "light" | "dark" {
  if (choice === "system") return prefersDark ? "dark" : "light";
  return choice;
}

function prefersDark(): boolean {
  return typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches === true;
}

export function applyTheme(choice: ThemeChoice = readTheme()): void {
  document.documentElement.dataset.theme = resolveTheme(choice, prefersDark());
}

export function setTheme(choice: ThemeChoice): void {
  try {
    if (choice === "light") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, choice);
  } catch {
    // Private mode: the choice lasts for this page only.
  }
  applyTheme(choice);
  for (const listener of listeners) listener();
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const media = window.matchMedia?.("(prefers-color-scheme: dark)");
  const onSystem = () => {
    applyTheme();
    listener();
  };
  media?.addEventListener?.("change", onSystem);
  return () => {
    listeners.delete(listener);
    media?.removeEventListener?.("change", onSystem);
  };
}

export function useTheme(): ThemeChoice {
  return useSyncExternalStore(subscribe, readTheme, () => "light");
}

/** Runs before first paint so a dark-mode visit never flashes the light theme. */
export const THEME_BOOT = `(function(){try{var c=localStorage.getItem("${KEY}");var d=c==="dark"||(c==="system"&&window.matchMedia("(prefers-color-scheme: dark)").matches);document.documentElement.dataset.theme=d?"dark":"light";}catch(e){}})();`;
