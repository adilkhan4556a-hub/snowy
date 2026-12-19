/**
 * Resolves Supabase configuration from either standard NEXT_PUBLIC_SUPABASE_*
 * variables or Vercel's SNOWY_* Supabase integration variables.
 * Never hardcode or expose secret/service-role keys in client code.
 */

export function getSupabaseUrl(): string | null {
  const url =
    process.env.NEXT_PUBLIC_SUPABASE_URL ||
    process.env.NEXT_PUBLIC_SNOWY_SUPABASE_URL ||
    process.env.SNOWY_SUPABASE_URL;

  if (!url || url.includes("your-project-ref")) {
    return null;
  }
  return url.trim();
}

export function getSupabaseAnonKey(): string | null {
  const key =
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SNOWY_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SNOWY_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!key || key === "your-supabase-anon-key") {
    return null;
  }
  return key.trim();
}

export function getSupabaseServiceRoleKey(): string | null {
  if (typeof window !== "undefined") {
    throw new Error("getSupabaseServiceRoleKey() must never run in the browser.");
  }
  const key =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SNOWY_SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SNOWY_SUPABASE_SECRET_KEY;

  return key ? key.trim() : null;
}

export function isSupabaseEnvConfigured(): boolean {
  return Boolean(getSupabaseUrl() && getSupabaseAnonKey());
}
