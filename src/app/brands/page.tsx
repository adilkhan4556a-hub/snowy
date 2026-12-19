import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, MapPin } from "lucide-react";
import { getAllBrands, getBrandCounts, getSmartphonesByBrand } from "@/lib/supabase/queries";
import { formatINR } from "@/lib/format";

export const metadata: Metadata = {
  title: "Smartphone Brands in India",
  description:
    "Explore Apple, Samsung, OnePlus, Xiaomi, Vivo, Realme, iQOO, Google, Motorola, and Nothing smartphones sold in India.",
};

export default async function BrandsPage() {
  const brands = await getAllBrands();
  const counts = getBrandCounts();

  const brandSummaries = await Promise.all(
    brands.map(async (brand) => {
      const phones = await getSmartphonesByBrand(brand.slug);
      const minPrice = phones.length > 0 ? Math.min(...phones.map((p) => p.priceInr)) : 0;
      const maxPrice = phones.length > 0 ? Math.max(...phones.map((p) => p.priceInr)) : 0;
      return { brand, count: counts[brand.slug] ?? 0, minPrice, maxPrice };
    })
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="mb-8">
        <p className="text-xs font-bold uppercase tracking-wider text-blue-600">
          Brand Directory
        </p>
        <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
          Smartphone Brands in India
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-slate-600">
          Browse every major manufacturer operating in India with starting INR prices and active
          model counts.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {brandSummaries.map(({ brand, count, minPrice, maxPrice }) => (
          <Link
            key={brand.slug}
            href={`/brands/${brand.slug}`}
            className="group flex flex-col rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-lg hover:shadow-slate-900/6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span
                  className="flex h-12 w-12 items-center justify-center rounded-2xl text-base font-extrabold text-white shadow-sm"
                  style={{ backgroundColor: brand.accentColor }}
                >
                  {brand.name.slice(0, 2).toUpperCase()}
                </span>
                <div>
                  <h2 className="text-lg font-bold text-slate-900 group-hover:text-blue-700">
                    {brand.name}
                  </h2>
                  <p className="inline-flex items-center gap-1 text-xs text-slate-500">
                    <MapPin className="h-3 w-3" />
                    {brand.headquarters}
                  </p>
                </div>
              </div>
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">
                {count} {count === 1 ? "Model" : "Models"}
              </span>
            </div>

            <p className="mt-4 flex-1 text-sm leading-relaxed text-slate-600">
              {brand.description}
            </p>

            <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4">
              <div className="text-xs text-slate-500">
                {count > 0 ? (
                  <>
                    Price range:{" "}
                    <strong className="text-slate-900">
                      {formatINR(minPrice)}
                      {maxPrice > minPrice ? ` – ${formatINR(maxPrice)}` : ""}
                    </strong>
                  </>
                ) : (
                  "Catalog updating soon"
                )}
              </div>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 group-hover:translate-x-0.5 transition-transform">
                Explore
                <ArrowRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
