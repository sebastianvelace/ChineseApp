"use client";

import Link from "next/link";
import { ChevronLeft } from "lucide-react";
import { useT } from "@/lib/i18n";
import { openOffline } from "@/lib/warm-shell";

const CLASS = "pressable -ml-2 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-muted hover:bg-paper-sunken hover:text-ink";

/**
 * The one way back at the top of a page: a bare chevron in a 44px circle.
 * Give `href` for a link (offline taps load the cached page) or `onClick` for an in-page step back.
 */
export function BackLink({ href, onClick, label }: { href?: string; onClick?: () => void; label?: string }) {
  const t = useT();
  const name = label ?? t("lesson.back");
  if (href) {
    return (
      <Link href={href} aria-label={name} className={CLASS} onClick={(event) => openOffline(event, href)}>
        <ChevronLeft size={22} aria-hidden />
      </Link>
    );
  }
  return (
    <button type="button" aria-label={name} className={CLASS} onClick={onClick}>
      <ChevronLeft size={22} aria-hidden />
    </button>
  );
}
