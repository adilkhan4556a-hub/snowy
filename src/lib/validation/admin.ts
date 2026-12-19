const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const ISO_DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR_REGEX = /^#[0-9a-fA-F]{6}$/;

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function isValidSlug(value: unknown): value is string {
  return typeof value === "string" && value.length >= 2 && value.length <= 120 && SLUG_REGEX.test(value);
}

export function isValidIsoDate(value: unknown): value is string {
  if (typeof value !== "string" || !ISO_DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

export function isValidHexColor(value: unknown): value is string {
  return typeof value === "string" && HEX_COLOR_REGEX.test(value);
}

export function isSafeImageUrl(value: unknown): value is string {
  if (typeof value !== "string" || !value.trim()) return false;
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export function sanitizePositiveInt(value: unknown, min = 0, max = 10000000): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  const rounded = Math.round(n);
  if (rounded < min || rounded > max) return null;
  return rounded;
}

export function sanitizeRating(value: unknown): number | null {
  const n = typeof value === "string" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return null;
  if (n < 0 || n > 10) return null;
  return Math.round(n * 10) / 10;
}

export function sanitizeText(value: unknown, maxLen = 500): string {
  if (typeof value !== "string") return "";
  return value.trim().slice(0, maxLen);
}

export const ALLOWED_PHONE_STATUSES = ["available", "new", "upcoming"] as const;
export const ALLOWED_ARTICLE_CATEGORIES = [
  "Buying Guide",
  "Comparison",
  "News",
  "Review",
  "Tips",
] as const;
export const ALLOWED_ARTICLE_STATUSES = ["draft", "published"] as const;
export const ALLOWED_CAMERA_STYLES = [
  "iphone-pro",
  "samsung-triple",
  "oneplus-ring",
  "pixel-bar",
  "xiaomi-square",
  "vivo-circle",
  "nothing-glyph",
  "moto-minimal",
  "dual-vertical",
  "pill-vertical",
] as const;
export const ALLOWED_UPLOAD_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
] as const;
export const ALLOWED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB per image
export const MAX_VIDEO_UPLOAD_BYTES = 50 * 1024 * 1024; // 50MB per video
export const MAX_GALLERY_IMAGES = 5;
