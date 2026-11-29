"use client";

import { useSyncExternalStore } from "react";

export type VoiceState = "checking" | "available" | "missing" | "unsupported";

export function isChineseVoice(voice: { lang: string }): boolean {
  const lang = voice.lang.toLowerCase().replace("_", "-");
  return lang.startsWith("zh") || lang.startsWith("cmn");
}

/** Best Mandarin voice: mainland first, then any Chinese voice. */
export function pickChineseVoice<T extends { lang: string }>(voices: T[]): T | undefined {
  const chinese = voices.filter(isChineseVoice);
  return chinese.find((voice) => voice.lang.toLowerCase().replace("_", "-") === "zh-cn") ?? chinese[0];
}

function supported(): boolean {
  return typeof window !== "undefined" && "speechSynthesis" in window && "SpeechSynthesisUtterance" in window;
}

let waited = false;

function voiceSnapshot(): VoiceState {
  if (!supported()) return "unsupported";
  const voices = window.speechSynthesis.getVoices();
  if (voices.length === 0) return waited ? "missing" : "checking";
  return pickChineseVoice(voices) ? "available" : "missing";
}

function subscribeVoices(onChange: () => void): () => void {
  if (!supported()) return () => undefined;
  const synth = window.speechSynthesis;
  synth.addEventListener?.("voiceschanged", onChange);
  // Some browsers never fire voiceschanged when they have no voices at all.
  const timer = window.setTimeout(() => {
    waited = true;
    onChange();
  }, 1500);
  return () => {
    synth.removeEventListener?.("voiceschanged", onChange);
    window.clearTimeout(timer);
  };
}

/**
 * Whether this browser can speak Mandarin. Voices load asynchronously, so the
 * answer starts as "checking" and settles after the list arrives or a short wait.
 */
export function useChineseVoice(): VoiceState {
  return useSyncExternalStore(subscribeVoices, voiceSnapshot, () => "checking");
}

/** Speak Mandarin text with a Chinese voice when one exists. Returns the utterance, or null if speech is unavailable. */
export function speakChinese(text: string, rate = 0.82): SpeechSynthesisUtterance | null {
  if (!supported() || !text) return null;
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = "zh-CN";
  utterance.rate = rate;
  const voice = pickChineseVoice(window.speechSynthesis.getVoices());
  if (voice) utterance.voice = voice;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(utterance);
  return utterance;
}
