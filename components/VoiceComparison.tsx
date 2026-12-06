"use client";

import { useEffect, useState, type MouseEvent } from "react";
import { useT } from "@/lib/i18n";
import { playAudioFile, speakChinese, stopIfPlaying, useChineseVoice, usePlayingAudio, type SpeechPlayback } from "@/lib/speech";

type Sample = { id: string; hanzi: string; pinyin: string; group: string; kokoro?: string };
type Source = "browser" | "kokoro" | "qwen" | "aishell3";
type Selection = { id: string; source: Source; playback: SpeechPlayback };

const GROUPS = ["lesson", "tones", "context", "vocabulary"] as const;
const RECORDINGS = ["kokoro", "qwen", "aishell3"] as const;

export function VoiceComparison({ samples }: { samples: Sample[] }) {
  const t = useT();
  const voice = useChineseVoice();
  const playing = usePlayingAudio();
  const [selection, setSelection] = useState<Selection | null>(null);
  const [failed, setFailed] = useState(false);
  const ownPlayback = selection?.playback;
  const active = playing && playing === ownPlayback ? selection : null;

  useEffect(() => () => stopIfPlaying(ownPlayback ?? null), [ownPlayback]);

  function play(event: MouseEvent<HTMLAnchorElement>, sample: Sample, source: Source, url?: string) {
    if (source !== "browser" && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
    event.preventDefault();
    setFailed(false);
    if (active?.id === sample.id && active.source === source) {
      stopIfPlaying(active.playback);
      return;
    }
    stopIfPlaying(ownPlayback ?? null);
    const options = { rate: 1, onError: () => setFailed(true) };
    const playback = source === "browser"
      ? speakChinese(sample.hanzi, options)
      : url ? playAudioFile(url, options) : null;
    setSelection(playback ? { id: sample.id, source, playback } : null);
  }

  const recordingLink = "flex min-h-11 items-center text-sm font-semibold text-secondary-strong underline decoration-secondary/40 underline-offset-4 hover:decoration-current aria-current:decoration-2";
  return (
    <main className="min-h-screen bg-paper px-5 pb-16 text-ink sm:px-8">
      <div className="mx-auto max-w-4xl pt-10 sm:pt-16">
        <header className="border-b border-line pb-6 sm:pb-8">
          <h1 className="font-[family-name:var(--scroll-serif)] text-4xl tracking-tight sm:text-5xl">{t("voiceTest.title")}</h1>
          <p className="mt-3 max-w-prose leading-relaxed text-muted">{t("voiceTest.intro")}</p>
          <p className="mt-2 max-w-prose text-sm text-muted">{t("voiceTest.pinyin")}</p>
        </header>
        <p role="status" className="sticky top-0 z-10 min-h-12 border-b border-line bg-paper py-3 text-sm font-semibold text-secondary-strong">
          {failed ? t("voiceTest.problem") : active
            ? t("voiceTest.playing", { source: t(`voiceTest.${active.source}`) })
            : voice === "available" ? t("voiceTest.default") : voice === "checking" ? t("voiceTest.checking") : t("voiceTest.missing")}
        </p>
        {GROUPS.map((group) => (
          <section key={group} aria-labelledby={`voice-test-${group}`} className="mt-7 sm:mt-9">
            <h2 id={`voice-test-${group}`} className="mb-3 font-[family-name:var(--scroll-serif)] text-2xl">{t(`voiceTest.group.${group}`)}</h2>
            <ul className="divide-y divide-line border-y border-line">
              {samples.filter((sample) => sample.group === group).map((sample) => (
                <li id={`voice-sample-${sample.id}`} key={sample.id} className="grid min-w-0 items-center gap-x-7 gap-y-1 py-2.5 sm:grid-cols-[minmax(0,1fr)_auto] sm:py-3">
                  <div className="min-w-0">
                    <a href={`#voice-sample-${sample.id}`} aria-current={active?.id === sample.id && active.source === "browser" ? "true" : undefined}
                      aria-label={t("voiceTest.listen", { text: sample.hanzi, source: t("voiceTest.browser") })}
                      className="flex min-h-11 w-fit max-w-full items-center font-[family-name:var(--font-hanzi)] text-xl font-semibold break-words text-secondary-strong underline decoration-secondary/40 underline-offset-4 hover:decoration-current aria-current:decoration-2 sm:text-2xl"
                      onClick={(event) => play(event, sample, "browser")}>
                      <span lang="zh-CN">{sample.hanzi}</span>
                    </a>
                    <span className="text-sm text-muted">{sample.pinyin}</span>
                  </div>
                  <div className="flex flex-wrap gap-x-6 gap-y-0.5 sm:justify-end">
                    {RECORDINGS.map((source) => {
                      const url = source === "kokoro" ? sample.kokoro : `/audio/voice-test/v1/${source}-${sample.id}.mp3`;
                      return url && <a key={source} href={url} className={recordingLink}
                        aria-current={active?.id === sample.id && active.source === source ? "true" : undefined}
                        aria-label={t("voiceTest.listen", { text: sample.hanzi, source: t(`voiceTest.${source}`) })}
                        onClick={(event) => play(event, sample, source, url)}>{t(`voiceTest.${source}`)}</a>;
                    })}
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}
