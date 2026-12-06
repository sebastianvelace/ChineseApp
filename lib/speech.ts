"use client";

import { useSyncExternalStore } from "react";
import { mandarinClip } from "./mandarin-clips";

export type VoiceState = "checking" | "available" | "missing" | "unsupported";

function voiceLanguage(voice: { lang: string }): string {
  return voice.lang.toLowerCase().replaceAll("_", "-");
}

export function isChineseVoice(voice: { lang: string }): boolean {
  const lang = voiceLanguage(voice);
  return /^cmn(?:-|$)/.test(lang) || /^zh(?:-han[st])?(?:-(?:cn|sg|tw))?(?:-x-.+)?$/.test(lang);
}

/** Prefer mainland Mandarin, then another Mandarin locale. */
export function pickChineseVoice<T extends { lang: string }>(voices: T[]): T | undefined {
  const chinese = voices.filter(isChineseVoice);
  return chinese.find((voice) => voiceLanguage(voice).split("-").includes("cn")) ?? chinese[0];
}

function supported(): boolean {
  return typeof window !== "undefined" && !!window.speechSynthesis && typeof window.SpeechSynthesisUtterance === "function";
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

/** Availability for a specific prompt, including pre-generated course clips. */
export function useMandarinAudio(text: string, pronunciation?: string): VoiceState {
  const hasClip = !!mandarinClip(text, pronunciation);
  return useSyncExternalStore(
    hasClip ? subscribeBundledAudio : subscribeVoices,
    hasClip ? bundledAudioSnapshot : voiceSnapshot,
    hasClip ? bundledAudioSnapshot : () => "checking",
  );
}

let browserVoicesPrimed = false;

function subscribeBundledAudio() {
  if (!browserVoicesPrimed && supported()) {
    // Some browsers populate the list asynchronously after the first lookup.
    browserVoicesPrimed = true;
    window.speechSynthesis.getVoices();
  }
  return () => undefined;
}
const bundledAudioSnapshot = (): VoiceState => "available";

export type SpeechPlayback = SpeechSynthesisUtterance | HTMLAudioElement;
type PlaybackOptions = {
  rate?: number;
  pronunciation?: string;
  onEnd?: () => void;
  onError?: () => void;
  onCancel?: () => void;
};

let playing: SpeechPlayback | null = null;
let cancelActive: (() => void) | undefined;
const listeners = new Set<() => void>();

function setPlaying(next: SpeechPlayback | null) {
  if (playing === next) return;
  playing = next;
  listeners.forEach((listener) => listener());
}

function subscribePlaying(onChange: () => void): () => void {
  listeners.add(onChange);
  return () => listeners.delete(onChange);
}

/** The clip or utterance that is sounding now, or null. */
export function currentPlayback(): SpeechPlayback | null {
  return playing;
}

export function usePlayingAudio(): SpeechPlayback | null {
  return useSyncExternalStore(subscribePlaying, currentPlayback, () => null);
}

/** Stop whatever is sounding. */
export function stopSpeaking() {
  const previous = playing;
  const onCancel = cancelActive;
  cancelActive = undefined;
  setPlaying(null);
  if (previous && "pause" in previous) previous.pause();
  if (supported()) window.speechSynthesis.cancel();
  onCancel?.();
}

/** A closing screen must not cut audio started elsewhere. */
export function stopIfPlaying(playback: SpeechPlayback | null) {
  if (playback && playing === playback) stopSpeaking();
}

function finishPlayback(playback: SpeechPlayback, callback?: () => void) {
  if (playing !== playback) return;
  cancelActive = undefined;
  setPlaying(null);
  callback?.();
}

function startPlayback(playback: SpeechPlayback, options: PlaybackOptions) {
  stopSpeaking();
  cancelActive = options.onCancel;
  setPlaying(playback);
}

export function playMandarin(text: string, options: PlaybackOptions = {}): SpeechPlayback | null {
  if (!text.trim()) return null;
  const voices = supported() ? window.speechSynthesis.getVoices() : [];
  const voice = pickChineseVoice(voices.filter((entry) => window.navigator?.onLine !== false || entry.localService));
  if (voice) return speakWithVoice(text, voice, options);
  const src = mandarinClip(text, options.pronunciation);
  return src ? playAudioFile(src, options) : null;
}

export function playAudioFile(src: string, options: PlaybackOptions = {}): HTMLAudioElement {
  const audio = new Audio(src);
  audio.playbackRate = options.rate ?? 1;
  const fail = () => finishPlayback(audio, options.onError);
  audio.addEventListener("error", fail, { once: true });
  audio.addEventListener("ended", () => finishPlayback(audio, options.onEnd), { once: true });
  startPlayback(audio, options);
  void audio.play().catch(fail);
  return audio;
}

/** Speak Mandarin text with a Chinese voice when one exists. Returns the utterance, or null if speech is unavailable. */
export function speakChinese(text: string, options: PlaybackOptions = {}): SpeechSynthesisUtterance | null {
  if (!supported() || !text.trim()) return null;
  const voice = pickChineseVoice(window.speechSynthesis.getVoices());
  return voice ? speakWithVoice(text, voice, options) : null;
}

function speakWithVoice(text: string, voice: SpeechSynthesisVoice, options: PlaybackOptions): SpeechSynthesisUtterance {
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.lang = voice.lang;
  utterance.rate = options.rate ?? 0.82;
  utterance.voice = voice;
  const fail = () => finishPlayback(utterance, options.onError);
  utterance.addEventListener("end", () => finishPlayback(utterance, options.onEnd), { once: true });
  utterance.addEventListener("error", fail, { once: true });
  startPlayback(utterance, options);
  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    fail();
  }
  return utterance;
}
