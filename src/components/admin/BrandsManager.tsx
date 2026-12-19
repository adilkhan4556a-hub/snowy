"use client";

import React, { useState } from "react";
import { Plus, Trash2, Edit3, Check, X } from "lucide-react";
import { slugify } from "@/lib/validation/admin";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

export interface AdminBrandRow {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  headquarters: string;
  accent_color: string;
  is_popular: boolean;
  display_order: number;
}

const EMPTY_BRAND: AdminBrandRow = {
  slug: "",
  name: "",
  tagline: "",
  description: "",
  headquarters: "",
  accent_color: "#2563eb",
  is_popular: true,
  display_order: 10,
};

export function BrandsManager({ initialBrands }: { initialBrands: AdminBrandRow[] }) {
  const [brands, setBrands] = useState<AdminBrandRow[]>(initialBrands);
  const [draft, setDraft] = useState<AdminBrandRow>(EMPTY_BRAND);
  const [editingSlug, setEditingSlug] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<AdminBrandRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      if (editingSlug) {
        const res = await fetch(`/api/admin/brands/${editingSlug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(draft),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Update failed.");
        setBrands((prev) =>
          prev
            .map((b) => (b.slug === editingSlug ? json.brand : b))
            .sort((a, b) => a.display_order - b.display_order)
        );
        setFeedback({ type: "ok", text: `Updated brand ${json.brand.name}.` });
        setEditingSlug(null);
        setDraft(EMPTY_BRAND);
      } else {
        const res = await fetch("/api/admin/brands", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...draft,
            slug: draft.slug || slugify(draft.name),
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Create failed.");
        setBrands((prev) =>
          [...prev, json.brand].sort((a, b) => a.display_order - b.display_order)
        );
        setFeedback({ type: "ok", text: `Added brand ${json.brand.name}.` });
        setDraft(EMPTY_BRAND);
      }
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Action failed." });
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/brands/${deleteTarget.slug}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed.");
      setBrands((prev) => prev.filter((b) => b.slug !== deleteTarget.slug));
      setFeedback({ type: "ok", text: `Deleted brand ${deleteTarget.name}.` });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Could not delete." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Taxonomy</p>
        <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
          Manage Brands
        </h1>
        <p className="text-sm text-slate-500">
          Add, reorder, edit, or mark smartphone brands as popular on the homepage.
        </p>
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

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Form */}
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm lg:col-span-4 h-fit"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">
              {editingSlug ? `Edit: ${editingSlug}` : "Add New Brand"}
            </h2>
            {editingSlug && (
              <button
                type="button"
                onClick={() => {
                  setEditingSlug(null);
                  setDraft(EMPTY_BRAND);
                }}
                className="text-xs text-slate-500 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Name *</label>
            <input
              type="text"
              required
              value={draft.name}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  name: e.target.value,
                  slug: editingSlug ? p.slug : slugify(e.target.value),
                }))
              }
              placeholder="OnePlus"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Slug *</label>
            <input
              type="text"
              required
              disabled={Boolean(editingSlug)}
              value={draft.slug}
              onChange={(e) => setDraft((p) => ({ ...p, slug: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono text-xs disabled:bg-slate-50 focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Headquarters</label>
            <input
              type="text"
              value={draft.headquarters}
              onChange={(e) => setDraft((p) => ({ ...p, headquarters: e.target.value }))}
              placeholder="Shenzhen, China"
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Tagline</label>
            <input
              type="text"
              value={draft.tagline}
              onChange={(e) => setDraft((p) => ({ ...p, tagline: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Description</label>
            <textarea
              rows={3}
              value={draft.description}
              onChange={(e) => setDraft((p) => ({ ...p, description: e.target.value }))}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Accent Color</label>
              <input
                type="color"
                value={draft.accent_color}
                onChange={(e) => setDraft((p) => ({ ...p, accent_color: e.target.value }))}
                className="h-9 w-full cursor-pointer rounded-lg border border-slate-200"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Order</label>
              <input
                type="number"
                value={draft.display_order}
                onChange={(e) => setDraft((p) => ({ ...p, display_order: Number(e.target.value) }))}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={draft.is_popular}
              onChange={(e) => setDraft((p) => ({ ...p, is_popular: e.target.checked }))}
              className="h-4 w-4 accent-blue-600"
            />
            Show in Homepage Popular Brands
          </label>

          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
          >
            {editingSlug ? <Check className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
            {editingSlug ? "Save Brand" : "Add Brand"}
          </button>
        </form>

        {/* Brand list */}
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm lg:col-span-8">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-5 py-3">Brand</th>
                  <th className="px-3 py-3">HQ</th>
                  <th className="px-3 py-3">Popular</th>
                  <th className="px-3 py-3">Order</th>
                  <th className="px-5 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {brands.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-5 py-10 text-center text-sm text-slate-500">
                      No brands added yet.
                    </td>
                  </tr>
                ) : (
                  brands.map((brand) => (
                    <tr key={brand.slug} className="hover:bg-slate-50/70">
                      <td className="px-5 py-3">
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold text-white"
                            style={{ backgroundColor: brand.accent_color || "#2563eb" }}
                          >
                            {brand.name.slice(0, 2).toUpperCase()}
                          </span>
                          <div>
                            <p className="font-bold text-slate-900">{brand.name}</p>
                            <p className="font-mono text-[10px] text-slate-400">{brand.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-3 py-3 text-slate-600">{brand.headquarters || "—"}</td>
                      <td className="px-3 py-3">
                        {brand.is_popular ? (
                          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-[10px] font-bold text-blue-700">
                            Yes
                          </span>
                        ) : (
                          <span className="text-slate-400">No</span>
                        )}
                      </td>
                      <td className="px-3 py-3 text-slate-600">{brand.display_order}</td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingSlug(brand.slug);
                              setDraft(brand);
                            }}
                            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                          >
                            <Edit3 className="h-3 w-3" /> Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteTarget(brand)}
                            className="inline-flex items-center gap-1 rounded-lg border border-rose-200 px-2.5 py-1 text-[11px] font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3 w-3" />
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
      </div>

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Brand?"
        description={`Delete "${deleteTarget?.name ?? ""}"? Brands that still have smartphones linked cannot be deleted.`}
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
