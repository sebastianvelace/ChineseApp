"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { translate } from "@/lib/i18n";
import { useProgress, type Locale } from "@/lib/progress";

export default function Onboarding() {
  const { completeOnboarding, locale, onboarded, ready } = useProgress();
  const router = useRouter();
  const [language, setLanguage] = useState<Locale>(locale);
  const [pinyin, setPinyin] = useState(true);
  // Labels follow the language picked on this screen, before it is saved.
  const t = (key: string) => translate(language, key);
  useEffect(() => {
    if (ready && onboarded) router.replace("/learn");
  }, [ready, onboarded, router]);

  return (
    <main className="flex min-h-full flex-col px-6 py-16">
      <p className="font-[family-name:var(--font-hanzi)] text-5xl">汉路</p>
      <p className="mt-3 text-lg">{t("app.tagline")}</p>
      <p className="mt-10 text-sm font-semibold text-muted">{t("onboarding.language")}</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Pick on={language === "en"} onClick={() => setLanguage("en")} label="English" />
        <Pick on={language === "es"} onClick={() => setLanguage("es")} label="Español" />
      </div>
      <p className="mt-8 text-sm font-semibold text-muted">{t("onboarding.pinyin")}</p>
      <p className="mt-1 text-lg text-muted">nǐ hǎo</p>
      <div className="mt-2 grid grid-cols-2 gap-2">
        <Pick on={pinyin} onClick={() => setPinyin(true)} label={t("onboarding.shown")} />
        <Pick on={!pinyin} onClick={() => setPinyin(false)} label={t("onboarding.hidden")} />
      </div>
      <button
        className="btn-primary mt-auto"
        onClick={() => completeOnboarding(language, pinyin)}
      >
        {t("onboarding.start")}
      </button>
    </main>
  );
}

function Pick({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button className={`min-h-12 rounded-xl border font-semibold ${on ? "border-secondary bg-secondary-soft text-secondary-strong" : "border-line bg-surface/60"}`} onClick={onClick}>
      {label}
    </button>
  );
}
