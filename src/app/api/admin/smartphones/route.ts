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

export async function GET(request: Request) {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase } = guard;

  const { searchParams } = new URL(request.url);
  const q = sanitizeText(searchParams.get("q") ?? "", 100);
  const status = searchParams.get("status");
  const filter = searchParams.get("filter");

  let query = supabase
    .from("smartphones")
    .select("*")
    .order("updated_at", { ascending: false });

  if (q) {
    query = query.or(`name.ilike.%${q}%,brand_slug.ilike.%${q}%,slug.ilike.%${q}%`);
  }
  if (status && (ALLOWED_PHONE_STATUSES as readonly string[]).includes(status)) {
    query = query.eq("status", status);
  }
  if (filter === "featured") query = query.eq("is_featured", true);
  if (filter === "trending") query = query.eq("is_trending", true);
  if (filter === "sponsored") query = query.eq("is_sponsored", true);

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ smartphones: data ?? [] });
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

  const name = sanitizeText(body.name, 160);
  const brandSlug = sanitizeText(body.brand_slug, 80).toLowerCase();
  const slug = body.slug ? slugify(String(body.slug)) : slugify(name);
  const tagline = sanitizeText(body.tagline, 300);
  const priceInr = sanitizePositiveInt(body.price_inr, 1000, 1000000);
  const mrpInr = sanitizePositiveInt(body.mrp_inr ?? body.price_inr, 1000, 1000000);
  const launchDate = body.launch_date;
  const status = String(body.status ?? "new");
  const cameraStyle = String(body.camera_style ?? "samsung-triple");
  const rating = sanitizeRating(body.rating ?? 8.2) ?? 8.2;
  const imageUrl =
    body.image_url && String(body.image_url).trim()
      ? isSafeImageUrl(body.image_url)
        ? String(body.image_url).trim()
        : null
      : null;

  if (!name || !isValidSlug(slug) || !isValidSlug(brandSlug)) {
    return NextResponse.json(
      { error: "Valid name, slug, and brand are required." },
      { status: 400 }
    );
  }
  if (priceInr === null || mrpInr === null) {
    return NextResponse.json(
      { error: "Price and MRP must be valid INR amounts." },
      { status: 400 }
    );
  }
  if (!isValidIsoDate(launchDate)) {
    return NextResponse.json(
      { error: "Launch date must be a valid YYYY-MM-DD date." },
      { status: 400 }
    );
  }
  if (!(ALLOWED_PHONE_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid status value." }, { status: 400 });
  }
  if (body.image_url && String(body.image_url).trim() && !imageUrl) {
    return NextResponse.json({ error: "Invalid image URL." }, { status: 400 });
  }

  const galleryImages = Array.isArray(body.gallery_images)
    ? body.gallery_images
        .filter((u): u is string => isSafeImageUrl(u))
        .slice(0, MAX_GALLERY_IMAGES)
    : [];
  const videoUrl =
    body.video_url && String(body.video_url).trim()
      ? isSafeImageUrl(body.video_url)
        ? String(body.video_url).trim()
        : null
      : null;

  const payload = {
    slug,
    brand_slug: brandSlug,
    name,
    tagline,
    price_inr: priceInr,
    mrp_inr: Math.max(mrpInr, priceInr),
    launch_date: launchDate,
    status,
    is_trending: Boolean(body.is_trending),
    is_featured: Boolean(body.is_featured),
    is_sponsored: Boolean(body.is_sponsored),
    featured_order: sanitizePositiveInt(body.featured_order ?? 0, 0, 999) ?? 0,
    sponsor_label: body.sponsor_label ? sanitizeText(body.sponsor_label, 80) : null,
    sponsor_notes: body.sponsor_notes ? sanitizeText(body.sponsor_notes, 300) : null,
    image_url: imageUrl || galleryImages[0] || null,
    gallery_images: galleryImages,
    video_url: videoUrl,
    rating,
    camera_style: (ALLOWED_CAMERA_STYLES as readonly string[]).includes(cameraStyle)
      ? cameraStyle
      : "samsung-triple",
    best_for: Array.isArray(body.best_for)
      ? body.best_for.map((v) => sanitizeText(v, 60)).filter(Boolean).slice(0, 6)
      : [],
    colors: Array.isArray(body.colors) && body.colors.length > 0
      ? body.colors
      : [
          {
            name: "Midnight Navy",
            hex: "#1e293b",
            frameHex: "#475569",
            wallpaperFrom: "#0f172a",
            wallpaperTo: "#2563eb",
          },
        ],
    highlights:
      body.highlights && typeof body.highlights === "object" ? body.highlights : {},
    scores:
      body.scores && typeof body.scores === "object"
        ? body.scores
        : {
            overall: rating,
            display: rating,
            performance: rating,
            camera: rating,
            battery: rating,
            value: rating,
          },
    specs: body.specs && typeof body.specs === "object" ? body.specs : {},
    pros: Array.isArray(body.pros)
      ? body.pros.map((v) => sanitizeText(v, 200)).filter(Boolean).slice(0, 10)
      : [],
    cons: Array.isArray(body.cons)
      ? body.cons.map((v) => sanitizeText(v, 200)).filter(Boolean).slice(0, 10)
      : [],
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("smartphones")
    .insert(payload)
    .select("*")
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  await logAdminAction(supabase, admin, "smartphone.create", "smartphone", data.id, {
    name: data.name,
    slug: data.slug,
    price_inr: data.price_inr,
  });

  return NextResponse.json({ smartphone: data }, { status: 201 });
}
