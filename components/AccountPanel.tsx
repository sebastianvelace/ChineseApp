"use client";

import { Cloud, CloudOff, LogOut, Mail, RefreshCw } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useAccount } from "@/lib/account";
import { useT } from "@/lib/i18n";
import { useProgress } from "@/lib/progress";

/** Sign in to sync (email link or Google), or see sync status and sign out. Guests lose nothing. */
export function AccountPanel() {
  const t = useT();
  const { locale } = useProgress();
  const { status, email, lastSynced, sendEmailLink, signInWithGoogle, signOut, syncNow, deleteAccount } = useAccount();
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  if (status === "off") return null;

  if (email) {
    const when = lastSynced ? new Date(lastSynced).toLocaleTimeString(locale === "es" ? "es" : "en", { hour: "numeric", minute: "2-digit" }) : "";
    return (
      <div className="rounded-2xl bg-surface p-4">
        <p className="flex items-center gap-2 font-semibold">
          {status === "error" ? <CloudOff size={18} className="text-danger" aria-hidden /> : <Cloud size={18} className="text-success" aria-hidden />}
          {email}
        </p>
        <p className="mt-1 text-sm text-muted" role="status" aria-live="polite">
          {status === "syncing" ? t("account.syncing") : status === "error" ? t("account.error") : when ? t("account.synced", { when }) : t("account.ready")}
        </p>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <button type="button" className="btn-ghost inline-flex items-center justify-center gap-2" onClick={() => void syncNow()}>
            <RefreshCw size={16} aria-hidden /> {t("account.syncNow")}
          </button>
          <button type="button" className="inline-flex min-h-12 items-center justify-center gap-2 rounded-[var(--radius-control)] bg-paper-sunken font-semibold text-muted" onClick={() => void signOut()}>
            <LogOut size={16} aria-hidden /> {t("account.signOut")}
          </button>
        </div>
        <p className="mt-3 text-xs text-muted">{t("account.signOutNote")}</p>
        <button
          type="button"
          className="mt-4 min-h-11 w-full rounded-[var(--radius-control)] border-2 border-danger/40 font-semibold text-danger"
          onClick={async () => {
            if (!window.confirm(t("account.deleteConfirm"))) return;
            const ok = await deleteAccount();
            setMessage(ok ? { ok: true, text: t("account.deleted") } : { ok: false, text: t("account.failed") });
          }}
        >
          {t("account.delete")}
        </button>
      </div>
    );
  }

  return (
    <div className="rounded-2xl bg-surface p-4">
      <p className="font-semibold">{t("account.title")}</p>
      <p className="mt-1 text-sm text-muted">{t("account.body")}</p>
      <button
        type="button"
        className="mt-4 flex min-h-12 w-full items-center justify-center gap-3 rounded-[var(--radius-control)] border-2 border-line bg-surface font-semibold"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          const result = await signInWithGoogle();
          if (!result.ok) {
            setBusy(false);
            setMessage({ ok: false, text: t("account.failed") });
          }
        }}
      >
        <GoogleMark /> {t("account.google")}
      </button>
      <p className="my-3 text-center text-xs font-semibold uppercase tracking-wide text-muted">{t("account.or")}</p>
      <form
        className="flex flex-col gap-2"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!address.trim()) return;
          setBusy(true);
          const result = await sendEmailLink(address.trim());
          setBusy(false);
          setMessage(result.ok ? { ok: true, text: t("account.linkSent", { email: address.trim() }) } : { ok: false, text: t("account.failed") });
        }}
      >
        <label htmlFor="account-email" className="text-sm font-semibold">
          {t("account.email")}
        </label>
        <input
          id="account-email"
          type="email"
          inputMode="email"
          autoComplete="email"
          required
          className="min-h-12 rounded-[var(--radius-control)] border-2 border-line bg-surface px-4 text-base outline-none focus:border-secondary"
          value={address}
          onChange={(event) => setAddress(event.target.value)}
        />
        <button type="submit" className="btn-primary inline-flex items-center justify-center gap-2" disabled={busy || !address.trim()}>
          <Mail size={18} aria-hidden /> {t("account.sendLink")}
        </button>
      </form>
      {message ? (
        <p className={`mt-3 text-sm ${message.ok ? "text-success" : "text-danger"}`} role="status">
          {message.text}
        </p>
      ) : null}
      <p className="mt-3 text-xs text-muted">{t("account.privacy")}</p>
      <p className="mt-2 text-xs text-muted">
        <Consent template={t("account.consent")} privacy={t("account.consentPrivacy")} terms={t("account.consentTerms")} />
      </p>
    </div>
  );
}

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden>
      <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-7.9l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
    </svg>
  );
}

/** "By continuing you accept the {privacy} and the {terms}" with both as links. */
function Consent({ template, privacy, terms }: { template: string; privacy: string; terms: string }) {
  const parts = template.split(/(\{privacy\}|\{terms\})/);
  return (
    <>
      {parts.map((part, index) =>
        part === "{privacy}" ? (
          <Link key={index} href="/privacy" className="font-semibold text-secondary underline">
            {privacy}
          </Link>
        ) : part === "{terms}" ? (
          <Link key={index} href="/terms" className="font-semibold text-secondary underline">
            {terms}
          </Link>
        ) : (
          <span key={index}>{part}</span>
        ),
      )}
    </>
  );
}
