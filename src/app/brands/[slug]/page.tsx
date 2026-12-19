import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { ChevronRight, MapPin } from "lucide-react";
import { getAllBrands, getBrandBySlug, getSmartphonesByBrand } from "@/lib/supabase/queries";
import { formatINR } from "@/lib/format";
import { PhoneCard } from "@/components/PhoneCard";

export const revalidate = 60;

export async function generateStaticParams() {
  const brands = await getAllBrands();
  return brands.map((brand) => ({ slug: brand.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brand = await getBrandBySlug(slug);
  if (!brand) return { title: "Brand Not Found" };
  return {
    title: `${brand.name} Smartphones in India — Specs & INR Prices`,
    description: brand.description,
  };
}

export default async function BrandDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [brand, phones, allBrands] = await Promise.all([
    getBrandBySlug(slug),
    getSmartphonesByBrand(slug),
    getAllBrands(),
  ]);

  if (!brand) {
    notFound();
  }

  const avgScore =
    phones.length > 0
      ? (phones.reduce((sum, p) => sum + p.rating, 0) / phones.length).toFixed(1)
      : "—";
  const startingPrice = phones.length > 0 ? Math.min(...phones.map((p) => p.priceInr)) : 0;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-1.5 text-xs text-slate-500" aria-label="Breadcrumb">
        <Link href="/" className="hover:text-blue-600">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/brands" className="hover:text-blue-600">
          Brands
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-semibold text-slate-900">{brand.name}</span>
      </nav>

      {/* Brand hero */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <span
              className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl text-xl font-extrabold text-white shadow-md"
              style={{ backgroundColor: brand.accentColor }}
            >
              {brand.name.slice(0, 2).toUpperCase()}
            </span>
            <div>
              <h1 className="text-2xl font-extrabold tracking-tight text-slate-900 sm:text-3xl">
                {brand.name} Smartphones
              </h1>
              <p className="mt-1 text-sm font-medium text-blue-700">{brand.tagline}</p>
              <p className="mt-2 max-w-2xl text-sm text-slate-600">{brand.description}</p>
              <p className="mt-2 inline-flex items-center gap-1 text-xs text-slate-500">
                <MapPin className="h-3.5 w-3.5" />
                Headquarters: {brand.headquarters}
              </p>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-3 border-t border-slate-100 pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
            <div className="text-center">
              <p className="text-xl font-extrabold text-slate-900">{phones.length}</p>
              <p className="text-[11px] font-medium text-slate-500">Models</p>
            </div>
            <div className="text-center">
              <p className="text-xl font-extrabold text-blue-700">{avgScore}</p>
              <p className="text-[11px] font-medium text-slate-500">Avg Score</p>
            </div>
            <div className="text-center">
              <p className="text-lg font-extrabold text-slate-900">
                {startingPrice ? formatINR(startingPrice) : "—"}
              </p>
              <p className="text-[11px] font-medium text-slate-500">Starting</p>
            </div>
          </div>
        </div>
      </div>

      {/* Smartphones grid */}
      <div className="mt-10">
        <h2 className="mb-5 text-xl font-extrabold text-slate-900">
          All {brand.name} Phones in India
        </h2>
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {phones.map((phone) => (
            <PhoneCard key={phone.id} phone={phone} showLaunchDate />
          ))}
        </div>
      </div>

      {/* Quick switcher to other brands */}
      <div className="mt-14 border-t border-slate-200 pt-8">
        <h3 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
          Explore Other Brands
        </h3>
        <div className="flex flex-wrap gap-2">
          {allBrands
            .filter((b) => b.slug !== brand.slug)
            .map((other) => (
              <Link
                key={other.slug}
                href={`/brands/${other.slug}`}
                className="rounded-full border border-slate-200 bg-white px-4 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
              >
                {other.name}
              </Link>
            ))}
        </div>
      </div>
    </div>
  );
}
