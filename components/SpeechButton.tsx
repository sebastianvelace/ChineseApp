"use client";

import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { useT } from "@/lib/i18n";

export function SpeechButton({ text, autoPlay = false, large = false }: { text: string; autoPlay?: boolean; large?: boolean }) {
  const t = useT();
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => () => window.speechSynthesis?.cancel(), []);
  useEffect(() => {
    if (autoPlay) speak();
    // Play once per text; speak() reads the latest state through the closure.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoPlay, text]);

  function speak() {
    if (!("speechSynthesis" in window) || !("SpeechSynthesisUtterance" in window) || !text) return;
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "zh-CN";
    utterance.rate = 0.82;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button
      type="button"
      className={large ? "audio-button h-20 w-20 bg-secondary-soft" : "audio-button"}
      aria-label={t(speaking ? "audio.stop" : "audio.play")}
      title={t(speaking ? "audio.stop" : "audio.play")}
      onClick={speak}
    >
      {speaking ? <VolumeX size={large ? 36 : 18} aria-hidden /> : <Volume2 size={large ? 36 : 18} aria-hidden />}
    </button>
  );
}
