import { createClient } from "@supabase/supabase-js";

/**
 * SERVER-ONLY Supabase Service Role Client.
 * NEVER import this module into any Client Component or expose SUPABASE_SERVICE_ROLE_KEY.
 * Prefer the RLS-enforced user client from src/lib/supabase/server.ts whenever possible.
 */
export function createServiceRoleClient() {
  if (typeof window !== "undefined") {
    throw new Error("createServiceRoleClient() must never run in the browser.");
  }

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !serviceKey || url.includes("your-project-ref")) {
    return null;
  }

  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}
