"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { Speakable } from "@/components/SpeechButton";
import { StrokeReplay } from "@/components/StrokePad";
import { Chip } from "@/components/ui";
import { contourPoints, pageIndex, type Guide, type GuideExample, type GuideItem, type GuidePage } from "@/lib/guides";
import { useT } from "@/lib/i18n";
import type { Locale } from "@/lib/types";

/**
 * A sheet read as a small book: pages sit side by side in a scroll-snap track, so a swipe
 * keeps the finger's momentum and can be caught mid-turn; buttons, dots and arrow keys turn too.
 * The turn itself is drawn in CSS from the scroll position (globals.css, .guide-page).
 */
export function GuideBook({ guide, locale }: { guide: Guide; locale: Locale }) {
  const t = useT();
  const track = useRef<HTMLDivElement>(null);
  const [page, setPage] = useState(0);
  const total = guide.pages.length;

  const goTo = useCallback((index: number, smooth = true) => {
    const host = track.current;
    if (!host) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    host.scrollTo({ left: pageLeft(host, Math.min(total - 1, Math.max(0, index))), behavior: smooth && !reduce ? "smooth" : "instant" });
  }, [total]);

  // Reopen on the page in the URL (?page=2), so a reload or a shared link keeps the place.
  useEffect(() => {
    // The scroll listener picks the page up from the jump.
    goTo(pageIndex(guide, new URLSearchParams(window.location.search).get("page")), false);
  }, [guide, goTo]);

  useEffect(() => {
    const host = track.current;
    if (!host) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        let nearest = 0;
        for (let index = 1; index < host.children.length; index++) {
          if (Math.abs(pageLeft(host, index) - host.scrollLeft) < Math.abs(pageLeft(host, nearest) - host.scrollLeft)) nearest = index;
        }
        setPage(nearest);
      });
    };
    host.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      host.removeEventListener("scroll", onScroll);
    };
  }, []);

  // A turn from far down a long page lands on the top of the next one, below the sticky controls.
  const shown = useRef(page);
  useEffect(() => {
    if (shown.current === page) return;
    shown.current = page;
    const host = track.current;
    if (!host || host.getBoundingClientRect().top >= 0) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    host.scrollIntoView({ block: "start", behavior: reduce ? "instant" : "smooth" });
  }, [page]);

  useEffect(() => {
    const url = new URL(window.location.href);
    if (page === 0) url.searchParams.delete("page");
    else url.searchParams.set("page", String(page + 1));
    window.history.replaceState(window.history.state, "", url);
  }, [page]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key === "ArrowRight") goTo(page + 1);
    else if (event.key === "ArrowLeft") goTo(page - 1);
    else return;
    event.preventDefault();
  };

  return (
    <section aria-roledescription={t("guides.carousel")} aria-label={guide.title[locale]} className="mt-2">
      <nav aria-label={t("guides.pages")} className="guide-controls sticky top-0 z-10 -mx-5 flex items-center justify-between gap-3 px-5 py-2">
        <button type="button" className="pressable flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card disabled:opacity-40" aria-label={t("guides.prev")} disabled={page === 0} onClick={() => goTo(page - 1)}>
          <ChevronLeft size={22} aria-hidden />
        </button>
        <ol className="flex items-center gap-1">
          {guide.pages.map((sheet, index) => (
            <li key={sheet.id}>
              <button
                type="button"
                aria-label={t("guides.goTo", { page: index + 1, title: sheet.title[locale] })}
                aria-current={index === page ? "page" : undefined}
                onClick={() => goTo(index)}
                className="flex h-11 w-7 items-center justify-center"
              >
                <span className={`block h-2 rounded-full transition-all duration-300 ${index === page ? "w-5 bg-secondary" : "w-2 bg-line-strong"}`} />
              </button>
            </li>
          ))}
        </ol>
        <button type="button" className="pressable flex h-11 w-11 items-center justify-center rounded-full bg-surface shadow-card disabled:opacity-40" aria-label={t("guides.next")} disabled={page === total - 1} onClick={() => goTo(page + 1)}>
          <ChevronRight size={22} aria-hidden />
        </button>
      </nav>
      <div
        ref={track}
        tabIndex={0}
        onKeyDown={onKeyDown}
        className="guide-track relative -mx-5 flex scroll-mt-16 gap-5 px-5 py-2 outline-none focus-visible:ring-2 focus-visible:ring-secondary"
      >
        {guide.pages.map((sheet, index) => (
          <div
            key={sheet.id}
            role="group"
            aria-roledescription={t("guides.pageRole")}
            aria-label={t("guides.pageOf", { page: index + 1, total, title: sheet.title[locale] })}
            aria-hidden={index !== page || undefined}
            inert={index !== page || undefined}
            className="guide-page"
          >
            <PageSheet sheet={sheet} locale={locale} number={index + 1} total={total} />
          </div>
        ))}
      </div>
    </section>
  );
}

/** Scroll offset that shows page `index`: its distance from the first page (the track is positioned). */
function pageLeft(host: HTMLElement, index: number): number {
  const first = host.children[0] as HTMLElement | undefined;
  const target = host.children[index] as HTMLElement | undefined;
  return first && target ? target.offsetLeft - first.offsetLeft : 0;
}

