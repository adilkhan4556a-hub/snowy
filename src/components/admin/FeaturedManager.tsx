"use client";

import React, { useState } from "react";
import { Sparkles, Flame, ArrowUp, ArrowDown } from "lucide-react";
import { formatINR } from "@/lib/format";

export interface FeaturedPhoneItem {
  id: string;
  name: string;
  brand_slug: string;
  price_inr: number;
  is_featured: boolean;
  is_trending: boolean;
  featured_order: number;
}

export function FeaturedManager({ initialPhones }: { initialPhones: FeaturedPhoneItem[] }) {
  const [phones, setPhones] = useState<FeaturedPhoneItem[]>(initialPhones);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function patch(id: string, body: Record<string, unknown>, label: string) {
    setBusyId(id);
    setMsg(null);
    try {
      const res = await fetch(`/api/admin/smartphones/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed");
      setPhones((prev) => prev.map((p) => (p.id === id ? { ...p, ...json.smartphone } : p)));
      setMsg(label);
    } catch (err) {
      setMsg(err instanceof Error ? err.message : "Could not update phone.");
    } finally {
      setBusyId(null);
    }
  }

  const featured = phones
    .filter((p) => p.is_featured)
    .sort((a, b) => a.featured_order - b.featured_order);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Homepage</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Manage Featured &amp; Trending Phones
        </h1>
        <p className="text-sm text-slate-500">
          Curate which smartphones appear in the homepage featured showcase and trending row.
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-xs font-semibold text-blue-800">
          {msg}
        </div>
      )}

      {/* Currently featured ordered list */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
        <h2 className="flex items-center gap-2 text-sm font-bold text-slate-900">
          <Sparkles className="h-4 w-4 text-blue-600" />
          Currently Featured ({featured.length})
        </h2>
        {featured.length === 0 ? (
          <p className="mt-3 text-xs text-slate-500">
            No phones marked featured yet. Toggle &ldquo;Featured&rdquo; on any phone below.
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-slate-100">
            {featured.map((p) => (
              <li key={p.id} className="flex items-center justify-between gap-3 py-3 text-xs">
                <div>
                  <p className="font-bold text-slate-900">{p.name}</p>
                  <p className="text-[11px] text-slate-500">
                    Order #{p.featured_order} • {formatINR(p.price_inr)}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() =>
                      patch(
                        p.id,
                        { featured_order: Math.max(0, p.featured_order - 1) },
                        `Moved ${p.name} up.`
                      )
                    }
                    className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50"
                    aria-label="Move up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() =>
                      patch(p.id, { featured_order: p.featured_order + 1 }, `Moved ${p.name} down.`)
                    }
                    className="rounded-lg border border-slate-200 p-1.5 hover:bg-slate-50"
                    aria-label="Move down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() =>
                      patch(p.id, { is_featured: false }, `Unfeatured ${p.name}.`)
                    }
                    className="rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                  >
                    Remove
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* All smartphones toggle table */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-5 py-3">Smartphone</th>
              <th className="px-3 py-3">Price</th>
              <th className="px-3 py-3">Featured</th>
              <th className="px-5 py-3 text-right">Trending</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {phones.map((p) => (
              <tr key={p.id} className="hover:bg-slate-50/70">
                <td className="px-5 py-3 font-bold text-slate-900">
                  {p.name}{" "}
                  <span className="ml-1 text-[10px] font-normal uppercase text-slate-400">
                    {p.brand_slug}
                  </span>
                </td>
                <td className="px-3 py-3 text-slate-700">{formatINR(p.price_inr)}</td>
                <td className="px-3 py-3">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() =>
                      patch(
                        p.id,
                        { is_featured: !p.is_featured },
                        `${p.name} ${p.is_featured ? "removed from" : "added to"} featured.`
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${
                      p.is_featured
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-slate-200 bg-white text-slate-600 hover:border-blue-300"
                    }`}
                  >
                    <Sparkles className="h-3 w-3" />
                    {p.is_featured ? "Featured" : "Set Featured"}
                  </button>
                </td>
                <td className="px-5 py-3 text-right">
                  <button
                    type="button"
                    disabled={busyId === p.id}
                    onClick={() =>
                      patch(
                        p.id,
                        { is_trending: !p.is_trending },
                        `${p.name} ${p.is_trending ? "removed from" : "added to"} trending.`
                      )
                    }
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-[11px] font-bold ${
                      p.is_trending
                        ? "border-orange-500 bg-orange-50 text-orange-700"
                        : "border-slate-200 bg-white text-slate-600 hover:border-orange-300"
                    }`}
                  >
                    <Flame className="h-3 w-3" />
                    {p.is_trending ? "Trending" : "Mark Trending"}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
