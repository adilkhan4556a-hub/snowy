import { NextResponse } from "next/server";
import { redirect } from "next/navigation";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import type { AdminUserProfile } from "@/types/admin";

export interface AdminAuthCheck {
  configured: boolean;
  admin: AdminUserProfile | null;
  errorStatus: 401 | 403 | 503 | null;
  errorMessage: string | null;
}

function getAllowlistedEmails(): string[] {
  const raw = process.env.ADMIN_EMAILS ?? "";
  return raw
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
}

/**
 * Verifies the current authenticated user using Supabase Auth getUser()
 * (validated against Supabase Auth server, never trusting raw session cookies alone)
 * and confirms active admin role via public.admin_users or server-only ADMIN_EMAILS.
 */
export async function getVerifiedAdmin(): Promise<AdminAuthCheck> {
  if (!isServerSupabaseConfigured()) {
    return {
      configured: false,
      admin: null,
      errorStatus: 503,
      errorMessage:
        "Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      configured: false,
      admin: null,
      errorStatus: 503,
      errorMessage: "Unable to initialize Supabase server client.",
    };
  }

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return {
      configured: true,
      admin: null,
      errorStatus: 401,
      errorMessage: "Authentication required.",
    };
  }

  // Primary check: dedicated public.admin_users table (RLS lets users read only their own row)
  const { data: adminRow, error: roleError } = await supabase
    .from("admin_users")
    .select("user_id, email, full_name, role, is_active")
    .eq("user_id", user.id)
    .maybeSingle();

  if (!roleError && adminRow && adminRow.is_active) {
    if (adminRow.role === "admin" || adminRow.role === "super_admin") {
      return {
        configured: true,
        admin: {
          userId: adminRow.user_id,
          email: adminRow.email,
          fullName: adminRow.full_name || "Administrator",
          role: adminRow.role,
        },
        errorStatus: null,
        errorMessage: null,
      };
    }
  }

  // Optional fallback: server-only ADMIN_EMAILS allowlist for emergency bootstrap
  const email = (user.email ?? "").toLowerCase();
  const allowlist = getAllowlistedEmails();
  if (email && allowlist.includes(email)) {
    return {
      configured: true,
      admin: {
        userId: user.id,
        email: user.email ?? email,
        fullName: (user.user_metadata?.full_name as string) || "Administrator",
        role: "super_admin",
      },
      errorStatus: null,
      errorMessage: null,
    };
  }

  return {
    configured: true,
    admin: null,
    errorStatus: 403,
    errorMessage: "Forbidden: your account does not have administrator privileges.",
  };
}

/**
 * Guard for Admin Server Components / Layouts.
 * Redirects unauthenticated or unauthorized users to /admin/login.
 */
export async function requireAdminPage(): Promise<AdminUserProfile> {
  const check = await getVerifiedAdmin();
  if (!check.admin) {
    const reason = !check.configured
      ? "setup"
      : check.errorStatus === 403
      ? "forbidden"
      : "unauthorized";
    redirect(`/admin/login?reason=${reason}`);
  }
  return check.admin;
}

/**
 * Guard for Admin API Route Handlers.
 * Returns { supabase, admin } or a NextResponse with 401 / 403 / 503.
 */
export async function requireAdminApi() {
  const check = await getVerifiedAdmin();
  if (!check.admin || check.errorStatus) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: check.errorMessage ?? "Unauthorized" },
        { status: check.errorStatus ?? 401 }
      ),
    };
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Supabase server client unavailable." },
        { status: 503 }
      ),
    };
  }

  return {
    ok: true as const,
    admin: check.admin,
    supabase,
  };
}

/**
 * Records an admin mutation inside public.admin_audit_logs (best-effort).
 */
export async function logAdminAction(
  supabase: NonNullable<Awaited<ReturnType<typeof createServerSupabaseClient>>>,
  admin: AdminUserProfile,
  action: string,
  entityType: string,
  entityId: string | null,
  metadata: Record<string, unknown> = {}
) {
  try {
    await supabase.from("admin_audit_logs").insert({
      actor_user_id: admin.userId,
      actor_email: admin.email,
      action,
      entity_type: entityType,
      entity_id: entityId,
      metadata,
    });
  } catch {
    // Non-blocking audit log write
  }
}
