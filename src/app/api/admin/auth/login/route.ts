import { NextResponse } from "next/server";
import {
  createServerSupabaseClient,
  isServerSupabaseConfigured,
} from "@/lib/supabase/server";
import { getVerifiedAdmin, logAdminAction } from "@/lib/auth/admin";

export async function POST(request: Request) {
  if (!isServerSupabaseConfigured()) {
    return NextResponse.json(
      {
        error:
          "Supabase is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to .env.local.",
      },
      { status: 503 }
    );
  }

  let body: { email?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required." },
      { status: 400 }
    );
  }

  const supabase = await createServerSupabaseClient();
  if (!supabase) {
    return NextResponse.json({ error: "Supabase unavailable." }, { status: 503 });
  }

  const { error: signInError } = await supabase.auth.signInWithPassword({
    email,
    password,
  });

  if (signInError) {
    return NextResponse.json(
      { error: "Invalid email or password." },
      { status: 401 }
    );
  }

  // Strictly verify admin authorization — sign out immediately if not an admin!
  const adminCheck = await getVerifiedAdmin();
  if (!adminCheck.admin) {
    await supabase.auth.signOut();
    return NextResponse.json(
      { error: "Access denied. This account does not have administrator privileges." },
      { status: 403 }
    );
  }

  await logAdminAction(supabase, adminCheck.admin, "admin.login", "auth", adminCheck.admin.userId);

  return NextResponse.json({
    ok: true,
    admin: adminCheck.admin,
  });
}
