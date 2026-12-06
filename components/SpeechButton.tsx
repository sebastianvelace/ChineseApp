"use client";

import { Volume2, VolumeX, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useT } from "@/lib/i18n";
import { hideNotice, readNoticeHidden } from "@/lib/notice-snooze";
import type { Locale } from "@/lib/progress";
import { playMandarin, stopIfPlaying, stopSpeaking, useMandarinAudio, usePlayingAudio, type SpeechPlayback } from "@/lib/speech";

/**
 * Play/stop for one piece of Mandarin. Whether it is sounding comes from the shared
 * playing utterance, so tapping another speaker or character elsewhere resets this one.
 */
function useSpeak(text: string, pronunciation?: string, onPlaybackError?: () => void) {
  const voice = useMandarinAudio(text, pronunciation);
  const playing = usePlayingAudio();
  const [mine, setMine] = useState<SpeechPlayback | null>(null);
  const latest = useRef<SpeechPlayback | null>(null);
  const [failure, setFailure] = useState<{ text: string; offline: boolean } | null>(null);
  const silent = voice === "missing" || voice === "unsupported";
  const speaking = playing !== null && playing === mine;

  // Leaving the screen stops audio this control started, not audio from elsewhere.
  useEffect(() => () => stopIfPlaying(latest.current), []);

  function toggle() {
    if (silent) return;
    if (speaking) {
      stopSpeaking();
      return;
    }
    setFailure(null);
    const onError = () => {
      setFailure({ text, offline: !navigator.onLine });
      onPlaybackError?.();
    };
    latest.current = playMandarin(text, { pronunciation, onError });
    if (!latest.current) onError();
    setMine(latest.current);
  }

  const error = failure?.text === text ? (failure.offline ? "audio.offlineMissing" : "audio.playbackFailed") : undefined;
  return { voice, silent, speaking, toggle, error };
}

export function SpeechButton({
  text,
  pronunciation,
  autoPlay = false,
  large = false,
  locale,
  onPlaybackError,
}: { text: string; pronunciation?: string; autoPlay?: boolean; large?: boolean; locale?: Locale; onPlaybackError?: () => void }) {
  const t = useT(locale);
  const { voice, silent, speaking, toggle, error } = useSpeak(text, pronunciation, onPlaybackError);

  useEffect(() => {
    if (autoPlay && voice === "available") toggle();
    // Play once per text when a voice is ready; toggle() reads the latest state through the closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text, pronunciation, voice]);

  const speak = toggle;
  const label = silent ? t("audio.noVoice") : t(speaking ? "audio.stop" : "audio.play");
  const size = large ? 36 : 18;
  return (
    <>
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
      {error ? <span className="text-sm text-muted" role="status">{t(error)}</span> : null}
    </>
  );
}

/**
 * Mandarin text you can tap to hear. The text itself is the button: no speaker icon needed.
 * While it plays it takes the interactive colour and a soft pulse. With no Chinese voice it renders plain text.
 * `speak` overrides what is read aloud (for example the simplified form under a traditional display).
 */
export function Speakable({ text, speak, pronunciation, className = "", children }: { text: string; speak?: string; pronunciation?: string; className?: string; children?: React.ReactNode }) {
  const t = useT();
  const { silent, speaking, toggle, error } = useSpeak(speak ?? text, pronunciation);
  const content = children ?? text;
  if (silent) return <span className={className} lang="zh-CN">{content}</span>;
  return (
    <button
      type="button"
      lang="zh-CN"
      aria-label={t(speaking ? "audio.stopText" : "audio.playText", { text })}
      aria-pressed={speaking}
      title={error ? t(error) : undefined}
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
export function VoiceNotice({ text = "" }: { text?: string }) {
  const t = useT();
  const voice = useMandarinAudio(text);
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
