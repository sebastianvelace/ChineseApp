"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import type { Locale } from "@/lib/progress";
import { speakChinese, stopIfPlaying, stopSpeaking, useChineseVoice, usePlayingUtterance } from "@/lib/speech";

/**
 * Play/stop for one piece of Mandarin. Whether it is sounding comes from the shared
 * playing utterance, so tapping another speaker or character elsewhere resets this one.
 */
function useSpeak(text: string) {
  const voice = useChineseVoice();
  const playing = usePlayingUtterance();
  const [mine, setMine] = useState<SpeechSynthesisUtterance | null>(null);
  const silent = voice === "missing" || voice === "unsupported";
  const speaking = playing !== null && playing === mine;

  // Leaving the screen stops audio this control started, not audio from elsewhere.
  const latest = useRef(mine);
  useEffect(() => {
    latest.current = mine;
  }, [mine]);
  useEffect(() => () => stopIfPlaying(latest.current), []);

  function toggle() {
    if (silent) return;
    if (speaking) {
      stopSpeaking();
      return;
    }
    setMine(speakChinese(text));
  }

  return { voice, silent, speaking, toggle };
}

export function SpeechButton({
  text,
  autoPlay = false,
  large = false,
  locale,
}: { text: string; autoPlay?: boolean; large?: boolean; locale?: Locale }) {
  const t = useT(locale);
  const { voice, silent, speaking, toggle } = useSpeak(text);

  useEffect(() => {
    if (autoPlay && voice === "available") toggle();
    // Play once per text when a voice is ready; toggle() reads the latest state through the closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text, voice]);

  const speak = toggle;
  const label = silent ? t("audio.noVoice") : t(speaking ? "audio.stop" : "audio.play");
  const size = large ? 36 : 18;
  return (
    <button
      type="button"
      className={`${large ? "audio-button h-20 w-20 bg-secondary-soft" : "audio-button"} ${silent ? "opacity-40" : ""}`}
      aria-label={label}
      aria-disabled={silent}
      title={label}
      onClick={speak}
    >
      {speaking || silent ? <VolumeX size={size} aria-hidden /> : <Volume2 size={size} aria-hidden />}
    </button>
  );
}

/**
 * Mandarin text you can tap to hear. The text itself is the button: no speaker icon needed.
 * While it plays it takes the interactive colour and a soft pulse. With no Chinese voice it renders plain text.
 * `speak` overrides what is read aloud (for example the simplified form under a traditional display).
 */
export function Speakable({ text, speak, className = "", children }: { text: string; speak?: string; className?: string; children?: React.ReactNode }) {
  const t = useT();
  const { silent, speaking, toggle } = useSpeak(speak ?? text);
  const content = children ?? text;
  if (silent) return <span className={className} lang="zh-CN">{content}</span>;
  return (
    <button
      type="button"
      lang="zh-CN"
      aria-label={t(speaking ? "audio.stopText" : "audio.playText", { text })}
      aria-pressed={speaking}
      data-speaking={speaking || undefined}
      onClick={(event) => {
        // Inside a clickable card or row, hearing a word must not also trigger the card.
        event.stopPropagation();
        toggle();
      }}
      className={`speakable ${className}`}
    >
      {content}
    </button>
  );
}

/** One-line explanation shown at the top of an exercise screen when audio cannot play. */
export function VoiceNotice() {
  const t = useT();
  const voice = useChineseVoice();
  if (voice !== "missing" && voice !== "unsupported") return null;
  return (
    <p role="note" className="mb-3 rounded-xl bg-secondary-soft px-4 py-2 text-sm text-secondary-strong">
      {t("audio.noVoiceNotice")}
    </p>
  );
}
