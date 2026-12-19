import { NextResponse } from "next/server";
import { logAdminAction, requireAdminApi } from "@/lib/auth/admin";
import {
  isValidHexColor,
  isValidSlug,
  sanitizePositiveInt,
  sanitizeText,
  slugify,
} from "@/lib/validation/admin";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase } = guard;

  const { data, error } = await supabase
    .from("brands")
    .select("*")
    .order("display_order", { ascending: true })
    .order("name", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ brands: data ?? [] });
}

export async function POST(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase, admin } = guard;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const name = sanitizeText(body.name, 80);
  const slug = body.slug ? slugify(String(body.slug)) : slugify(name);
  const accentColor = isValidHexColor(body.accent_color) ? String(body.accent_color) : "#2563eb";

  if (!name || !isValidSlug(slug)) {
    return NextResponse.json({ error: "Valid brand name and slug are required." }, { status: 400 });
  }

  const payload = {
    name,
    slug,
    tagline: sanitizeText(body.tagline, 200),
    description: sanitizeText(body.description, 600),
    headquarters: sanitizeText(body.headquarters, 120),
    accent_color: accentColor,
    is_popular: Boolean(body.is_popular),
    display_order: sanitizePositiveInt(body.display_order ?? 0, 0, 999) ?? 0,
  };

  const { data, error } = await supabase.from("brands").insert(payload).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAdminAction(supabase, admin, "brand.create", "brand", data.slug, { name: data.name });
  return NextResponse.json({ brand: data }, { status: 201 });
}
