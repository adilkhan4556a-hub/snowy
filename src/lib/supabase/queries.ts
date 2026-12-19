import { BRANDS } from "@/data/brands";
import { SMARTPHONES } from "@/data/smartphones";
import type { Brand, Smartphone } from "@/types/smartphone";

/**
 * Data access layer for SmartCompare India.
 * Uses the rich typed local catalog by default so every route works out of the box.
 * Once NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY are configured
 * and supabase/schema.sql is seeded, these functions can query Supabase directly.
 */

export async function getAllBrands(): Promise<Brand[]> {
  return [...BRANDS].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getPopularBrands(): Promise<Brand[]> {
  return BRANDS.filter((b) => b.isPopular).sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getBrandBySlug(slug: string): Promise<Brand | undefined> {
  return BRANDS.find((b) => b.slug === slug);
}

export async function getAllSmartphones(): Promise<Smartphone[]> {
  return [...SMARTPHONES];
}

export async function getSmartphoneBySlug(slug: string): Promise<Smartphone | undefined> {
  return SMARTPHONES.find((p) => p.slug === slug);
}

export async function getSmartphonesByBrand(brandSlug: string): Promise<Smartphone[]> {
  return SMARTPHONES.filter((p) => p.brandSlug === brandSlug).sort((a, b) => b.rating - a.rating);
}

export async function getLatestSmartphones(limit?: number): Promise<Smartphone[]> {
  const sorted = [...SMARTPHONES].sort(
    (a, b) => new Date(b.launchDate).getTime() - new Date(a.launchDate).getTime()
  );
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

export async function getTrendingSmartphones(limit = 4): Promise<Smartphone[]> {
  return SMARTPHONES.filter((p) => p.isTrending)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, limit);
}

export async function getRecentlyLaunchedSmartphones(limit = 6): Promise<Smartphone[]> {
  return [...SMARTPHONES]
    .filter((p) => p.status === "new" || p.status === "available")
    .sort((a, b) => new Date(b.launchDate).getTime() - new Date(a.launchDate).getTime())
    .slice(0, limit);
}

export async function getSmartphonesByPriceRange(
  min: number,
  max: number,
  limit?: number
): Promise<Smartphone[]> {
  const filtered = SMARTPHONES.filter((p) => p.priceInr >= min && p.priceInr <= max).sort(
    (a, b) => b.rating - a.rating
  );
  return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
}

export async function getSimilarSmartphones(phone: Smartphone, limit = 4): Promise<Smartphone[]> {
  return SMARTPHONES.filter((p) => p.slug !== phone.slug)
    .sort((a, b) => {
      const diffA = Math.abs(a.priceInr - phone.priceInr);
      const diffB = Math.abs(b.priceInr - phone.priceInr);
      return diffA - diffB;
    })
    .slice(0, limit);
}

export function getBrandCounts(): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const phone of SMARTPHONES) {
    counts[phone.brandSlug] = (counts[phone.brandSlug] ?? 0) + 1;
  }
  return counts;
}
