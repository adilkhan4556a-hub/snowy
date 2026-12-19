"use client";

import React, { useState } from "react";
import { Edit3, FileText, Plus, Save, Trash2, X } from "lucide-react";
import { ALLOWED_ARTICLE_CATEGORIES, slugify } from "@/lib/validation/admin";
import { ImageUploader } from "@/components/admin/ImageUploader";
import { ConfirmDeleteModal } from "@/components/admin/ConfirmDeleteModal";

export interface AdminArticleRow {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  category: string;
  cover_image_url: string | null;
  author_name: string;
  status: "draft" | "published";
  is_featured: boolean;
  published_at: string | null;
  updated_at?: string;
}

const EMPTY_ARTICLE = {
  title: "",
  slug: "",
  excerpt: "",
  content: "",
  category: "Buying Guide",
  cover_image_url: "",
  author_name: "SmartCompare Editorial",
  status: "draft" as "draft" | "published",
  is_featured: false,
};

export function ArticlesManager({ initialArticles }: { initialArticles: AdminArticleRow[] }) {
  const [articles, setArticles] = useState<AdminArticleRow[]>(initialArticles);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showEditor, setShowEditor] = useState(false);
  const [draft, setDraft] = useState(EMPTY_ARTICLE);
  const [deleteTarget, setDeleteTarget] = useState<AdminArticleRow | null>(null);
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  function openNew() {
    setEditingId(null);
    setDraft(EMPTY_ARTICLE);
    setShowEditor(true);
    setFeedback(null);
  }

  function openEdit(article: AdminArticleRow) {
    setEditingId(article.id);
    setDraft({
      title: article.title,
      slug: article.slug,
      excerpt: article.excerpt ?? "",
      content: article.content ?? "",
      category: article.category,
      cover_image_url: article.cover_image_url ?? "",
      author_name: article.author_name ?? "SmartCompare Editorial",
      status: article.status,
      is_featured: Boolean(article.is_featured),
    });
    setShowEditor(true);
    setFeedback(null);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setFeedback(null);

    try {
      const payload = {
        ...draft,
        slug: draft.slug.trim() || slugify(draft.title),
        cover_image_url: draft.cover_image_url.trim() || null,
      };
      const res = await fetch(
        editingId ? `/api/admin/articles/${editingId}` : "/api/admin/articles",
        {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not save article.");

      if (editingId) {
        setArticles((prev) => prev.map((a) => (a.id === editingId ? json.article : a)));
        setFeedback({ type: "ok", text: `Updated "${json.article.title}".` });
      } else {
        setArticles((prev) => [json.article, ...prev]);
        setFeedback({ type: "ok", text: `Created "${json.article.title}".` });
      }
      setShowEditor(false);
      setEditingId(null);
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Save failed." });
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleteTarget) return;
    setBusy(true);
    setFeedback(null);
    try {
      const res = await fetch(`/api/admin/articles/${deleteTarget.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Delete failed.");
      setArticles((prev) => prev.filter((a) => a.id !== deleteTarget.id));
      setFeedback({ type: "ok", text: `Deleted "${deleteTarget.title}".` });
      setDeleteTarget(null);
    } catch (err) {
      setFeedback({ type: "err", text: err instanceof Error ? err.message : "Delete failed." });
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-blue-600">Editorial CMS</p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight text-slate-900">
            Articles &amp; Blog Posts
          </h1>
          <p className="text-sm text-slate-500">
            Publish buying guides, comparisons, India launch news, and smartphone reviews.
          </p>
        </div>
        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Article
        </button>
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

      {showEditor && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <h2 className="text-sm font-bold text-slate-900">
              {editingId ? "Edit Article" : "Write New Article"}
            </h2>
            <button
              type="button"
              onClick={() => setShowEditor(false)}
              className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Title *</label>
              <input
                type="text"
                required
                value={draft.title}
                onChange={(e) => {
                  const t = e.target.value;
                  setDraft((p) => ({
                    ...p,
                    title: t,
                    slug: editingId ? p.slug : slugify(t),
                  }));
                }}
                placeholder="Best 5G Phones Under ₹20,000 in India"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Slug *</label>
              <input
                type="text"
                required
                value={draft.slug}
                onChange={(e) => setDraft((p) => ({ ...p, slug: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 font-mono text-xs focus:border-blue-600 focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Category</label>
              <select
                value={draft.category}
                onChange={(e) => setDraft((p) => ({ ...p, category: e.target.value }))}
                className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm"
              >
                {ALLOWED_ARTICLE_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Status</label>
                <select
                  value={draft.status}
                  onChange={(e) =>
                    setDraft((p) => ({ ...p, status: e.target.value as "draft" | "published" }))
                  }
                  className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm"
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Author</label>
                <input
                  type="text"
                  value={draft.author_name}
                  onChange={(e) => setDraft((p) => ({ ...p, author_name: e.target.value }))}
                  className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Excerpt</label>
            <input
              type="text"
              value={draft.excerpt}
              onChange={(e) => setDraft((p) => ({ ...p, excerpt: e.target.value }))}
              placeholder="Short summary for cards and SEO meta description"
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:border-blue-600 focus:outline-none"
            />
          </div>

          <ImageUploader
            value={draft.cover_image_url}
            onChange={(url) => setDraft((p) => ({ ...p, cover_image_url: url }))}
            folder="articles"
            label="Cover Image"
          />

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">
              Article Content (Markdown supported)
            </label>
            <textarea
              rows={8}
              value={draft.content}
              onChange={(e) => setDraft((p) => ({ ...p, content: e.target.value }))}
              placeholder="Write your article here..."
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs leading-relaxed focus:border-blue-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <label className="flex items-center gap-2 text-xs font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={draft.is_featured}
                onChange={(e) => setDraft((p) => ({ ...p, is_featured: e.target.checked }))}
                className="h-4 w-4 accent-blue-600"
              />
              Feature this article
            </label>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowEditor(false)}
                className="rounded-xl border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={busy}
                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2 text-xs font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
              >
                <Save className="h-3.5 w-3.5" />
                {busy ? "Saving..." : editingId ? "Save Changes" : "Save Article"}
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Articles list */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[680px] text-left text-xs">
            <thead className="border-b border-slate-200 bg-slate-50 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-5 py-3">Title</th>
                <th className="px-3 py-3">Category</th>
                <th className="px-3 py-3">Author</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {articles.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-5 py-12 text-center text-sm text-slate-500">
                    <FileText className="mx-auto mb-2 h-8 w-8 text-slate-300" />
                    No articles published yet. Click &ldquo;New Article&rdquo; to create your first
                    post.
                  </td>
                </tr>
              ) : (
                articles.map((article) => (
                  <tr key={article.id} className="hover:bg-slate-50/70">
                    <td className="px-5 py-3">
                      <p className="font-bold text-slate-900">{article.title}</p>
                      <p className="font-mono text-[10px] text-slate-400">{article.slug}</p>
                    </td>
                    <td className="px-3 py-3 text-slate-600">{article.category}</td>
                    <td className="px-3 py-3 text-slate-600">{article.author_name}</td>
                    <td className="px-3 py-3">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase ${
                          article.status === "published"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {article.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <div className="inline-flex gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(article)}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:border-blue-300 hover:bg-blue-50"
                        >
                          <Edit3 className="h-3 w-3" /> Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(article)}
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

      <ConfirmDeleteModal
        open={Boolean(deleteTarget)}
        title="Delete Article?"
        description={`Permanently delete "${deleteTarget?.title ?? ""}"? This cannot be undone.`}
        loading={busy}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </div>
  );
}