function PageSheet({ sheet, locale, number, total }: { sheet: GuidePage; locale: Locale; number: number; total: number }) {
  const t = useT();
  return (
    <article className="guide-sheet rounded-[var(--radius-card)] bg-surface p-5 shadow-card">
      <p className="text-xs font-bold uppercase tracking-wide text-muted">{t("guides.pageCount", { page: number, total })}</p>
      <h2 className="mt-1 text-xl font-bold leading-tight">{sheet.title[locale]}</h2>
      {sheet.intro ? <p className="mt-2 text-muted">{sheet.intro[locale]}</p> : null}
      {sheet.layout === "compare" ? (
        <ul className={`mt-4 grid gap-2 ${sheet.items.length === 2 ? "grid-cols-2" : sheet.items.length === 3 ? "grid-cols-3" : "grid-cols-2 sm:grid-cols-4"}`}>
          {sheet.items.map((item) => <TwinTile key={item.id} item={item} locale={locale} />)}
        </ul>
      ) : sheet.layout === "grid" ? (
        <ul className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
          {sheet.items.map((item) => (
            <li key={item.id} className="rounded-2xl bg-paper-sunken p-3">
              <p className="text-2xl font-bold">{item.label}</p>
              {item.body ? <p className="text-sm text-muted">{item.body[locale]}</p> : null}
              <div className="mt-2 flex flex-wrap gap-1.5">
                {item.examples.map((example) => <ExampleChip key={example.hanzi} example={example} locale={locale} />)}
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <ul className="mt-4 flex flex-col divide-y divide-line">
          {sheet.items.map((item) => <ItemRow key={item.id} item={item} locale={locale} />)}
        </ul>
      )}
      {sheet.tip ? (
        <p className="mt-4 rounded-2xl bg-secondary-soft p-3 text-sm leading-relaxed text-secondary-strong">
          {sheet.layout === "compare" ? <strong className="block font-bold">{t("guides.trick")}</strong> : null}
          {sheet.tip[locale]}
        </p>
      ) : null}
    </article>
  );
}

function ItemRow({ item, locale }: { item: GuideItem; locale: Locale }) {
  const t = useT();
  return (
    <li className="py-4 first:pt-0 last:pb-0">
      <div className="flex items-center gap-3">
        <span className="min-w-12 text-2xl font-bold text-secondary-strong">
          {item.say ? <Speakable text={item.say}>{item.label}</Speakable> : item.label}
        </span>
        {item.contour ? <ToneContour contour={item.contour} /> : null}
        <div className="min-w-0 flex-1">
          {item.title ? <h3 className="font-bold leading-snug">{item.title[locale]}</h3> : null}
          {item.tricky ? <Chip tone="warm">★ {t("guides.tricky")}</Chip> : null}
        </div>
      </div>
      {item.body ? <p className="mt-2 leading-relaxed">{item.body[locale]}</p> : null}
      {item.strokes ? (
        <div className="mt-3 flex">
          <StrokeReplay char={item.strokes} size={140} />
        </div>
      ) : null}
      <div className="mt-3 flex flex-wrap gap-2">
        {item.examples.map((example) => <ExampleChip key={`${example.hanzi}-${example.label ?? ""}`} example={example} locale={locale} />)}
      </div>
    </li>
  );
}

/** One look-alike: the character large enough to see the stroke that differs, and that difference spelled out. */
function TwinTile({ item, locale }: { item: GuideItem; locale: Locale }) {
  const example = item.examples[0];
  return (
    <li className="flex flex-col items-center rounded-2xl bg-paper-sunken px-2 py-3 text-center">
      <Speakable text={item.say ?? item.label} pronunciation={example?.pinyin} className="font-[family-name:var(--font-hanzi)] text-6xl leading-tight" />
      {example ? <p className="mt-1 font-semibold">{example.pinyin}</p> : null}
      {example?.gloss ? <p className="text-sm text-muted">{example.gloss[locale]}</p> : null}
      {item.body ? <p className="mt-2 text-sm leading-snug">{item.body[locale]}</p> : null}
    </li>
  );
}

/** A tappable example: the hanzi is read aloud, so tone changes come out as spoken. */
function ExampleChip({ example, locale }: { example: GuideExample; locale: Locale }) {
  return (
    <Speakable text={example.hanzi} pronunciation={example.pinyin} className="guide-chip">
      {example.label ? <span className="guide-chip-label">{example.label}</span> : null}
      <span className="font-[family-name:var(--font-hanzi)] text-xl leading-none">{example.hanzi}</span>
      <span className="text-sm">
        {example.pinyin}
        {example.spoken ? <span className="text-secondary-strong"> → {example.spoken}</span> : null}
      </span>
      {example.gloss ? <span className="text-sm text-muted">{example.gloss[locale]}</span> : null}
    </Speakable>
  );
}

/** Chao tone letter drawn as a line on five pitch levels: 5 is the top. */
function ToneContour({ contour }: { contour: number[] }) {
  const size = 36;
  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden className="shrink-0 text-secondary">
      {[1, 2, 3, 4, 5].map((level) => {
        const y = 4 + ((5 - level) / 4) * (size - 8);
        return <line key={level} x1="2" x2={size - 2} y1={y} y2={y} stroke="var(--color-line)" strokeWidth="1" />;
      })}
      <polyline points={contourPoints(contour, size, size)} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
