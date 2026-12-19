import { NextResponse } from "next/server";
import { logAdminAction, requireAdminApi } from "@/lib/auth/admin";
import {
  ALLOWED_CAMERA_STYLES,
  ALLOWED_PHONE_STATUSES,
  MAX_GALLERY_IMAGES,
  isSafeImageUrl,
  isValidIsoDate,
  isValidSlug,
  sanitizePositiveInt,
  sanitizeRating,
  sanitizeText,
  slugify,
} from "@/lib/validation/admin";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase } = guard;
  const { id } = await context.params;

  const { data, error } = await supabase
    .from("smartphones")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  if (!data) return NextResponse.json({ error: "Smartphone not found." }, { status: 404 });

  return NextResponse.json({ smartphone: data });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase, admin } = guard;
  const { id } = await context.params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON payload." }, { status: 400 });
  }

  const updates: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if ("name" in body) {
    const name = sanitizeText(body.name, 160);
    if (!name) return NextResponse.json({ error: "Name cannot be empty." }, { status: 400 });
    updates.name = name;
  }
  if ("slug" in body) {
    const s = slugify(String(body.slug ?? ""));
    if (!isValidSlug(s)) return NextResponse.json({ error: "Invalid slug." }, { status: 400 });
    updates.slug = s;
  }
  if ("brand_slug" in body) {
    const b = String(body.brand_slug ?? "").trim().toLowerCase();
    if (!isValidSlug(b)) return NextResponse.json({ error: "Invalid brand slug." }, { status: 400 });
    updates.brand_slug = b;
  }
  if ("tagline" in body) updates.tagline = sanitizeText(body.tagline, 300);
  if ("price_inr" in body) {
    const p = sanitizePositiveInt(body.price_inr, 1000, 1000000);
    if (p === null) return NextResponse.json({ error: "Invalid price_inr." }, { status: 400 });
    updates.price_inr = p;
  }
  if ("mrp_inr" in body) {
    const m = sanitizePositiveInt(body.mrp_inr, 1000, 1000000);
    if (m === null) return NextResponse.json({ error: "Invalid mrp_inr." }, { status: 400 });
    updates.mrp_inr = m;
  }
  if ("launch_date" in body) {
    if (!isValidIsoDate(body.launch_date)) {
      return NextResponse.json({ error: "Invalid launch_date (YYYY-MM-DD)." }, { status: 400 });
    }
    updates.launch_date = body.launch_date;
  }
  if ("status" in body) {
    const status = String(body.status);
    if (!(ALLOWED_PHONE_STATUSES as readonly string[]).includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    updates.status = status;
  }
  if ("rating" in body) {
    const r = sanitizeRating(body.rating);
    if (r === null) return NextResponse.json({ error: "Rating must be 0–10." }, { status: 400 });
    updates.rating = r;
  }
  if ("is_trending" in body) updates.is_trending = Boolean(body.is_trending);
  if ("is_featured" in body) updates.is_featured = Boolean(body.is_featured);
  if ("is_sponsored" in body) updates.is_sponsored = Boolean(body.is_sponsored);
  if ("featured_order" in body) {
    const ord = sanitizePositiveInt(body.featured_order, 0, 999);
    if (ord !== null) updates.featured_order = ord;
  }
  if ("sponsor_label" in body) {
    updates.sponsor_label = body.sponsor_label ? sanitizeText(body.sponsor_label, 80) : null;
  }
  if ("sponsor_notes" in body) {
    updates.sponsor_notes = body.sponsor_notes ? sanitizeText(body.sponsor_notes, 300) : null;
  }
  if ("image_url" in body) {
    const raw = String(body.image_url ?? "").trim();
    if (raw && !isSafeImageUrl(raw)) {
      return NextResponse.json({ error: "Invalid image URL." }, { status: 400 });
    }
    updates.image_url = raw || null;
  }
  if ("gallery_images" in body) {
    if (!Array.isArray(body.gallery_images)) {
      return NextResponse.json({ error: "gallery_images must be an array." }, { status: 400 });
    }
    const clean = body.gallery_images
      .filter((u): u is string => isSafeImageUrl(u))
      .slice(0, MAX_GALLERY_IMAGES);
    updates.gallery_images = clean;
    if (!("image_url" in body) && clean.length > 0) {
      updates.image_url = clean[0];
    }
  }
  if ("video_url" in body) {
    const rawVid = String(body.video_url ?? "").trim();
    if (rawVid && !isSafeImageUrl(rawVid)) {
      return NextResponse.json({ error: "Invalid video URL." }, { status: 400 });
    }
    updates.video_url = rawVid || null;
  }
  if ("camera_style" in body) {
    const cs = String(body.camera_style);
    if ((ALLOWED_CAMERA_STYLES as readonly string[]).includes(cs)) {
      updates.camera_style = cs;
    }
  }
  if ("highlights" in body && typeof body.highlights === "object" && body.highlights !== null) {
    updates.highlights = body.highlights;
  }
  if ("scores" in body && typeof body.scores === "object" && body.scores !== null) {
    updates.scores = body.scores;
  }
  if ("specs" in body && typeof body.specs === "object" && body.specs !== null) {
    updates.specs = body.specs;
  }
  if ("pros" in body && Array.isArray(body.pros)) {
    updates.pros = body.pros.map((v) => sanitizeText(v, 200)).filter(Boolean).slice(0, 10);
  }
  if ("cons" in body && Array.isArray(body.cons)) {
    updates.cons = body.cons.map((v) => sanitizeText(v, 200)).filter(Boolean).slice(0, 10);
  }
  if ("best_for" in body && Array.isArray(body.best_for)) {
    updates.best_for = body.best_for.map((v) => sanitizeText(v, 60)).filter(Boolean).slice(0, 6);
  }

  const { data, error } = await supabase
    .from("smartphones")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Smartphone not found." }, { status: 404 });

  await logAdminAction(supabase, admin, "smartphone.update", "smartphone", id, {
    fields: Object.keys(updates),
  });

  return NextResponse.json({ smartphone: data });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase, admin } = guard;
  const { id } = await context.params;

  const { data, error } = await supabase
    .from("smartphones")
    .delete()
    .eq("id", id)
    .select("id, name, slug")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Smartphone not found." }, { status: 404 });

  await logAdminAction(supabase, admin, "smartphone.delete", "smartphone", id, {
    name: data.name,
    slug: data.slug,
  });

  return NextResponse.json({ deleted: data });
}
