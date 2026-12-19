import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/auth/admin";

export async function GET() {
  const guard = await requireAdminApi();
  if (!guard.ok) return guard.response;
  const { supabase } = guard;

  const [
    smartphonesRes,
    brandsRes,
    launchesRes,
    featuredRes,
    sponsoredRes,
    articlesRes,
    publishedArticlesRes,
    recentPhonesRes,
    auditRes,
  ] = await Promise.all([
    supabase.from("smartphones").select("id", { count: "exact", head: true }),
    supabase.from("brands").select("id", { count: "exact", head: true }),
    supabase
      .from("smartphones")
      .select("id", { count: "exact", head: true })
      .in("status", ["new", "upcoming"]),
    supabase
      .from("smartphones")
      .select("id", { count: "exact", head: true })
      .eq("is_featured", true),
    supabase
      .from("smartphones")
      .select("id", { count: "exact", head: true })
      .eq("is_sponsored", true),
    supabase.from("articles").select("id", { count: "exact", head: true }),
    supabase
      .from("articles")
      .select("id", { count: "exact", head: true })
      .eq("status", "published"),
    supabase
      .from("smartphones")
      .select("id, slug, name, brand_slug, price_inr, launch_date, status, is_featured, is_sponsored")
      .order("updated_at", { ascending: false })
      .limit(6),
    supabase
      .from("admin_audit_logs")
      .select("id, actor_email, action, entity_type, entity_id, created_at")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  return NextResponse.json({
    stats: {
      totalSmartphones: smartphonesRes.count ?? 0,
      totalBrands: brandsRes.count ?? 0,
      latestLaunchesCount: launchesRes.count ?? 0,
      featuredCount: featuredRes.count ?? 0,
      sponsoredCount: sponsoredRes.count ?? 0,
      articlesCount: articlesRes.count ?? 0,
      publishedArticlesCount: publishedArticlesRes.count ?? 0,
    },
    recentPhones: recentPhonesRes.data ?? [],
    recentAuditLogs: auditRes.data ?? [],
  });
}
