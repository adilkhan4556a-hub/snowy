import type { MetadataRoute } from "next";
import { getAllBrands, getAllSmartphones } from "@/lib/supabase/queries";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://smartcompare.in";
  const [brands, phones] = await Promise.all([getAllBrands(), getAllSmartphones()]);

  const staticPages = [
    "",
    "/smartphones",
    "/brands",
    "/compare",
    "/latest-launches",
    "/best-phones-by-budget",
    "/about",
    "/contact",
    "/privacy-policy",
    "/terms",
    "/affiliate-disclosure",
  ].map((path) => ({
    url: `${siteUrl}${path}`,
    changeFrequency: "daily" as const,
    priority: path === "" ? 1.0 : 0.7,
  }));

  const brandPages = brands.map((b) => ({
    url: `${siteUrl}/brands/${b.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  const phonePages = phones.map((p) => ({
    url: `${siteUrl}/smartphones/${p.slug}`,
    changeFrequency: "weekly" as const,
    priority: 0.9,
  }));

  return [...staticPages, ...brandPages, ...phonePages];
}
