"use client";

import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

let client: SupabaseClient | null = null;

/** Accounts are optional: without the public env vars the app stays guest-only. */
export function accountsEnabled(): boolean {
  return Boolean(url && key);
}

/** Browser client with PKCE; it picks up the ?code= that Google and email links return with. */
export function supabase(): SupabaseClient | null {
  if (!accountsEnabled() || typeof window === "undefined") return null;
  client ??= createClient(url!, key!, {
    auth: { flowType: "pkce", persistSession: true, autoRefreshToken: true, detectSessionInUrl: true },
  });
  return client;
}
