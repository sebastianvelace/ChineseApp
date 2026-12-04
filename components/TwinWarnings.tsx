"use client";

import { ChevronRight, TriangleAlert } from "lucide-react";
import Link from "next/link";
import { twinsOf } from "@/lib/guides";
import { useT } from "@/lib/i18n";
import { openOffline } from "@/lib/warm-shell";

const HAN_CHAR = /\p{Script=Han}/u;

/**
 * Warns about look-alike characters in a word (人 vs 入 vs 八) and opens the
 * twin-character sheet on the page that shows the exact stroke that differs.
 */
export function TwinWarnings({ hanzi, className = "", onNavigate }: { hanzi: string; className?: string; onNavigate?: () => void }) {
  const t = useT();
  const rows = [...new Set([...hanzi].filter((char) => HAN_CHAR.test(char)))].flatMap((char) => twinsOf(char).map((group) => ({ char, group })));
  if (!rows.length) return null;
  return (
    <section aria-labelledby="twin-warnings-title" className={className}>
      <h3 id="twin-warnings-title" className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-clay">
        <TriangleAlert size={14} aria-hidden /> {t("guides.twinsTitle")}
      </h3>
      <ul className="mt-2 flex flex-col gap-2">
        {rows.map(({ char, group }) => {
          const href = `/app/guides/${group.guide.id}?page=${group.page + 1}`;
          return (
            <li key={`${char}-${group.guide.id}-${group.page}`}>
              <Link
                href={href}
                onClick={(event) => {
                  onNavigate?.();
                  openOffline(event, href);
                }}
                className="pressable flex min-h-12 items-center gap-3 rounded-2xl border border-line bg-surface px-3.5 py-2.5"
              >
                <span className="min-w-0 flex-1">
                  <span className="text-sm text-muted">{t("guides.looksLike", { char })} </span>
                  <span lang="zh-CN" className="font-[family-name:var(--font-hanzi)] text-xl">
                    {group.others.map((other) => other.hanzi).join(" · ")}
                  </span>
                  <span className="block text-sm font-semibold text-secondary-strong">{t("guides.seeDifference")}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-muted" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
