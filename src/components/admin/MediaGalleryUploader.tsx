"use client";

import React, { useRef, useState } from "react";
import {
  Film,
  ImagePlus,
  Loader2,
  Star,
  Trash2,
  Upload,
  X,
} from "lucide-react";

interface MediaGalleryUploaderProps {
  galleryImages: string[];
  onGalleryChange: (urls: string[]) => void;
  videoUrl: string;
  onVideoChange: (url: string) => void;
  maxImages?: number;
}

export function MediaGalleryUploader({
  galleryImages,
  onGalleryChange,
  videoUrl,
  onVideoChange,
  maxImages = 5,
}: MediaGalleryUploaderProps) {
  const photoInputRef = useRef<HTMLInputElement>(null);
  const videoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [photoUrlDraft, setPhotoUrlDraft] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function handlePhotosSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files ?? []);
    if (files.length === 0) return;
    setError(null);

    const remaining = maxImages - galleryImages.length;
    if (remaining <= 0) {
      setError(`Maximum ${maxImages} photos allowed. Remove one to upload another.`);
      return;
    }

    const toUpload = files.slice(0, remaining);
    if (files.length > remaining) {
      setError(`Only ${remaining} more photo(s) can be added (limit: ${maxImages}).`);
    }

    setUploadingPhoto(true);
    const uploaded: string[] = [];

    try {
      for (const file of toUpload) {
        if (!["image/jpeg", "image/png", "image/webp", "image/avif"].includes(file.type)) {
          throw new Error(`"${file.name}" is not a supported image (JPG/PNG/WebP/AVIF).`);
        }
        if (file.size > 5 * 1024 * 1024) {
          throw new Error(`"${file.name}" exceeds 5 MB limit.`);
        }
        const fd = new FormData();
        fd.append("file", file);
        fd.append("folder", "smartphones");
        const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || "Photo upload failed.");
        uploaded.push(json.url);
      }
      if (uploaded.length > 0) {
        onGalleryChange([...galleryImages, ...uploaded].slice(0, maxImages));
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload photo(s).");
      if (uploaded.length > 0) {
        onGalleryChange([...galleryImages, ...uploaded].slice(0, maxImages));
      }
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = "";
    }
  }

  function addPhotoUrl() {
    const trimmed = photoUrlDraft.trim();
    if (!trimmed) return;
    setError(null);
    if (galleryImages.length >= maxImages) {
      setError(`Maximum ${maxImages} photos allowed.`);
      return;
    }
    try {
      const parsed = new URL(trimmed);
      if (!["http:", "https:"].includes(parsed.protocol)) throw new Error();
    } catch {
      setError("Enter a valid http:// or https:// image URL.");
      return;
    }
    onGalleryChange([...galleryImages, trimmed].slice(0, maxImages));
    setPhotoUrlDraft("");
  }

  function setPrimary(index: number) {
    if (index === 0) return;
    const copy = [...galleryImages];
    const [item] = copy.splice(index, 1);
    copy.unshift(item);
    onGalleryChange(copy);
  }

  function removePhoto(index: number) {
    onGalleryChange(galleryImages.filter((_, i) => i !== index));
  }

  async function handleVideoSelected(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError(null);

    if (!["video/mp4", "video/webm", "video/quicktime"].includes(file.type)) {
      setError("Only MP4, WebM, or MOV videos are allowed.");
      return;
    }
    if (file.size > 50 * 1024 * 1024) {
      setError("Video must be 50 MB or smaller.");
      return;
    }

    setUploadingVideo(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "videos");
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Video upload failed.");
      onVideoChange(json.url);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload video.");
    } finally {
      setUploadingVideo(false);
      if (videoInputRef.current) videoInputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-5">
      {/* 5-Photo Gallery */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Product Photos ({galleryImages.length} / {maxImages})
            </p>
            <p className="text-[11px] text-slate-500">
              Upload up to {maxImages} images (JPG, PNG, WebP, AVIF • max 5 MB each). First photo is
              the primary cover image.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={photoInputRef}
              type="file"
              multiple
              accept="image/jpeg,image/png,image/webp,image/avif"
              onChange={handlePhotosSelected}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingPhoto || galleryImages.length >= maxImages}
              onClick={() => photoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {uploadingPhoto ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <ImagePlus className="h-3.5 w-3.5" />
              )}
              {uploadingPhoto ? "Uploading..." : "Upload Photos"}
            </button>
          </div>
        </div>

        {/* Thumbnails grid */}
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {galleryImages.map((url, idx) => (
            <div
              key={`${url}-${idx}`}
              className={`group relative overflow-hidden rounded-xl border bg-white ${
                idx === 0 ? "border-blue-600 ring-2 ring-blue-600/15" : "border-slate-200"
              }`}
            >
              <div className="aspect-square w-full overflow-hidden bg-slate-100">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={url} alt={`Photo ${idx + 1}`} className="h-full w-full object-cover" />
              </div>
              {idx === 0 && (
                <span className="absolute left-1.5 top-1.5 rounded bg-blue-600 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                  Cover
                </span>
              )}
              <div className="flex items-center justify-between gap-1 border-t border-slate-100 p-1.5">
                {idx !== 0 ? (
                  <button
                    type="button"
                    onClick={() => setPrimary(idx)}
                    title="Make cover photo"
                    className="inline-flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-semibold text-slate-600 hover:bg-blue-50 hover:text-blue-700"
                  >
                    <Star className="h-3 w-3" />
                    Cover
                  </button>
                ) : (
                  <span className="text-[10px] font-semibold text-blue-600">Primary</span>
                )}
                <button
                  type="button"
                  onClick={() => removePhoto(idx)}
                  title="Remove photo"
                  className="rounded p-0.5 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          ))}

          {Array.from({ length: Math.max(0, maxImages - galleryImages.length) }).map((_, i) => (
            <button
              key={`slot-${i}`}
              type="button"
              disabled={uploadingPhoto}
              onClick={() => photoInputRef.current?.click()}
              className="flex aspect-square flex-col items-center justify-center rounded-xl border border-dashed border-slate-300 bg-white/70 text-[10px] font-medium text-slate-400 transition-colors hover:border-blue-400 hover:bg-blue-50/40 hover:text-blue-600"
            >
              <Upload className="mb-1 h-4 w-4" />
              Photo {galleryImages.length + i + 1}
            </button>
          ))}
        </div>

        {/* Add by URL */}
        <div className="mt-3 flex gap-2">
          <input
            type="url"
            value={photoUrlDraft}
            onChange={(e) => setPhotoUrlDraft(e.target.value)}
            placeholder="Or paste an image URL (https://...) and click Add"
            className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
          />
          <button
            type="button"
            onClick={addPhotoUrl}
            disabled={galleryImages.length >= maxImages}
            className="shrink-0 rounded-xl border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-blue-700 disabled:opacity-50"
          >
            Add URL
          </button>
        </div>
      </div>

      {/* 1 Product Video */}
      <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-700">
              Product Video ({videoUrl ? "1" : "0"} / 1)
            </p>
            <p className="text-[11px] text-slate-500">
              Upload 1 short promo / hands-on video (MP4, WebM, MOV • max 50 MB).
            </p>
          </div>
          <div className="flex items-center gap-2">
            <input
              ref={videoInputRef}
              type="file"
              accept="video/mp4,video/webm,video/quicktime"
              onChange={handleVideoSelected}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploadingVideo}
              onClick={() => videoInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3.5 py-2 text-xs font-semibold text-white transition-colors hover:bg-blue-700 disabled:opacity-50"
            >
              {uploadingVideo ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Film className="h-3.5 w-3.5" />
              )}
              {uploadingVideo ? "Uploading video..." : videoUrl ? "Replace Video" : "Upload Video"}
            </button>
            {videoUrl && (
              <button
                type="button"
                onClick={() => onVideoChange("")}
                className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-50"
              >
                <X className="h-3.5 w-3.5" />
                Remove
              </button>
            )}
          </div>
        </div>

        {videoUrl ? (
          <div className="mt-3 overflow-hidden rounded-xl border border-slate-200 bg-black">
            <video src={videoUrl} controls className="max-h-64 w-full" />
          </div>
        ) : null}

        <input
          type="url"
          value={videoUrl}
          onChange={(e) => onVideoChange(e.target.value)}
          placeholder="Or paste a direct video URL (https://...mp4 / .webm)"
          className="mt-3 w-full rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs focus:border-blue-600 focus:outline-none"
        />
      </div>

      {error && <p className="text-xs font-medium text-rose-600">{error}</p>}
    </div>
  );
}
