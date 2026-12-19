import Link from "next/link";
import {
  ArrowRight,
  CalendarClock,
  FileText,
  Megaphone,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Tag,
} from "lucide-react";
import { createServerSupabaseClient } from "@/lib/supabase/server";
import { formatINR, formatLaunchDate } from "@/lib/format";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const supabase = await createServerSupabaseClient();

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
  ] = supabase
    ? await Promise.all([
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
          .select("id, name, brand_slug, price_inr, launch_date, status, is_featured, is_sponsored")
          .order("updated_at", { ascending: false })
          .limit(6),
        supabase
          .from("admin_audit_logs")
          .select("id, actor_email, action, entity_type, entity_id, created_at")
          .order("created_at", { ascending: false })
          .limit(8),
      ])
    : Array(9).fill({ count: 0, data: [] });

  const stats = [
    {
      label: "Total Smartphones",
      value: smartphonesRes.count ?? 0,
      icon: Smartphone,
      href: "/admin/smartphones",
      accent: "bg-blue-50 text-blue-600",
    },
    {
      label: "Total Brands",
      value: brandsRes.count ?? 0,
      icon: Tag,
      href: "/admin/brands",
      accent: "bg-slate-100 text-slate-700",
    },
    {
      label: "Featured on Home",
      value: featuredRes.count ?? 0,
      icon: Sparkles,
      href: "/admin/featured",
      accent: "bg-sky-50 text-sky-600",
    },
    {
      label: "Latest & Upcoming",
      value: launchesRes.count ?? 0,
      icon: CalendarClock,
      href: "/admin/launches",
      accent: "bg-emerald-50 text-emerald-600",
    },
    {
      label: "Sponsored Listings",
      value: sponsoredRes.count ?? 0,
      icon: Megaphone,
      href: "/admin/sponsored",
      accent: "bg-amber-50 text-amber-600",
    },
    {
      label: "Articles & Blog",
      value: `${publishedArticlesRes.count ?? 0}/${articlesRes.count ?? 0}`,
      sub: "Published / Total",
      icon: FileText,
      href: "/admin/articles",
      accent: "bg-indigo-50 text-indigo-600",
    },
  ];

  const recentPhones = (recentPhonesRes.data ?? []) as {
    id: string;
    name: string;
    brand_slug: string;
    price_inr: number;
    launch_date: string;
    status: string;
    is_featured: boolean;
    is_sponsored: boolean;
  }[];
  const auditLogs = (auditRes.data ?? []) as {
    id: string;
    actor_email: string | null;
    action: string;
    entity_type: string;
    entity_id: string | null;
    created_at: string;
  }[];

  return (
    <div className="space-y-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
            Dashboard Overview
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
            SmartCompare India Control Center
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Manage smartphones, INR prices, launches, brands, sponsorships, and editorial articles.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/articles"
            className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Manage Articles
          </Link>
          <Link
            href="/admin/smartphones/new"
            className="rounded-xl bg-blue-600 px-4 py-2 text-xs font-semibold text-white hover:bg-blue-700"
          >
            + Add New Smartphone
          </Link>
        </div>
      </div>

      {/* KPI cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {stats.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.label}
              href={item.href}
              className="group flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  {item.label}
                </p>
                <p className="mt-2 text-3xl font-extrabold tracking-tight text-slate-900">
                  {item.value}
                </p>
                {item.sub && <p className="mt-0.5 text-[11px] text-slate-400">{item.sub}</p>}
              </div>
              <span
                className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl ${item.accent}`}
              >
                <Icon className="h-6 w-6" />
              </span>
            </Link>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Recently updated smartphones */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-7">
          <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
            <h2 className="text-sm font-bold text-slate-900">Recently Updated Smartphones</h2>
            <Link
              href="/admin/smartphones"
              className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
            >
              View all <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          {recentPhones.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              No smartphones in Supabase yet. Click &ldquo;Add New Smartphone&rdquo; to create your
              first entry.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                  <tr>
                    <th className="px-5 py-3">Model</th>
                    <th className="px-3 py-3">Price</th>
                    <th className="px-3 py-3">Launch</th>
                    <th className="px-3 py-3">Flags</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPhones.map((phone) => (
                    <tr key={phone.id} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <Link
                          href={`/admin/smartphones/${phone.id}`}
                          className="font-bold text-slate-900 hover:text-blue-600"
                        >
                          {phone.name}
                        </Link>
                        <p className="text-[11px] uppercase text-slate-400">{phone.brand_slug}</p>
                      </td>
                      <td className="px-3 py-3 font-semibold text-slate-900">
                        {formatINR(phone.price_inr)}
                      </td>
                      <td className="px-3 py-3 text-slate-600">
                        {formatLaunchDate(phone.launch_date)}
                      </td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap gap-1">
                          {phone.is_featured && (
                            <span className="rounded bg-blue-50 px-1.5 py-0.5 text-[10px] font-semibold text-blue-700">
                              Featured
                            </span>
                          )}
                          {phone.is_sponsored && (
                            <span className="rounded bg-amber-50 px-1.5 py-0.5 text-[10px] font-semibold text-amber-700">
                              Sponsored
                            </span>
                          )}
                          {!phone.is_featured && !phone.is_sponsored && (
                            <span className="text-slate-400 capitalize">{phone.status}</span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* Recent Admin Activity */}
        <section className="rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-5">
          <div className="flex items-center gap-2 border-b border-slate-100 px-5 py-4">
            <ShieldCheck className="h-4 w-4 text-blue-600" />
            <h2 className="text-sm font-bold text-slate-900">Security Audit Log</h2>
          </div>
          {auditLogs.length === 0 ? (
            <div className="p-8 text-center text-sm text-slate-500">
              Admin actions (logins, edits, uploads, deletes) will be logged here automatically.
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {auditLogs.map((log) => (
                <li key={log.id} className="px-5 py-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-slate-900">{log.action}</span>
                    <span className="text-[11px] text-slate-400">
                      {new Date(log.created_at).toLocaleString("en-IN", {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    {log.actor_email ?? "admin"} • {log.entity_type}
                    {log.entity_id ? ` (${String(log.entity_id).slice(0, 12)})` : ""}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
