import { NextResponse } from "next/server";
import { logAdminAction, requireAdminApi } from "@/lib/auth/admin";
import {
  ALLOWED_ARTICLE_CATEGORIES,
  ALLOWED_ARTICLE_STATUSES,
  isSafeImageUrl,
  isValidSlug,
  sanitizeText,
  slugify,
} from "@/lib/validation/admin";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase } = guard;

  const { data, error } = await supabase
    .from("articles")
    .select("*")
    .order("updated_at", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ articles: data ?? [] });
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

  const title = sanitizeText(body.title, 200);
  const slug = body.slug ? slugify(String(body.slug)) : slugify(title);
  const category = String(body.category ?? "Buying Guide");
  const status = String(body.status ?? "draft");
  const coverUrl =
    body.cover_image_url && String(body.cover_image_url).trim()
      ? isSafeImageUrl(body.cover_image_url)
        ? String(body.cover_image_url).trim()
        : null
      : null;

  if (!title || !isValidSlug(slug)) {
    return NextResponse.json({ error: "Valid title and slug are required." }, { status: 400 });
  }
  if (!(ALLOWED_ARTICLE_CATEGORIES as readonly string[]).includes(category)) {
    return NextResponse.json({ error: "Invalid article category." }, { status: 400 });
  }
  if (!(ALLOWED_ARTICLE_STATUSES as readonly string[]).includes(status)) {
    return NextResponse.json({ error: "Invalid article status." }, { status: 400 });
  }

  const nowIso = new Date().toISOString();
  const payload = {
    slug,
    title,
    excerpt: sanitizeText(body.excerpt, 400),
    content: typeof body.content === "string" ? body.content.slice(0, 50000) : "",
    category,
    cover_image_url: coverUrl,
    author_name: sanitizeText(body.author_name ?? admin.fullName, 100) || "SmartCompare Editorial",
    status,
    is_featured: Boolean(body.is_featured),
    published_at: status === "published" ? nowIso : null,
    updated_at: nowIso,
  };

  const { data, error } = await supabase.from("articles").insert(payload).select("*").single();
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });

  await logAdminAction(supabase, admin, "article.create", "article", data.id, {
    title: data.title,
    status: data.status,
  });

  return NextResponse.json({ article: data }, { status: 201 });
}
