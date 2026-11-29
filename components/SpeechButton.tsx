"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";
import { speakChinese, useChineseVoice } from "@/lib/speech";

export function SpeechButton({ text, autoPlay = false, large = false }: { text: string; autoPlay?: boolean; large?: boolean }) {
  const t = useT();
  const voice = useChineseVoice();
  const [speaking, setSpeaking] = useState(false);
  const silent = voice === "missing" || voice === "unsupported";

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => {
    if (autoPlay && voice === "available") speak();
    // Play once per text when a voice is ready; speak() reads the latest state through the closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text, voice]);

  function speak() {
    if (silent) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = speakChinese(text);
    if (!utterance) return;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    setSpeaking(true);
  }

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
