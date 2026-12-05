"use client";

import { Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { hideNotice, readNoticeHidden } from "@/lib/notice-snooze";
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
  // Hidden for a week once dismissed. The server never renders it: the voice is unknown there.
  const [hidden, setHidden] = useState(() => typeof window !== "undefined" && readNoticeHidden("voice"));
  if (hidden || (voice !== "missing" && voice !== "unsupported")) return null;
  return (
    <div role="note" className="mb-3 flex items-start gap-2 rounded-xl bg-secondary-soft py-2 pr-1 pl-4 text-sm text-secondary-strong">
      <p className="flex-1 py-1">{t("audio.noVoiceNotice")}</p>
      <button type="button" className="pressable flex h-9 w-9 shrink-0 items-center justify-center rounded-lg hover:bg-secondary/10" aria-label={t("audio.hideNotice")}
        onClick={() => { hideNotice("voice"); setHidden(true); }}>
        <X size={16} aria-hidden />
      </button>
    </div>
  );
}
