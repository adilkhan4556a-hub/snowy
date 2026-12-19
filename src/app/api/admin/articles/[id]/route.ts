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

  if ("title" in body) {
    const title = sanitizeText(body.title, 200);
    if (!title) return NextResponse.json({ error: "Title cannot be empty." }, { status: 400 });
    updates.title = title;
  }
  if ("slug" in body) {
    const s = slugify(String(body.slug ?? ""));
    if (!isValidSlug(s)) return NextResponse.json({ error: "Invalid slug." }, { status: 400 });
    updates.slug = s;
  }
  if ("excerpt" in body) updates.excerpt = sanitizeText(body.excerpt, 400);
  if ("content" in body && typeof body.content === "string") {
    updates.content = body.content.slice(0, 50000);
  }
  if ("category" in body) {
    const cat = String(body.category);
    if (!(ALLOWED_ARTICLE_CATEGORIES as readonly string[]).includes(cat)) {
      return NextResponse.json({ error: "Invalid category." }, { status: 400 });
    }
    updates.category = cat;
  }
  if ("author_name" in body) updates.author_name = sanitizeText(body.author_name, 100);
  if ("is_featured" in body) updates.is_featured = Boolean(body.is_featured);
  if ("cover_image_url" in body) {
    const raw = String(body.cover_image_url ?? "").trim();
    if (raw && !isSafeImageUrl(raw)) {
      return NextResponse.json({ error: "Invalid cover image URL." }, { status: 400 });
    }
    updates.cover_image_url = raw || null;
  }
  if ("status" in body) {
    const status = String(body.status);
    if (!(ALLOWED_ARTICLE_STATUSES as readonly string[]).includes(status)) {
      return NextResponse.json({ error: "Invalid status." }, { status: 400 });
    }
    updates.status = status;
    updates.published_at = status === "published" ? new Date().toISOString() : null;
  }

  const { data, error } = await supabase
    .from("articles")
    .update(updates)
    .eq("id", id)
    .select("*")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  await logAdminAction(supabase, admin, "article.update", "article", id, {
    fields: Object.keys(updates),
  });
  return NextResponse.json({ article: data });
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
    .from("articles")
    .delete()
    .eq("id", id)
    .select("id, title")
    .maybeSingle();

  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  if (!data) return NextResponse.json({ error: "Article not found." }, { status: 404 });

  await logAdminAction(supabase, admin, "article.delete", "article", id, { title: data.title });
  return NextResponse.json({ deleted: data });
}
