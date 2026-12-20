"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { AlertCircle, ArrowLeft, CheckCircle2, Loader2, Save } from "lucide-react";
import { MediaGalleryUploader } from "@/components/admin/MediaGalleryUploader";
import { ALLOWED_CAMERA_STYLES, slugify } from "@/lib/validation/admin";

export interface SmartphoneFormInitial {
  id?: string;
  name: string;
  slug: string;
  brand_slug: string;
  tagline: string;
  price_inr: number;
  mrp_inr: number;
  launch_date: string;
  status: "available" | "new" | "upcoming";
  rating: number;
  is_trending: boolean;
  is_featured: boolean;
  is_sponsored: boolean;
  featured_order: number;
  sponsor_label: string;
  sponsor_notes: string;
  image_url: string;
  gallery_images: string[];
  video_url: string;
  camera_style: string;
  best_for_text: string;
  pros_text: string;
  cons_text: string;
  highlights_display: string;
  highlights_processor: string;
  highlights_rear_camera: string;
  highlights_front_camera: string;
  highlights_battery: string;
  highlights_charging: string;
  highlights_ram_gb: number;
  highlights_storage_gb: number;
  highlights_os: string;
}

interface SmartphoneFormProps {
  mode: "create" | "edit";
  brands: { slug: string; name: string }[];
  initial?: Partial<SmartphoneFormInitial>;
}

const DEFAULT_FORM: SmartphoneFormInitial = {
  name: "",
  slug: "",
  brand_slug: "samsung",
  tagline: "",
  price_inr: 24999,
  mrp_inr: 27999,
  launch_date: new Date().toISOString().slice(0, 10),
  status: "new",
  rating: 8.5,
  is_trending: false,
  is_featured: false,
  is_sponsored: false,
  featured_order: 0,
  sponsor_label: "",
  sponsor_notes: "",
  image_url: "",
  gallery_images: [],
  video_url: "",
  camera_style: "samsung-triple",
  best_for_text: "",
  pros_text: "",
  cons_text: "",
  highlights_display: '6.7" FHD+ AMOLED, 120Hz',
  highlights_processor: "Snapdragon 7s Gen 3",
  highlights_rear_camera: "50MP OIS + 8MP UW",
  highlights_front_camera: "16MP",
  highlights_battery: "5,000 mAh",
  highlights_charging: "67W Wired",
  highlights_ram_gb: 8,
  highlights_storage_gb: 128,
  highlights_os: "Android 16",
};

