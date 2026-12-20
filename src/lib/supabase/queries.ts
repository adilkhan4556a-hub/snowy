import { createClient } from "@supabase/supabase-js";
import { BRANDS } from "@/data/brands";
import { SMARTPHONES } from "@/data/smartphones";
import { getSupabaseAnonKey, getSupabaseUrl } from "@/lib/supabase/config";
import { buildAllStoreOffersForPhone, isUaeStore } from "@/lib/stores";
import type {
  AffiliateOffer,
  Brand,
  CameraStyle,
  PhoneColor,
  Smartphone,
  SmartphoneHighlights,
  SmartphoneScores,
  SmartphoneSpecs,
  SmartphoneVariant,
} from "@/types/smartphone";

/**
 * Public read-only Supabase client (uses anon key + RLS public select policies).
 * Safe inside Server Components and generateStaticParams without requiring cookies().
 */
function getPublicSupabase() {
  const url = getSupabaseUrl();
  const anonKey = getSupabaseAnonKey();
  if (!url || !anonKey) return null;

  return createClient(url, anonKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

function mapBrandRow(row: Record<string, unknown>): Brand {
  return {
    slug: String(row.slug ?? ""),
    name: String(row.name ?? ""),
    tagline: String(row.tagline ?? ""),
    description: String(row.description ?? ""),
    headquarters: String(row.headquarters ?? ""),
    accentColor: String(row.accent_color ?? "#2563eb"),
    isPopular: Boolean(row.is_popular),
    displayOrder: Number(row.display_order ?? 0),
  };
}

function mapSmartphoneRow(
  row: Record<string, unknown>,
  brandNameMap: Map<string, string>,
  variants: SmartphoneVariant[],
  offers: AffiliateOffer[]
): Smartphone {
  const brandSlug = String(row.brand_slug ?? "");
  const fallback = SMARTPHONES.find((p) => p.slug === String(row.slug ?? ""));
  const colors = Array.isArray(row.colors) && row.colors.length > 0
    ? (row.colors as PhoneColor[])
    : fallback?.colors ?? [
        {
          name: "Midnight Navy",
          hex: "#1e293b",
          frameHex: "#475569",
          wallpaperFrom: "#0f172a",
          wallpaperTo: "#2563eb",
        },
      ];

  return {
    id: String(row.id ?? ""),
    slug: String(row.slug ?? ""),
    brandSlug,
    brandName: brandNameMap.get(brandSlug) ?? brandSlug.toUpperCase(),
    name: String(row.name ?? ""),
    tagline: String(row.tagline ?? ""),
    priceInr: Number(row.price_inr ?? 0),
    mrpInr: Number(row.mrp_inr ?? row.price_inr ?? 0),
    launchDate: String(row.launch_date ?? "2026-01-01"),
    status: (row.status as Smartphone["status"]) ?? "available",
    isTrending: Boolean(row.is_trending),
    isFeatured: Boolean(row.is_featured),
    isSponsored: Boolean(row.is_sponsored),
    rating: Number(row.rating ?? 8.0),
    reviewCount: Number(row.review_count ?? 0),
    bestFor: Array.isArray(row.best_for) ? (row.best_for as string[]) : [],
    cameraStyle: (row.camera_style as CameraStyle) ?? "samsung-triple",
    imageUrl: typeof row.image_url === "string" ? row.image_url : null,
    galleryImages: Array.isArray(row.gallery_images)
      ? (row.gallery_images as string[]).filter((u) => typeof u === "string" && u.trim()).slice(0, 5)
      : [],
    videoUrl: typeof row.video_url === "string" ? row.video_url : null,
    colors,
    variants:
      variants.length > 0
        ? variants
        : fallback?.variants ?? [
            {
              id: `${String(row.id)}-default`,
              ramGb: Number((row.highlights as Record<string, unknown> | null)?.ramGb ?? 8),
              storageGb: Number((row.highlights as Record<string, unknown> | null)?.storageGb ?? 128),
              priceInr: Number(row.price_inr ?? 0),
              mrpInr: Number(row.mrp_inr ?? row.price_inr ?? 0),
            },
          ],
    offers:
      offers.length >= 2
        ? offers
        : buildAllStoreOffersForPhone({
            name: String(row.name ?? ""),
            brandSlug,
            priceInr: Number(row.price_inr ?? 0),
            offers: fallback?.offers ?? [],
          }),
    highlights: (row.highlights as SmartphoneHighlights) ?? fallback?.highlights ?? ({} as SmartphoneHighlights),
    scores: (row.scores as SmartphoneScores) ?? fallback?.scores ?? ({ overall: 8, display: 8, performance: 8, camera: 8, battery: 8, value: 8 }),
    specs: (row.specs as SmartphoneSpecs) ?? fallback?.specs ?? ({
      display: {},
      performance: {},
      camera: {},
      battery: {},
      design: {},
      connectivity: {},
      audioAndSecurity: {},
    }),
    pros: Array.isArray(row.pros) ? (row.pros as string[]) : [],
    cons: Array.isArray(row.cons) ? (row.cons as string[]) : [],
  };
}

export async function getAllBrands(): Promise<Brand[]> {
  try {
    const supabase = getPublicSupabase();
    if (supabase) {
      const { data, error } = await supabase
        .from("brands")
        .select("*")
        .order("display_order", { ascending: true })
        .order("name", { ascending: true });

      if (!error && data && data.length > 0) {
        return data.map((row) => mapBrandRow(row as Record<string, unknown>));
      }
    }
  } catch {
    // Fallback cleanly to built-in catalog on transient network error
  }
  return [...BRANDS].sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getPopularBrands(): Promise<Brand[]> {
  const all = await getAllBrands();
  return all.filter((b) => b.isPopular).sort((a, b) => a.displayOrder - b.displayOrder);
}

export async function getBrandBySlug(slug: string): Promise<Brand | undefined> {
  const all = await getAllBrands();
  return all.find((b) => b.slug === slug);
}

export async function getAllSmartphones(): Promise<Smartphone[]> {
  try {
    const supabase = getPublicSupabase();
    if (supabase) {
      const [brandsRes, phonesRes, variantsRes, offersRes] = await Promise.all([
        supabase.from("brands").select("slug, name"),
        supabase.from("smartphones").select("*").order("rating", { ascending: false }),
        supabase.from("smartphone_variants").select("*").order("price_inr", { ascending: true }),
        supabase.from("affiliate_offers").select("*").order("price_inr", { ascending: true }),
      ]);

      if (!phonesRes.error && phonesRes.data && phonesRes.data.length > 0) {
        const brandMap = new Map<string, string>();
        for (const b of brandsRes.data ?? []) {
          brandMap.set(String(b.slug), String(b.name));
        }

        const variantsByPhone = new Map<string, SmartphoneVariant[]>();
        for (const v of variantsRes.data ?? []) {
          const pid = String(v.smartphone_id);
          const list = variantsByPhone.get(pid) ?? [];
          list.push({
            id: String(v.id),
            ramGb: Number(v.ram_gb),
            storageGb: Number(v.storage_gb),
            priceInr: Number(v.price_inr),
            mrpInr: Number(v.mrp_inr),
          });
          variantsByPhone.set(pid, list);
        }

        const offersByPhone = new Map<string, AffiliateOffer[]>();
        for (const o of offersRes.data ?? []) {
          const pid = String(o.smartphone_id);
          const storeName = String(o.store_name);
          const uae = isUaeStore(storeName);
          const list = offersByPhone.get(pid) ?? [];
          list.push({
            store: storeName,
            region: uae ? "UAE" : "IN",
            priceInr: Number(o.price_inr),
            inStock: Boolean(o.in_stock),
            offerText: String(o.offer_text ?? ""),
            url: String(o.affiliate_url ?? ""),
            deliveryText: uae ? "Dubai / UAE delivery" : "Delivery across India",
            isOfficial: storeName.toLowerCase().includes("official"),
          });
          offersByPhone.set(pid, list);
        }

        return phonesRes.data.map((row) =>
          mapSmartphoneRow(
            row as Record<string, unknown>,
            brandMap,
            variantsByPhone.get(String(row.id)) ?? [],
            offersByPhone.get(String(row.id)) ?? []
          )
        );
      }
    }
  } catch {
    // Fallback cleanly to built-in catalog on transient network error
  }

  return [...SMARTPHONES];
}

export async function getSmartphoneBySlug(slug: string): Promise<Smartphone | undefined> {
  const all = await getAllSmartphones();
  return all.find((p) => p.slug === slug);
}

export async function getSmartphonesByBrand(brandSlug: string): Promise<Smartphone[]> {
  const all = await getAllSmartphones();
  return all.filter((p) => p.brandSlug === brandSlug).sort((a, b) => b.rating - a.rating);
}

export async function getLatestSmartphones(limit?: number): Promise<Smartphone[]> {
  const all = await getAllSmartphones();
  const sorted = [...all].sort(
    (a, b) => new Date(b.launchDate).getTime() - new Date(a.launchDate).getTime()
  );
  return typeof limit === "number" ? sorted.slice(0, limit) : sorted;
}

export async function getTrendingSmartphones(limit = 4): Promise<Smartphone[]> {
  const all = await getAllSmartphones();
  return all
    .filter((p) => p.isTrending)
    .sort((a, b) => b.reviewCount - a.reviewCount)
    .slice(0, limit);
}

export async function getRecentlyLaunchedSmartphones(limit = 6): Promise<Smartphone[]> {
  const all = await getAllSmartphones();
  return [...all]
    .filter((p) => p.status === "new" || p.status === "available")
    .sort((a, b) => new Date(b.launchDate).getTime() - new Date(a.launchDate).getTime())
    .slice(0, limit);
}

export async function getSmartphonesByPriceRange(
  min: number,
  max: number,
  limit?: number
): Promise<Smartphone[]> {
  const all = await getAllSmartphones();
  const filtered = all
    .filter((p) => p.priceInr >= min && p.priceInr <= max)
    .sort((a, b) => b.rating - a.rating);
  return typeof limit === "number" ? filtered.slice(0, limit) : filtered;
}

export async function getSimilarSmartphones(phone: Smartphone, limit = 4): Promise<Smartphone[]> {
  const all = await getAllSmartphones();
  return all
    .filter((p) => p.slug !== phone.slug)
    .sort((a, b) => {
      const diffA = Math.abs(a.priceInr - phone.priceInr);
      const diffB = Math.abs(b.priceInr - phone.priceInr);
      return diffA - diffB;
    })
    .slice(0, limit);
}

export function getBrandCounts(phones: Smartphone[] = SMARTPHONES): Record<string, number> {
  const counts: Record<string, number> = {};
  for (const phone of phones) {
    counts[phone.brandSlug] = (counts[phone.brandSlug] ?? 0) + 1;
  }
  return counts;
}
