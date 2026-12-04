"use client";

import { CirclePlay, ExternalLink } from "lucide-react";
import Link from "next/link";
import { SpeechButton } from "./SpeechButton";
import { TokenLine } from "./TokenLine";
import { getSentence } from "@/lib/content";
import { getGrammarPoint, videoFor, videoUrl, type GrammarPoint as Point, type GrammarVideo } from "@/lib/grammar";
import { useT } from "@/lib/i18n";
import { useOnline } from "@/lib/online";
import { useProgress } from "@/lib/progress";

export function GrammarPoint({ point }: { point: Point }) {
  const { locale, pinyinMode, track } = useProgress();
  const t = useT();
  const lesson = point.taughtIn?.[track] ?? point.taughtIn?.hsk;
  const video = videoFor(point.id);
  // The video lives on YouTube: offline the link would only lead to an error page.
  const online = useOnline();
  return (
    <main className="px-5 py-6">
      <Link href={`/app/grammar?level=${point.level}`} className="btn-ghost inline-flex">{t("lesson.back")}</Link>
      <h1 className="mt-3 text-3xl font-bold">{point.title?.[locale]}</h1>
      <p className="mt-3 leading-7">{point.explanation?.[locale]}</p>
      <p className="mt-3 rounded-xl bg-secondary-soft p-3 text-secondary-strong">{point.patterns?.join(" · ")}</p>
      <h2 className="mt-6 text-lg font-semibold">{t("grammar.examples")}</h2>
      <ul className="mt-2 space-y-3">
        {point.examples?.map((id) => {
          const sentence = getSentence(id);
          return sentence ? <li key={id} className="flex gap-3 rounded-xl bg-surface p-3 shadow-card">
            <SpeechButton text={sentence.hanzi} />
            <div>
              <TokenLine tokens={sentence.tokens} />
              {pinyinMode !== "never" ? <p className="text-sm text-muted">{sentence.pinyin}</p> : null}
              <p className="mt-1 text-muted">{sentence.translation[locale]}</p>
            </div>
          </li> : null;
        })}
      </ul>
      {point.commonErrors?.map((error) => <p key={error.en} className="mt-5 rounded-xl bg-surface p-4">{error[locale]}</p>)}
      {point.aspectPairs?.length ? (
        <section aria-labelledby="aspect-pairs" className="mt-6">
          <h2 id="aspect-pairs" className="text-lg font-semibold">{t("grammar.aspectPairs")}</h2>
          <p className="mt-2 text-sm text-muted">{t("grammar.aspectPairsNote")}</p>
          <ol className="mt-3 grid gap-3">
            {point.aspectPairs.map(({ completed, change }) => (
              <li key={completed} className="grid gap-3 rounded-xl bg-surface p-3 sm:grid-cols-2">
                {([['grammar.completed', completed], ['grammar.change', change]] as const).map(([label, id]) => {
                  const sentence = getSentence(id);
                  return sentence ? <div key={id}>
                    <p className="text-sm font-semibold text-muted">{t(label)}</p>
                    <div className="flex items-center gap-2"><TokenLine tokens={sentence.tokens} /><SpeechButton text={sentence.hanzi} /></div>
                    {pinyinMode !== "never" ? <p className="text-sm text-muted">{sentence.pinyin}</p> : null}
                    <p className="mt-1 text-sm">{sentence.translation[locale]}</p>
                  </div> : null;
                })}
              </li>
            ))}
          </ol>
        </section>
      ) : null}
      {video && online ? <VideoLink video={video} /> : null}
      <ul className="mt-4 flex flex-wrap gap-2">
        {point.contrastWith?.map((id) => <li key={id}>
          <Link className="btn-ghost inline-flex" href={`/app/grammar/${id}`}>{getGrammarPoint(id)?.title?.[locale]}</Link>
        </li>)}
      </ul>
      {lesson ? <Link href={`/app/lesson/${lesson}`} className="btn-primary mt-5 inline-flex">{t("grammar.practice", { count: point.exercises?.length ?? 0 })}</Link> : null}
    </main>
  );
}

function VideoLink({ video }: { video: GrammarVideo }) {
  const t = useT();
  return (
    <section aria-labelledby="grammar-video" className="mt-6">
      <h2 id="grammar-video" className="text-lg font-semibold">{t("grammar.video")}</h2>
      <a href={videoUrl(video)} target="_blank" rel="noopener noreferrer" className="pressable mt-2 flex items-center gap-3 rounded-xl bg-surface p-3 shadow-card">
        <CirclePlay size={36} className="shrink-0 text-secondary" aria-hidden />
        <span className="min-w-0 flex-1">
          <span className="line-clamp-2 font-semibold leading-snug">{video.title}</span>
          <span className="mt-0.5 block text-sm text-muted">
            {video.channel} · {t(`grammar.videoLang.${video.lang}`)}
          </span>
        </span>
        <ExternalLink size={18} className="shrink-0 text-muted" aria-hidden />
        <span className="sr-only">({t("grammar.videoOpens")})</span>
      </a>
    </section>
  );
}
