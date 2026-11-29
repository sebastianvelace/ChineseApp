"use client";

import type { Session } from "@supabase/supabase-js";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { normalizeProgress } from "./progress-schema";
import { PROGRESS_SCHEMA_VERSION, type ProgressState } from "./progress-rules";
import { useProgress } from "./progress";
import { accountsEnabled, supabase } from "./supabase";
import { mergeProgress } from "./sync-merge";

export type SyncStatus = "off" | "guest" | "syncing" | "synced" | "error";

type AccountApi = {
  status: SyncStatus;
  email: string | null;
  lastSynced: string | null;
  sendEmailLink: (email: string) => Promise<{ ok: boolean; error?: string }>;
  signInWithGoogle: () => Promise<{ ok: boolean; error?: string }>;
  signOut: () => Promise<void>;
  /** Delete the account and its cloud progress; this device keeps its progress. */
  deleteAccount: () => Promise<boolean>;
  syncNow: () => Promise<void>;
};

const AccountContext = createContext<AccountApi | null>(null);
const SAVE_DELAY_MS = 2000;

/** Come back to the page the learner signed in from; from the sign-in page, go to learning. */
function returnUrl(): string {
  const path = window.location.pathname;
  return `${window.location.origin}${path === "/app/login" || !path.startsWith("/app") ? "/app/learn" : path}`;
}

/**
 * Optional account. Guests are untouched. When a learner signs in, the cloud
 * copy and this device's progress are merged (nothing is lost), then every
 * change is saved to the cloud a couple of seconds later.
 */
export function AccountProvider({ children }: { children: React.ReactNode }) {
  const { ready, state, replaceState } = useProgress();
  const [session, setSession] = useState<Session | null>(null);
  const [syncStatus, setStatus] = useState<SyncStatus>("syncing");
  const [lastSynced, setLastSynced] = useState<string | null>(null);
  const merged = useRef<string | null>(null);
  const latest = useRef(state);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    latest.current = state;
  }, [state]);

  useEffect(() => {
    const client = supabase();
    if (!client) return;
    void client.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = client.auth.onAuthStateChange((_event, next) => {
      if (!next) merged.current = null;
      setSession(next);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const upload = useCallback(async (userId: string, data: ProgressState) => {
    const client = supabase();
    if (!client) return false;
    const { error } = await client.from("progress").upsert({ user_id: userId, data, schema_version: PROGRESS_SCHEMA_VERSION, updated_at: new Date().toISOString() });
    if (error) return false;
    setLastSynced(new Date().toISOString());
    return true;
  }, []);

  /** Pull the cloud copy, merge it with this device, save the result in both places. */
  const syncNow = useCallback(async () => {
    const client = supabase();
    const user = session?.user;
    if (!client || !user) return;
    setStatus("syncing");
    const { data, error } = await client.from("progress").select("data").eq("user_id", user.id).maybeSingle();
    if (error) {
      setStatus("error");
      return;
    }
    let next = latest.current;
    if (data?.data) {
      try {
        next = mergeProgress(latest.current, normalizeProgress(data.data));
        replaceState(next);
      } catch {
        // A newer app version wrote the cloud copy: keep this device's data and don't overwrite it.
        setStatus("error");
        return;
      }
    }
    merged.current = user.id;
    setStatus((await upload(user.id, next)) ? "synced" : "error");
  }, [session, replaceState, upload]);

  // First sync once both the session and local progress are ready.
  useEffect(() => {
    if (!ready || !session?.user || merged.current === session.user.id) return;
    void syncNow();
  }, [ready, session, syncNow]);

  // After the first merge, save changes shortly after they happen.
  useEffect(() => {
    const user = session?.user;
    if (!user || merged.current !== user.id) return;
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => {
      setStatus("syncing");
      void upload(user.id, latest.current).then((ok) => setStatus(ok ? "synced" : "error"));
    }, SAVE_DELAY_MS);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [state, session, upload]);

  const status: SyncStatus = !accountsEnabled() ? "off" : !session ? "guest" : syncStatus;
  const api = useMemo<AccountApi>(
    () => ({
      status,
      email: session?.user.email ?? null,
      lastSynced,
      syncNow,
      sendEmailLink: async (email) => {
        const client = supabase();
        if (!client) return { ok: false };
        const { error } = await client.auth.signInWithOtp({ email, options: { emailRedirectTo: returnUrl() } });
        return error ? { ok: false, error: error.message } : { ok: true };
      },
      signInWithGoogle: async () => {
        const client = supabase();
        if (!client) return { ok: false };
        const { error } = await client.auth.signInWithOAuth({ provider: "google", options: { redirectTo: returnUrl() } });
        return error ? { ok: false, error: error.message } : { ok: true };
      },
      signOut: async () => {
        await supabase()?.auth.signOut();
        setLastSynced(null);
      },
      deleteAccount: async () => {
        const client = supabase();
        if (!client) return false;
        const { error } = await client.rpc("delete_my_account");
        if (error) return false;
        await client.auth.signOut();
        setLastSynced(null);
        return true;
      },
    }),
    [status, session, lastSynced, syncNow],
  );

  return <AccountContext.Provider value={api}>{children}</AccountContext.Provider>;
}

export function useAccount(): AccountApi {
  const ctx = useContext(AccountContext);
  if (!ctx) throw new Error("useAccount outside provider");
  return ctx;
}
