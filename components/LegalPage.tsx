"use client";

import legal from "@/content/legal.json";
import { SiteFooter, SiteHeader, useSiteLocale } from "@/components/SiteChrome";
import type { Localized } from "@/lib/types";

type Section = { title: Localized; body: { es: string[]; en: string[] } };
const data = legal as { effective: string; contact: string; privacy: Section[]; terms: Section[] };

/** Privacy policy or terms of use, in the visitor's language. */
export function LegalPage({ kind }: { kind: "privacy" | "terms" }) {
  const site = useSiteLocale();
  const { t, locale } = site;
  const sections = data[kind];
  const date = new Date(`${data.effective}T12:00:00`).toLocaleDateString(locale === "es" ? "es" : "en", { day: "numeric", month: "long", year: "numeric" });
  return (
    <div className="min-h-dvh bg-paper text-ink" lang={locale}>
      <SiteHeader {...site} />
      <main className="mx-auto w-full max-w-3xl px-5 py-10">
        <h1 className="text-4xl font-bold">{t(kind === "privacy" ? "legal.privacyTitle" : "legal.termsTitle")}</h1>
        <p className="mt-2 text-muted">{t("legal.effective", { date })}</p>
        <p className="mt-6 rounded-2xl bg-secondary-soft px-5 py-4 text-secondary-strong">{t(kind === "privacy" ? "legal.privacyIntro" : "legal.termsIntro")}</p>
        <nav className="mt-8" aria-label={t("legal.contents")}>
          <ol className="grid list-decimal gap-1 pl-5 text-secondary sm:grid-cols-2">
            {sections.map((section, index) => (
              <li key={index}>
                <a href={`#s${index + 1}`} className="hover:underline">{section.title[locale]}</a>
              </li>
            ))}
          </ol>
        </nav>
        {sections.map((section, index) => (
          <section key={index} id={`s${index + 1}`} className="mt-10 scroll-mt-24">
            <h2 className="text-2xl font-bold">
              {index + 1}. {section.title[locale]}
            </h2>
            {section.body[locale].map((paragraph, row) => (
              <p key={row} className="mt-3 text-lg leading-8">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
        <section className="mt-12 rounded-[var(--radius-card)] bg-surface p-6 shadow-card">
          <h2 className="text-xl font-bold">{t("legal.contactTitle")}</h2>
          <p className="mt-2 text-muted">{t("legal.contactBody")}</p>
          <a href={data.contact} className="lift mt-4 inline-flex min-h-11 items-center rounded-full bg-secondary px-5 font-semibold text-on-accent" rel="noopener">
            {t("legal.contactCta")}
          </a>
        </section>
      </main>
      <SiteFooter t={t} />
    </div>
  );
}
