"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { GoalCelebration } from "@/components/GoalCelebration";
import { SideRail } from "@/components/SideRail";
import { useAccount } from "@/lib/account";
import { queueOptions } from "@/lib/practice-options";
import { nextReviewAt, practiceQueue } from "@/lib/practice-queue";
import { BookOpen, GraduationCap, Layers, LogIn, User, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useOnline } from "@/lib/online";
import { useProgress } from "@/lib/progress";
import { openOffline, warmAppShell } from "@/lib/warm-shell";

/** Full-screen pages without the tab bar: the landing, sign-in, onboarding and anything with its own exit. */
const HIDE = [/^\/$/, /^\/app\/login$/, /^\/app\/lesson\//, /^\/app\/talk\//, /^\/app\/onboarding$/, /^\/app\/practice\/session/, /^\/app\/placement$/, /^\/app\/test\//, /^\/app\/exam\//];

export function Shell({ children }: { children: React.ReactNode }) {
  const account = useAccount();
  const path = usePathname();
  const router = useRouter();
  const { ready, onboarded, saveError, cards, seenItems, practice } = useProgress();
  const [now] = useState(() => Date.now());
  const due = useMemo(() => (ready ? practiceQueue(cards, seenItems, new Date(), queueOptions(practice)).length : 0), [ready, cards, seenItems, practice]);
  const nextAt = useMemo(() => (ready ? nextReviewAt(cards, seenItems, new Date(), queueOptions(practice)) : null), [ready, cards, seenItems, practice]);
  const online = useOnline();
  const t = useT();
  useEffect(() => {
    if (!ready) return;
    // Inside the app, new learners start with onboarding. The landing and sign-in stay open to everyone.
    if (!onboarded && path.startsWith("/app") && path !== "/app/onboarding" && path !== "/app/login") router.replace("/app/onboarding");
  }, [ready, onboarded, path, router]);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !navigator.onLine) return;
    void warmAppShell(`${window.location.pathname}${window.location.search}`);
  }, [path]);
  const hide = HIDE.some((re) => re.test(path));
  const wide = path === "/app/learn" || path === "/app/practice" || path === "/app/me" || ["/app/unit", "/app/word", "/app/read", "/app/pinyin", "/app/grammar", "/app/situations"].some((prefix) => path.startsWith(prefix));
  const rail = wide && !hide && !path.startsWith("/app/me") && !/^\/app\/read\/.+/.test(path);
  // Public pages (landing, privacy, terms) have their own full-width layout.
  if (path === "/" || path === "/privacy" || path === "/terms") return <>{children}</>;
  return (
    <div className="min-h-full bg-paper text-ink">
      {/* Desktop: nav on the left, a readable centre column, progress on the right (xl). */}
      <div className={wide && !hide ? `min-h-full w-full pb-[calc(6rem+env(safe-area-inset-bottom))] lg:pb-10 lg:pl-56 ${rail ? "xl:pr-80" : ""}` : "mx-auto min-h-full w-full max-w-[480px]"}>
        <div className={wide && !hide ? "mx-auto w-full max-w-[480px] lg:max-w-[640px]" : ""}>
          {hide ? null : <GoalCelebration />}
          {saveError ? <p className="px-5 pt-4 text-base font-semibold text-danger">{t("error.save")}</p> : null}
          {online === false && !hide ? <p className="px-5 pt-4 text-base font-semibold text-muted">{t("offline.banner")}</p> : null}
          {children}
        </div>
      </div>
      {rail ? <SideRail due={due} nextAt={nextAt} now={now} hasWords={seenItems.length > 0} /> : null}
      {hide ? null : (
        <nav className="material-bar fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-56 lg:pb-0">
          <div className="mx-auto flex max-w-[480px] lg:max-w-none lg:flex-col lg:gap-2 lg:p-4">
            <p className="hidden px-3 pt-2 pb-4 font-[family-name:var(--font-hanzi)] text-3xl font-bold text-primary lg:block" aria-hidden>汉路</p>
            <NavLink href="/app/learn" label={t("nav.learn")} icon={GraduationCap} active={path.startsWith("/app/learn") || path.startsWith("/app/unit")} />
            <NavLink href="/app/practice" label={t("nav.practice")} icon={Layers} active={["/app/practice", "/app/word", "/app/pinyin", "/app/grammar", "/app/situations"].some((prefix) => path.startsWith(prefix))} badge={due} badgeLabel={t("nav.dueBadge", { count: due })} />
            <NavLink href="/app/read" label={t("nav.read")} icon={BookOpen} active={path.startsWith("/app/read")} />
            <NavLink href="/app/me" label={t("nav.me")} icon={User} active={path.startsWith("/app/me")} />
            {account.status === "guest" ? (
              <Link href="/app/login" className="pressable mt-4 hidden min-h-12 items-center justify-center gap-2 rounded-xl bg-secondary px-3 text-sm font-semibold text-on-accent lg:flex">
                <LogIn size={18} aria-hidden /> {t("login.cta")}
              </Link>
            ) : null}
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
