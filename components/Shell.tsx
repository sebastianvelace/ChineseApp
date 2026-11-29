"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";
import { GraduationCap, Layers, User, type LucideIcon } from "lucide-react";
import { useT } from "@/lib/i18n";
import { useOnline } from "@/lib/online";
import { useProgress } from "@/lib/progress";
import { openOffline, warmAppShell } from "@/lib/warm-shell";

const HIDE = [/^\/lesson\//, /^\/talk\//, /^\/onboarding$/, /^\/practice\/session/];

export function Shell({ children }: { children: React.ReactNode }) {
  const path = usePathname();
  const router = useRouter();
  const { ready, onboarded, saveError } = useProgress();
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
  const wide = path === "/learn" || path === "/practice" || path === "/me" || path.startsWith("/unit") || path.startsWith("/word");
  return (
    <div className="min-h-full bg-paper text-ink">
      <div className={wide && !hide ? "mx-auto min-h-full w-full max-w-[480px] pb-[calc(6rem+env(safe-area-inset-bottom))] lg:max-w-none lg:pl-56" : "mx-auto min-h-full w-full max-w-[480px]"}>
        {saveError ? <p className="px-5 pt-4 text-base font-semibold text-danger">{t("error.save")}</p> : null}
        {online === false && !hide ? <p className="px-5 pt-4 text-base font-semibold text-muted">{t("offline.banner")}</p> : null}
        {children}
      </div>
      {hide ? null : (
        <nav className="material-bar fixed inset-x-0 bottom-0 z-20 pb-[env(safe-area-inset-bottom)] lg:inset-y-0 lg:right-auto lg:w-56 lg:pb-0">
          <div className="mx-auto flex max-w-[480px] lg:max-w-none lg:flex-col lg:gap-2 lg:p-4">
            <NavLink href="/learn" label={t("nav.learn")} icon={GraduationCap} active={path.startsWith("/learn") || path.startsWith("/unit")} />
            <NavLink href="/practice" label={t("nav.practice")} icon={Layers} active={path.startsWith("/practice") || path.startsWith("/word")} />
            <NavLink href="/me" label={t("nav.me")} icon={User} active={path.startsWith("/me")} />
          </div>
        </nav>
      )}
    </div>
  );
}

function NavLink({ href, label, active, icon: Icon }: { href: string; label: string; active: boolean; icon: LucideIcon }) {
  return (
    <Link href={href} onClick={(event) => openOffline(event, href)} className={`flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-sm font-semibold lg:flex-row lg:justify-start lg:gap-3 lg:rounded-xl lg:px-3 pressable ${active ? "text-secondary" : "text-muted"}`}>
      <Icon size={22} aria-hidden />
      {label}
    </Link>
  );
}
