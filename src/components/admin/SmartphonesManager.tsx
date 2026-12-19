"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Check,
  Edit3,
  Plus,
  Search,
  Sparkles,
  Megaphone,
  Trash2,
} from "lucide-react";
import { formatINR, formatLaunchDate } from "@/lib/format";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

export interface AdminPhoneRow {
  id: string;
  slug: string;
  brand_slug: string;
  name: string;
  price_inr: number;
  mrp_inr: number;
  launch_date: string;
  status: "available" | "new" | "upcoming";
  is_trending: boolean;
  is_featured: boolean;
  is_sponsored: boolean;
  rating: number;
  image_url: string | null;
}

export function SmartphonesManager({ initialPhones }: { initialPhones: AdminPhoneRow[] }) {
  const [phones, setPhones] = useState<AdminPhoneRow[]>(initialPhones);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [editingPriceId, setEditingPriceId] = useState<string | null>(null);
  const [priceDraft, setPriceDraft] = useState<string>("");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminPhoneRow | null>(null);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return phones.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (q && !`${p.name} ${p.brand_slug} ${p.slug}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [phones, query, statusFilter]);

  async function patchPhone(id: string, body: Record<string, unknown>, successMsg: string) {
    setBusyId(id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/smartphones/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Update failed.");
      setPhones((prev) => prev.map((p) => (p.id === id ? { ...p, ...json.smartphone } : p)));
      setFeedback({ type: "ok", text: successMsg });
      return true;
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Action failed.",
      });
      return false;
    } finally {
      setBusyId(null);
    }
  }

  async function saveInlinePrice(phone: AdminPhoneRow) {
    const nextPrice = Math.round(Number(priceDraft));
    if (!Number.isFinite(nextPrice) || nextPrice < 1000) {
      setFeedback({ type: "err", text: "Enter a valid price in INR (min ₹1,000)." });
      return;
    }
    const ok = await patchPhone(
      phone.id,
      { price_inr: nextPrice },
      `Updated ${phone.name} price to ${formatINR(nextPrice)}.`
    );
    if (ok) setEditingPriceId(null);
  }

  async function handleConfirmDelete() {
    if (!deleteTarget) return;
    setBusyId(deleteTarget.id);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/smartphones/${deleteTarget.id}`, {
        method: "DELETE",
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed.");
      setPhones((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setFeedback({ type: "ok", text: `Deleted ${deleteTarget.name}.` });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({
        type: "err",
        text: err instanceof Error ? err.message : "Failed to delete smartphone.",
      });
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Catalog</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Manage Smartphones
          </h1>
          <p className="text-sm text-slate-500">
            Add, edit, delete models, update INR prices inline, and toggle homepage flags.
          </p>
        </div>
        <Link
          href="/admin/smartphones/new"
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          Add Smartphone
        </Link>
      </div>

      {feedback && (
        <div
          className={`rounded-xl border px-4 py-3 text-xs font-medium ${
            feedback.type === "ok"
              ? "border-emerald-200 bg-emerald-50 text-emerald-800"
              : "border-rose-200 bg-rose-50 text-rose-700"
          }`}
        >
          {feedback.text}
        </div>
      )}

      {/* Search & filter bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by model name or brand..."
            className="w-full rounded-xl border border-slate-200 py-2 pl-9 pr-3 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700"
        >
          <option value="all">All Statuses ({phones.length})</option>
          <option value="new">Newly Launched</option>
          <option value="upcoming">Upcoming</option>
          <option value="available">Available</option>
        </select>
      </div>

      {/* Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3.5">Smartphone</th>
                <th className="px-3 py-3.5">Price (INR)</th>
                <th className="px-3 py-3.5">Launch Date</th>
                <th className="px-3 py-3.5">Status</th>
                <th className="px-3 py-3.5">Flags</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-5 py-12 text-center text-sm text-slate-500">
                    No smartphones found.
                  </td>
                </tr>
              ) : (
                filtered.map((phone) => (
                  <tr key={phone.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3.5">
                      <p className="font-bold text-slate-900">{phone.name}</p>
                      <p className="text-[11px] uppercase text-slate-400">
                        {phone.brand_slug} • Score {Number(phone.rating).toFixed(1)}
                      </p>
                    </td>

                    <td className="px-3 py-3.5">
                      {editingPriceId === phone.id ? (
                        <div className="flex items-center gap-1.5">
                          <input
                            type="number"
                            value={priceDraft}
                            onChange={(e) => setPriceDraft(e.target.value)}
                            className="w-24 rounded-lg border border-blue-400 px-2 py-1 text-xs font-semibold focus:outline-none"
                          />
                          <button
                            type="button"
                            disabled={busyId === phone.id}
                            onClick={() => saveInlinePrice(phone)}
                            className="rounded-lg bg-blue-600 p-1 text-white hover:bg-blue-700"
                            aria-label="Save price"
                          >
                            <Check className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setEditingPriceId(phone.id);
                            setPriceDraft(String(phone.price_inr));
                          }}
                          className="font-bold text-slate-900 hover:text-blue-600 hover:underline"
                          title="Click to update price inline"
                        >
                          {formatINR(phone.price_inr)}
                        </button>
                      )}
                    </td>

                    <td className="px-3 py-3.5 text-slate-600">
                      {formatLaunchDate(phone.launch_date)}
                    </td>

                    <td className="px-3 py-3.5">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          phone.status === "new"
                            ? "bg-blue-50 text-blue-700"
                            : phone.status === "upcoming"
                            ? "bg-slate-900 text-white"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {phone.status}
                      </span>
                    </td>

                    <td className="px-3 py-3.5">
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={busyId === phone.id}
                          onClick={() =>
                            patchPhone(
                              phone.id,
                              { is_featured: !phone.is_featured },
                              `${phone.name} ${phone.is_featured ? "removed from" : "added to"} featured.`
                            )
                          }
                          title="Toggle homepage featured"
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition-colors ${
                            phone.is_featured
                              ? "border-blue-600 bg-blue-50 text-blue-700"
                              : "border-slate-200 text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Sparkles className="h-3 w-3" />
                          Feat
                        </button>

                        <button
                          type="button"
                          disabled={busyId === phone.id}
                          onClick={() =>
                            patchPhone(
                              phone.id,
                              { is_sponsored: !phone.is_sponsored },
                              `${phone.name} sponsorship updated.`
                            )
                          }
                          title="Toggle sponsored listing"
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-1 text-[10px] font-bold transition-colors ${
                            phone.is_sponsored
                              ? "border-amber-500 bg-amber-50 text-amber-800"
                              : "border-slate-200 text-slate-400 hover:text-slate-700"
                          }`}
                        >
                          <Megaphone className="h-3 w-3" />
                          Spon
                        </button>
                      </div>
                    </td>

                    <td className="px-5 py-3.5 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <Link
                          href={`/admin/smartphones/${phone.id}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                        >
                          <Edit3 className="h-3 w-3" />
                          Edit
                        </Link>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(phone)}
                          className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1.5 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3 w-3" />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Smartphone?"
        description={`This will permanently delete "${deleteTarget?.name ?? ""}" and its variants/offers from SmartCompare India. This action cannot be undone.`}
        confirmLabel="Yes, Delete"
        loading={Boolean(deleteTarget && busyId === deleteTarget.id)}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
