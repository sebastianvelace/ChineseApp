"use client";

import { LessonSeal } from "@/components/Handscroll";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { AccountPanel } from "@/components/AccountPanel";
import { useAccount } from "@/lib/account";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";
import { BackLink } from "@/components/BackLink";

/** Sign in from the landing or on a new device; once synced, go straight to learning. */
export default function LoginPage() {
  const t = useT();
  const router = useRouter();
  const { email, status } = useAccount();
  const { onboarded } = useProgress();
  useEffect(() => {
    if (email && status === "synced") router.replace(onboarded ? "/app/learn" : "/app/onboarding");
  }, [email, status, onboarded, router]);
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-6 py-8">
      <BackLink href="/" />
      <div className="mt-4"><LessonSeal className="handscroll-brand-seal" /></div>
      <h1 className="mt-4 text-3xl font-bold">{t("login.title")}</h1>
      <p className="mt-2 text-muted">{t("login.body")}</p>
      <div className="mt-6">
        <AccountPanel />
      </div>
      <Link href={onboarded ? "/app/learn" : "/app/onboarding"} className="mt-6 text-center font-semibold text-secondary">
        {t("login.guest")}
      </Link>
    </main>
  );
}