export function SmartphoneForm({ mode, brands, initial }: SmartphoneFormProps) {
  const router = useRouter();
  const [form, setForm] = useState<SmartphoneFormInitial>({
    ...DEFAULT_FORM,
    brand_slug: brands[0]?.slug ?? "samsung",
    ...initial,
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  function updateField<K extends keyof SmartphoneFormInitial>(
    key: K,
    value: SmartphoneFormInitial[K]
  ) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setSaving(true);

    const batteryNum = parseInt(form.highlights_battery.replace(/[^0-9]/g, ""), 10);
    const chargingNum = parseInt(form.highlights_charging.replace(/[^0-9]/g, ""), 10);
    const camNum = parseInt(form.highlights_rear_camera.replace(/[^0-9]/g, ""), 10);
    const screenMatch = form.highlights_display.match(/(\d+(?:\.\d+)?)\s*"/);
    const hzMatch = form.highlights_display.match(/(\d+)\s*Hz/i);

    const payload = {
      name: form.name.trim(),
      slug: form.slug.trim() || slugify(form.name),
      brand_slug: form.brand_slug,
      tagline: form.tagline.trim(),
      price_inr: Number(form.price_inr),
      mrp_inr: Number(form.mrp_inr),
      launch_date: form.launch_date,
      status: form.status,
      rating: Number(form.rating),
      is_trending: form.is_trending,
      is_featured: form.is_featured,
      is_sponsored: form.is_sponsored,
      featured_order: Number(form.featured_order) || 0,
      sponsor_label: form.sponsor_label.trim() || null,
      sponsor_notes: form.sponsor_notes.trim() || null,
      image_url: form.gallery_images[0] || form.image_url.trim() || null,
      gallery_images: form.gallery_images.slice(0, 5),
      video_url: form.video_url.trim() || null,
      camera_style: form.camera_style,
      best_for: form.best_for_text
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean),
      pros: form.pros_text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      cons: form.cons_text
        .split("\n")
        .map((s) => s.trim())
        .filter(Boolean),
      highlights: {
        display: form.highlights_display.trim(),
        processor: form.highlights_processor.trim(),
        rearCamera: form.highlights_rear_camera.trim(),
        frontCamera: form.highlights_front_camera.trim(),
        battery: form.highlights_battery.trim(),
        charging: form.highlights_charging.trim(),
        ramGb: Number(form.highlights_ram_gb) || 8,
        storageGb: Number(form.highlights_storage_gb) || 128,
        os: form.highlights_os.trim(),
        network: "5G",
        batteryMah: Number.isFinite(batteryNum) && batteryNum > 500 ? batteryNum : 5000,
        chargingWatts: Number.isFinite(chargingNum) && chargingNum > 0 ? chargingNum : 44,
        mainCameraMp: Number.isFinite(camNum) && camNum > 0 ? camNum : 50,
        screenSizeInches: screenMatch ? Number(screenMatch[1]) : 6.7,
        refreshRateHz: hzMatch ? Number(hzMatch[1]) : 120,
      },
    };

    try {
      const endpoint =
        mode === "create"
          ? "/api/admin/smartphones"
          : `/api/admin/smartphones/${initial?.id}`;
      const res = await fetch(endpoint, {
        method: mode === "create" ? "POST" : "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Failed to save smartphone.");

      setSuccess(
        mode === "create"
          ? "Smartphone added successfully!"
          : "Smartphone details updated!"
      );
      if (mode === "create") {
        setTimeout(() => {
          router.push("/admin/smartphones");
          router.refresh();
        }, 700);
      } else {
        router.refresh();
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save smartphone.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/admin/smartphones"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-blue-600"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Smartphones
        </Link>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 disabled:opacity-60"
        >
          {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {saving
            ? "Saving..."
            : mode === "create"
            ? "Create Smartphone"
            : "Save Changes"}
        </button>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-sm text-rose-700">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}
      {success && (
        <div className="flex items-start gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-emerald-800">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Core Information */}
      <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <h2 className="md:col-span-2 text-sm font-bold uppercase tracking-wider text-blue-700">
          Basic Details &amp; Pricing (INR)
        </h2>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Smartphone Name *
          </label>
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => {
              const nextName = e.target.value;
              setForm((prev) => ({
                ...prev,
                name: nextName,
                slug: mode === "create" ? slugify(nextName) : prev.slug,
              }));
            }}
            placeholder="Samsung Galaxy S26 Ultra 5G"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">URL Slug *</label>
          <input
            type="text"
            required
            value={form.slug}
            onChange={(e) => updateField("slug", e.target.value)}
            placeholder="samsung-galaxy-s26-ultra-5g"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 font-mono text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Brand *</label>
          <select
            value={form.brand_slug}
            onChange={(e) => updateField("brand_slug", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {brands.map((b) => (
              <option key={b.slug} value={b.slug}>
                {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Launch Status</label>
          <select
            value={form.status}
            onChange={(e) =>
              updateField("status", e.target.value as SmartphoneFormInitial["status"])
            }
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            <option value="new">Newly Launched</option>
            <option value="upcoming">Upcoming</option>
            <option value="available">Available</option>
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Selling Price (₹ INR) *
          </label>
          <input
            type="number"
            required
            min={1000}
            value={form.price_inr}
            onChange={(e) => updateField("price_inr", Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">MRP (₹ INR)</label>
          <input
            type="number"
            min={1000}
            value={form.mrp_inr}
            onChange={(e) => updateField("mrp_inr", Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Launch Date *</label>
          <input
            type="date"
            required
            value={form.launch_date}
            onChange={(e) => updateField("launch_date", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            SmartCompare Score (0–10)
          </label>
          <input
            type="number"
            step="0.1"
            min={0}
            max={10}
            value={form.rating}
            onChange={(e) => updateField("rating", Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <label className="mb-1 block text-xs font-semibold text-slate-700">Tagline</label>
          <input
            type="text"
            value={form.tagline}
            onChange={(e) => updateField("tagline", e.target.value)}
            placeholder="Concise one-line summary shown on cards and details page"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div className="md:col-span-2">
          <MediaGalleryUploader
            galleryImages={form.gallery_images}
            onGalleryChange={(urls) =>
              setForm((prev) => ({
                ...prev,
                gallery_images: urls,
                image_url: urls[0] ?? "",
              }))
            }
            videoUrl={form.video_url}
            onVideoChange={(url) => updateField("video_url", url)}
            maxImages={5}
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Fallback Hardware Render Style
          </label>
          <select
            value={form.camera_style}
            onChange={(e) => updateField("camera_style", e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          >
            {ALLOWED_CAMERA_STYLES.map((style) => (
              <option key={style} value={style}>
                {style}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Best For Tags (comma-separated)
          </label>
          <input
            type="text"
            value={form.best_for_text}
            onChange={(e) => updateField("best_for_text", e.target.value)}
            placeholder="Best Camera, Gaming Flagship"
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </section>

      {/* Merchandising Flags */}
      <section className="grid gap-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:grid-cols-2 lg:grid-cols-4">
        <h2 className="sm:col-span-2 lg:col-span-4 text-sm font-bold uppercase tracking-wider text-blue-700">
          Homepage Placement &amp; Sponsorship
        </h2>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={form.is_featured}
            onChange={(e) => updateField("is_featured", e.target.checked)}
            className="h-4 w-4 accent-blue-600"
          />
          Featured on Homepage
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-200 p-3.5 text-xs font-semibold text-slate-800 hover:bg-slate-50">
          <input
            type="checkbox"
            checked={form.is_trending}
            onChange={(e) => updateField("is_trending", e.target.checked)}
            className="h-4 w-4 accent-blue-600"
          />
          Trending Phone
        </label>

        <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-amber-200 bg-amber-50/40 p-3.5 text-xs font-semibold text-amber-900">
          <input
            type="checkbox"
            checked={form.is_sponsored}
            onChange={(e) => updateField("is_sponsored", e.target.checked)}
            className="h-4 w-4 accent-amber-600"
          />
          Sponsored Listing
        </label>

        <div>
          <label className="mb-1 block text-[11px] font-semibold text-slate-600">
            Featured Display Order
          </label>
          <input
            type="number"
            min={0}
            value={form.featured_order}
            onChange={(e) => updateField("featured_order", Number(e.target.value))}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        {form.is_sponsored && (
          <>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Sponsor Disclosure Label
              </label>
              <input
                type="text"
                value={form.sponsor_label}
                onChange={(e) => updateField("sponsor_label", e.target.value)}
                placeholder="Sponsored Partner"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-semibold text-slate-700">
                Internal Campaign Notes
              </label>
              <input
                type="text"
                value={form.sponsor_notes}
                onChange={(e) => updateField("sponsor_notes", e.target.value)}
                placeholder="Q4 festive campaign — ends Dec 31"
                className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
              />
            </div>
          </>
        )}
      </section>

      {/* Highlights & Specs */}
      <section className="grid gap-5 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:grid-cols-2">
        <h2 className="md:col-span-2 text-sm font-bold uppercase tracking-wider text-blue-700">
          Key Highlights
        </h2>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Display</label>
          <input
            type="text"
            value={form.highlights_display}
            onChange={(e) => updateField("highlights_display", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Processor</label>
          <input
            type="text"
            value={form.highlights_processor}
            onChange={(e) => updateField("highlights_processor", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Rear Camera</label>
          <input
            type="text"
            value={form.highlights_rear_camera}
            onChange={(e) => updateField("highlights_rear_camera", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Front Camera</label>
          <input
            type="text"
            value={form.highlights_front_camera}
            onChange={(e) => updateField("highlights_front_camera", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Battery</label>
          <input
            type="text"
            value={form.highlights_battery}
            onChange={(e) => updateField("highlights_battery", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Charging</label>
          <input
            type="text"
            value={form.highlights_charging}
            onChange={(e) => updateField("highlights_charging", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">RAM (GB)</label>
            <input
              type="number"
              min={2}
              value={form.highlights_ram_gb}
              onChange={(e) => updateField("highlights_ram_gb", Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Storage (GB)</label>
            <input
              type="number"
              min={32}
              value={form.highlights_storage_gb}
              onChange={(e) => updateField("highlights_storage_gb", Number(e.target.value))}
              className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
            />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">OS Version</label>
          <input
            type="text"
            value={form.highlights_os}
            onChange={(e) => updateField("highlights_os", e.target.value)}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Pros (one per line)
          </label>
          <textarea
            rows={4}
            value={form.pros_text}
            onChange={(e) => updateField("pros_text", e.target.value)}
            placeholder={"Bright 120Hz AMOLED screen\nAll-day 5,500mAh battery"}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Cons (one per line)
          </label>
          <textarea
            rows={4}
            value={form.cons_text}
            onChange={(e) => updateField("cons_text", e.target.value)}
            placeholder={"No charger in the box\nNo wireless charging"}
            className="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm text-slate-900 focus:border-blue-600 focus:outline-none"
          />
        </div>
      </section>
    </form>
  );
}
