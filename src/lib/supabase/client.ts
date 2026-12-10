import { createClient, type SupabaseClient } from "@supabase/supabase-js";

/** Strip accidental /rest/v1 and trailing slashes from Project URL env values. */
export function normalizeSupabaseUrl(raw: string): string {
  let url = raw.trim();
  // Repeat in case of duplicated suffixes like /rest/v1/rest/v1/
  for (let i = 0; i < 4; i += 1) {
    const next = url.replace(/\/+$/, "").replace(/\/rest\/v1$/i, "");
    if (next === url) break;
    url = next;
  }
  return url.replace(/\/+$/, "");
}

export function hasSupabaseEnv(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  return Boolean(url && key);
}

export function createBrowserSupabaseClient(): SupabaseClient | null {
  const rawUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY?.trim();
  if (!rawUrl?.trim() || !anonKey) return null;
  const url = normalizeSupabaseUrl(rawUrl);
  if (!url) return null;
  return createClient(url, anonKey);
}
