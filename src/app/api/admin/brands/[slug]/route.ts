import { NextResponse } from "next/server";
import { logAdminAction, requireAdminApi } from "@/lib/auth/admin";
import {
  isValidHexColor,
  sanitizePositiveInt,
  sanitizeText,
} from "@/lib/validation/admin";

export async function PATCH(
  request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase, admin } = guard;
  const { slug } = await context.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {};
  if ("name" in body) {
    const name = sanitizeText(body.name, 80);
    if (!name) return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    updates.name = name;
  }
  if ("tagline" in body) updates.tagline = sanitizeText(body.tagline, 200);
  if ("description" in body) updates.description = sanitizeText(body.description, 600);
  if ("headquarters" in body) updates.headquarters = sanitizeText(body.headquarters, 120);
  if ("accent_color" in body && isValidHexColor(body.accent_color)) {
    updates.accent_color = body.accent_color;
  }
  if ("is_popular" in body) updates.is_popular = Boolean(body.is_popular);
  if ("display_order" in body) {
    const ord = sanitizePositiveInt(body.display_order, 0, 999);
    if (ord !== null) updates.display_order = ord;
  }

  const { data, error } = await supabase
    .from("brands")
    .update(updates)
    .eq("slug", slug)
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Brand not found." }, { status: 404 });

  await logAdminAction(supabase, admin, "brand.update", "brand", slug, {
    fields: Object.keys(updates),
  });
  return NextResponse.json({ brand: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ slug: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase, admin } = guard;
  const { slug } = await context.params;

  const { data, error } = await supabase
    .from("brands")
    .delete()
    .eq("slug", slug)
    .select("slug, name")
    .maybeSingle();

  if (error) {
    return NextResponse.json(
      { error: "Cannot delete a brand that still has smartphones linked to it." },
      { status: 400 }
    );
  }
  if (!data) return NextResponse.json({ error: "Brand not found." }, { status: 404 });

  await logAdminAction(supabase, admin, "brand.delete", "brand", slug, { name: data.name });
  return NextResponse.json({ deleted: data });
}
