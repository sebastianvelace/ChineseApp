"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo } from "react";
import { SideRail } from "@/components/SideRail";
import { queueOptions } from "@/lib/practice-options";
import { practiceQueue } from "@/lib/practice-queue";
import { BookOpen, GraduationCap, Layers, User, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useOnline } from "@/lib/online";
import { useProgress } from "@/lib/progress";
import { openOffline, warmAppShell } from "@/lib/warm-shell";

const HIDE = [/^\/lesson\//, /^\/talk\//, /^\/onboarding$/, /^\/practice\/session/, /^\/placement$/, /^\/test\//];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { ready, onboarded, saveError, cards, seenItems, practice } = useProgress();
  const due = useMemo(() => (ready ? practiceQueue(cards, seenItems, new Date(), queueOptions(practice)).length : 0), [ready, cards, seenItems, practice]);
  const online = useOnline();
  const t = useT();
  useEffect(() => {
    if (!ready) return;
    if (!onboarded && path !== "/onboarding" && path !== "/") router.replace("/onboarding");
  }, [ready, onboarded, path, router]);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !navigator.onLine) return;
    void warmAppShell(`${window.location.pathname}${window.location.search}`);
  }, [path]);
  const hide = HIDE.some((re) => re.test(path));
  const wide = path === "/learn" || path === "/practice" || path === "/me" || ["/unit", "/word", "/read", "/pinyin", "/grammar", "/situations"].some((prefix) => path.startsWith(prefix));
  const rail = wide && !hide && !path.startsWith("/me") && !/^\/read\/.+/.test(path);
  return (
    <div className="min-h-full bg-paper text-ink">
      {/* Desktop: nav on the left, a readable centre column, progress on the right (xl). */}
      <div className={wide && !hide ? `min-h-full w-full pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-10 lg:pl-56 ${rail ? "xl:pr-80" : ""}` : "mx-auto min-h-full w-full max-w-[480px]"}>
        <div className={wide && !hide ? "mx-auto w-full max-w-[480px] lg:max-w-[640px]" : ""}>
          {saveError ? <p className="px-5 pt-4 text-base font-semibold text-danger">{t("error.save")}</p> : null}
          {online === false && !hide ? <p className="px-5 pt-4 text-base font-semibold text-muted">{t("offline.banner")}</p> : null}
          {children}
        </div>
      </div>
      {rail ? <SideRail due={due} /> : null}
      {hide ? null : (
        <nav className="material-bar fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-56 lg:pb-0">
          <div className="mx-auto flex max-w-[480px] lg:max-w-none lg:flex-col lg:gap-2 lg:p-4">
            <p className="hidden px-3 pt-2 pb-4 font-[family-name:var(--font-hanzi)] text-3xl font-bold text-primary lg:block" aria-hidden>汉路</p>
            <NavLink href="/learn" label={t("nav.learn")} icon={GraduationCap} active={path.startsWith("/learn") || path.startsWith("/unit")} />
            <NavLink href="/practice" label={t("nav.practice")} icon={Layers} active={["/practice", "/word", "/pinyin", "/grammar", "/situations"].some((prefix) => path.startsWith(prefix))} badge={due} badgeLabel={t("nav.dueBadge", { count: due })} />
            <NavLink href="/read" label={t("nav.read")} icon={BookOpen} active={path.startsWith("/read")} />
            <NavLink href="/me" label={t("nav.me")} icon={User} active={path.startsWith("/me")} />
          </div>
        </nav>
      )}
    </div>
  );
}

function NavLink({ href, label, active, icon: Icon, badge = 0, badgeLabel }: { href: string; label: string; active: boolean; icon: LucideIcon; badge?: number; badgeLabel?: string }) {
  return (
    <Link
      href={href}
      onClick={(event) => openOffline(event, href)}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 pressable ${active ? "text-secondary lg:bg-secondary-soft" : "text-muted"}`}
    >
      <span className="relative">
        <Icon size={22} aria-hidden />
        {badge > 0 ? (
          <span className="absolute -top-2 -right-3 min-w-5 rounded-full bg-secondary px-1.5 text-center text-[11px] leading-5 font-bold text-on-accent lg:hidden" aria-hidden>
            {badge > 99 ? "99+" : badge}
          </span>
        ) : null}
      </span>
      <span>{label}</span>
      {badge > 0 ? (
        <>
          <span className="ml-auto hidden min-w-6 rounded-full bg-secondary px-2 text-center text-xs leading-6 font-bold text-on-accent lg:inline-block" aria-hidden>
            {badge > 99 ? "99+" : badge}
          </span>
          <span className="sr-only">{badgeLabel}</span>
        </>
      ) : null}
    </Link>
  );
}
