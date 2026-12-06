"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { GoalCelebration } from "@/components/GoalCelebration";
import { LessonSeal } from "@/components/Handscroll";
import { SideRail } from "@/components/SideRail";
import { useAccount } from "@/lib/account";
import { BookOpen, GraduationCap, Layers, LogIn, Puzzle, User, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useOnline } from "@/lib/online";
import { useProgress } from "@/lib/progress";
import { openOffline, warmAppShell } from "@/lib/warm-shell";

/** Full-screen pages without the tab bar: the landing, sign-in, onboarding and anything with its own exit. */
const HIDE = [/^\/$/, /^\/app\/login$/, /^\/app\/lesson\//, /^\/app\/talk\//, /^\/app\/onboarding$/, /^\/app\/practice\/(session|characters)/, /^\/app\/placement$/, /^\/app\/test\//, /^\/app\/exam\//, /^\/app\/oral\//];

export function Shell({ children }: { children: React.ReactNode }) {
  const account = useAccount();
  const path = usePathname();
  const router = useRouter();
  const { ready, onboarded, saveError, reviewSchedule: { due } } = useProgress();
  const online = useOnline();
  const t = useT();
  useEffect(() => {
    if (!ready) return;
    // Inside the app, new learners start with onboarding. The landing and sign-in stay open to everyone.
    if (!onboarded && path.startsWith("/app") && path !== "/app/onboarding" && path !== "/app/login") router.replace("/app/onboarding");
  }, [ready, onboarded, path, router]);
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !navigator.onLine || !(path === "/app" || path.startsWith("/app/"))) return;
    void warmAppShell(`${window.location.pathname}${window.location.search}`);
  }, [path]);
  const hide = HIDE.some((re) => re.test(path));
  const progressPage = path.startsWith("/app/progress/");
  const wide = progressPage || path === "/app/learn" || path === "/app/practice" || path === "/app/me" || ["/app/unit", "/app/word", "/app/read", "/app/pinyin", "/app/grammar", "/app/guides", "/app/situations"].some((prefix) => path.startsWith(prefix));
  const rail = wide && !hide && !progressPage && !/^\/app\/read\/.+/.test(path);
  // Public pages (landing, privacy, terms) have their own full-width layout.
  if (path === "/" || path === "/privacy" || path === "/terms" || path === "/prueba") return <>{children}</>;
  return (
    <div className="min-h-full bg-paper text-ink">
      <a href="#content" className="sr-only z-50 rounded-xl bg-button px-4 py-3 font-semibold text-on-button focus:not-sr-only focus:fixed focus:top-3 focus:left-3">{t("a11y.skip")}</a>
      {/* Desktop: nav on the left, a readable centre column, progress on the right (xl). */}
      <div className={wide && !hide ? `min-h-full w-full pb-[calc(6rem+env(safe-area-inset-bottom))] short:pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-10 lg:pl-56 xl:pr-80` : "mx-auto min-h-full w-full max-w-[480px] md:max-w-[700px] lg:max-w-[780px]"}>
        <div id="content" tabIndex={-1} className={wide && !hide ? "mx-auto w-full max-w-[480px] md:max-w-[680px] lg:max-w-[760px] outline-none" : "outline-none"}>
          {hide ? null : <GoalCelebration />}
          {saveError ? <p className="px-5 pt-4 text-base font-semibold text-danger">{t("error.save")}</p> : null}
          {online === false && !hide ? <p className="px-5 pt-4 text-base font-semibold text-muted">{t("offline.banner")}</p> : null}
          {children}
        </div>
      </div>
      {rail && path !== "/app/learn" ? <SideRail /> : null}
      {hide ? null : (
        <nav className="material-bar fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-56 lg:pb-0">
          <div className="mx-auto flex max-w-[480px] short:max-w-[640px] lg:max-w-none lg:flex-col lg:gap-2 lg:p-4">
            <div className="hidden items-center gap-3 px-3 pt-2 pb-4 text-xl font-bold text-on-hero lg:flex" aria-hidden><LessonSeal /> Hanlu</div>
            <NavLink href="/app/learn" label={t("nav.learn")} icon={GraduationCap} active={progressPage || path.startsWith("/app/learn") || path.startsWith("/app/unit")} />
            <NavLink href="/app/practice" label={t("nav.practice")} icon={Layers} active={["/app/practice", "/app/word"].some((prefix) => path.startsWith(prefix))} badge={due} badgeLabel={t("nav.dueBadge", { count: due })} />
            <NavLink href="/app/grammar" label={t("nav.grammar")} icon={Puzzle} active={["/app/grammar", "/app/guides", "/app/pinyin"].some((prefix) => path.startsWith(prefix))} />
            <NavLink href="/app/read" label={t("nav.read")} icon={BookOpen} active={["/app/read", "/app/situations"].some((prefix) => path.startsWith(prefix))} />
            <NavLink href="/app/me" label={t("nav.me")} icon={User} active={path.startsWith("/app/me")} />
            {account.status === "guest" ? (
              <Link href="/app/login" className="pressable mt-4 hidden min-h-12 items-center justify-center gap-2 rounded-xl bg-button px-3 text-sm font-semibold text-on-button lg:flex">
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
      className="app-nav-link pressable flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold short:min-h-12 short:flex-row short:gap-2 lg:flex-none lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3"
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
